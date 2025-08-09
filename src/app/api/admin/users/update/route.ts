import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient, createAdminClient } from "../../../../../../lib/supabase/server";
import { db } from "../../../../../../db";
import { profiles } from "../../../../../../db/schema";
import { eq } from "drizzle-orm";

const updateSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["user", "admin"]).optional(),
  appMetadata: z.record(z.string(), z.any()).optional(),
  userMetadata: z.record(z.string(), z.any()).optional(),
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

    const updateData: any = {};

    if (validatedData.role) {
      updateData.app_metadata = {
        ...validatedData.appMetadata,
        role: validatedData.role,
      };
    }

    if (validatedData.userMetadata) {
      updateData.user_metadata = validatedData.userMetadata;
    }

    const adminClient = createAdminClient();
    const { data, error } = await adminClient.auth.admin.updateUserById(
      validatedData.userId,
      updateData
    );

    if (error) {
      console.error("Error updating user:", error);
      return NextResponse.json(
        { success: false, message: "Failed to update user" },
        { status: 500 }
      );
    }

    // Also update profiles table using Drizzle
    if (validatedData.role || validatedData.userMetadata?.full_name) {
      try {
        const updateProfileData: any = {
          updatedAt: new Date(),
        };
        
        if (validatedData.role) {
          updateProfileData.role = validatedData.role;
        }
        
        if (validatedData.userMetadata?.full_name) {
          updateProfileData.fullName = validatedData.userMetadata.full_name;
        }

        await db
          .update(profiles)
          .set(updateProfileData)
          .where(eq(profiles.id, validatedData.userId));
      } catch (dbError) {
        console.error("Error updating profiles table:", dbError);
        // Note: User was updated in Auth but not in profiles table
      }
    }

    return NextResponse.json({
      success: true,
      message: "User updated successfully",
      user: data.user,
    });
  } catch (error) {
    console.error("Update user error:", error);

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
