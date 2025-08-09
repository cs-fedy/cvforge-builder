import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "../../../../../../db";
import { contactSubmissions } from "../../../../../../db/schema";
import { eq } from "drizzle-orm";
import { createClient } from "../../../../../../lib/supabase/server";

const updateSchema = z.object({
  submissionId: z.string().uuid(),
  status: z.enum(["new", "reviewed"]),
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
    const validatedData = updateSchema.parse(body);

    // Get the contact submission
    const [submission] = await db
      .select()
      .from(contactSubmissions)
      .where(eq(contactSubmissions.id, validatedData.submissionId))
      .limit(1);

    if (!submission) {
      return NextResponse.json(
        { success: false, message: "Submission not found" },
        { status: 404 }
      );
    }

    // Update contact submission
    await db
      .update(contactSubmissions)
      .set({
        status: validatedData.status,
        processedBy: user.id,
        processedAt: new Date(),
      })
      .where(eq(contactSubmissions.id, validatedData.submissionId));

    return NextResponse.json({
      success: true,
      message: `Contact submission marked as ${validatedData.status}`,
    });
  } catch (error) {
    console.error("Update contact submission error:", error);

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
