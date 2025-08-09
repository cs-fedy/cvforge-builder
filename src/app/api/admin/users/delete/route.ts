import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "../../../../../../lib/supabase/server";
import { z } from "zod";
import { db } from "../../../../../../db";
import { profiles } from "../../../../../../db/schema";
import { eq } from "drizzle-orm";

const deleteUserSchema = z.object({
  userId: z.string().uuid(),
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

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { userId } = deleteUserSchema.parse(body);

    // Prevent admin from deleting themselves
    if (userId === user.id) {
      return NextResponse.json(
        { error: "Cannot delete your own account" },
        { status: 400 }
      );
    }

    // Create admin client for user deletion
    const adminClient = createAdminClient();

    const { error: deleteError } = await adminClient.auth.admin.deleteUser(
      userId
    );

    if (deleteError) {
      console.error("Error deleting user from auth:", deleteError);
      return NextResponse.json(
        { error: "Failed to delete user" },
        { status: 500 }
      );
    }

    try {
      await db.delete(profiles).where(eq(profiles.id, userId));
    } catch (dbError) {
      console.error("Error deleting user from profiles:", dbError);
      // User was deleted from auth but not from profiles
      // This is not critical as the profile will be orphaned
    }

    // If somehow the current user's account was deleted (edge case),
    // log them out by clearing their session
    if (userId === user.id) {
      await supabase.auth.signOut();
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in delete user API:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.issues },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
