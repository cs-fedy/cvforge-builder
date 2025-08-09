import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "../../../../../db";
import { waitlistSubmissions } from "../../../../../db/schema";
import { eq } from "drizzle-orm";
import { createClient } from "../../../../../lib/supabase/server";

const rejectSchema = z.object({
  submissionId: z.string().uuid(),
  reason: z.string().min(1, "Rejection reason is required"),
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
    const validatedData = rejectSchema.parse(body);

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

    // Update waitlist submission
    await db
      .update(waitlistSubmissions)
      .set({
        status: "rejected",
        rejectionReason: validatedData.reason,
        processedBy: user.id,
        processedAt: new Date(),
      })
      .where(eq(waitlistSubmissions.id, validatedData.submissionId));

    return NextResponse.json({
      success: true,
      message: "User rejected successfully",
    });
  } catch (error) {
    console.error("Reject waitlist error:", error);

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
