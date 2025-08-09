import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "../../../../../db";
import { waitlistSubmissions, profiles } from "../../../../../db/schema";
import { eq } from "drizzle-orm";
import {
  createClient,
  createAdminClient,
} from "../../../../../lib/supabase/server";

const acceptSchema = z.object({
  submissionId: z.string().uuid(),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userRole = user.app_metadata?.role || user.user_metadata?.role;
    if (userRole !== "admin") {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = acceptSchema.parse(body);

    // Get the waitlist submission
    const [submission] = await db
      .select()
      .from(waitlistSubmissions)
      .where(eq(waitlistSubmissions.id, validatedData.submissionId))
      .limit(1);

    if (!submission) {
      return NextResponse.json(
        { success: false, message: "Submission not found" },
        { status: 404 }
      );
    }

    if (submission.status !== "pending") {
      return NextResponse.json(
        { success: false, message: "Submission already processed" },
        { status: 400 }
      );
    }

    // Create user with admin client
    const adminClient = createAdminClient();
    const { data: userData, error: createError } =
      await adminClient.auth.admin.createUser({
        email: validatedData.email,
        password: validatedData.password,
        email_confirm: true,
        app_metadata: {
          role: "user",
        },
      });

    if (createError || !userData.user) {
      console.error("Error creating user:", createError);

      // Handle duplicate email error specifically
      if (
        createError?.message?.includes("already registered") ||
        createError?.message?.includes("User already registered") ||
        createError?.message?.includes("email address is already in use")
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "A user with this email address already exists",
            errorType: "DUPLICATE_EMAIL",
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { success: false, message: "Failed to create user account" },
        { status: 500 }
      );
    }

    // Also insert into profiles table using Drizzle
    try {
      await db.insert(profiles).values({
        id: userData.user.id,
        email: validatedData.email,
        fullName: submission.fullName,
        role: "user",
      });
    } catch (dbError) {
      console.error("Error inserting into profiles table:", dbError);
      // Note: User was created in Auth but not in profiles table
    }

    // Update waitlist submission
    await db
      .update(waitlistSubmissions)
      .set({
        status: "accepted",
        acceptedUserId: userData.user.id,
        processedBy: user.id,
        processedAt: new Date(),
      })
      .where(eq(waitlistSubmissions.id, validatedData.submissionId));

    return NextResponse.json({
      success: true,
      message: "User accepted and account created successfully",
      userId: userData.user.id,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid input data",
          errors: error.issues,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
