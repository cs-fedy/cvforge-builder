import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient, createAdminClient } from "../../../../../../lib/supabase/server";
import { db } from "../../../../../../db";
import { profiles } from "../../../../../../db/schema";

const createUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["user", "admin"]).default("user"),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = user.app_metadata?.role;
    if (userRole !== "admin") {
      return NextResponse.json(
        { error: "Forbidden - Admin access required" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = createUserSchema.parse(body);
// Create user with admin client
    const adminClient = createAdminClient();
    const { data: newUser, error: createError } =
      await adminClient.auth.admin.createUser({
        email: validatedData.email,
        password: validatedData.password,
        email_confirm: true,
        app_metadata: {
          role: validatedData.role,
        },
      });

    if (createError) {
      console.error("Error creating user:", createError);
      return NextResponse.json(
        { error: createError.message || "Failed to create user" },
        { status: 400 }
      );
    }

    // Also insert into profiles table using Drizzle
    if (newUser.user?.id) {
      try {
        await db.insert(profiles).values({
          id: newUser.user.id,
          email: validatedData.email,
          role: validatedData.role,
        });
      } catch (dbError) {
        console.error("Error inserting into profiles table:", dbError);
        // Note: User was created in Auth but not in profiles table
        // In production, you might want to implement cleanup or retry logic
      }
    }

    return NextResponse.json({
      message: "User created successfully",
      user: {
        id: newUser.user?.id,
        email: newUser.user?.email,
        role: validatedData.role,
      },
    });
  } catch (error) {
    console.error("Error in create user API:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
