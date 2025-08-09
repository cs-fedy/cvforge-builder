import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient, createAdminClient } from "../../../../../../lib/supabase/server";

const inviteSchema = z.object({
  email: z.string().email(),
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
    const validatedData = inviteSchema.parse(body);

    // Generate invite link
    const adminClient = createAdminClient();
    const { data, error } = await adminClient.auth.admin.generateLink({
      type: "invite",
      email: validatedData.email,
      options: {
        data: {
          role: "user",
        },
      },
    });

    if (error) {
      console.error("Error generating invite link:", error);
      return NextResponse.json(
        { success: false, message: "Failed to generate invite link" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Invitation link generated successfully",
      inviteLink: data.properties?.action_link,
    });
  } catch (error) {
    console.error("Invite user error:", error);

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
