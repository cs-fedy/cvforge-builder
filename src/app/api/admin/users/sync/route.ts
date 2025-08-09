import { NextRequest, NextResponse } from "next/server";
import { createClient, createAdminClient } from "../../../../../../lib/supabase/server";
import { db } from "../../../../../../db";
import { profiles } from "../../../../../../db/schema";
import { eq } from "drizzle-orm";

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

    // Get all users from Supabase Auth
    const adminClient = createAdminClient();
    let allUsers = [];
    let page = 1;
    const perPage = 1000;
    
    while (true) {
      const { data: authUsers, error: listError } = await adminClient.auth.admin.listUsers({
        page,
        perPage,
      });

      if (listError) {
        console.error("Error fetching users:", listError);
        return NextResponse.json(
          { success: false, message: "Failed to fetch users" },
          { status: 500 }
        );
      }

      allUsers.push(...authUsers.users);
      
      if (authUsers.users.length < perPage) {
        break; // No more users to fetch
      }
      
      page++;
    }

    let syncedCount = 0;
    let updatedCount = 0;

    // Sync each user to profiles table
    for (const authUser of allUsers) {
      if (!authUser.email) continue;

      const userRole = (authUser.app_metadata?.role || authUser.user_metadata?.role || "user") as "admin" | "user";
      const fullName = authUser.user_metadata?.full_name || authUser.user_metadata?.name || null;

      try {
        // Check if profile already exists
        const existingProfile = await db
          .select()
          .from(profiles)
          .where(eq(profiles.id, authUser.id))
          .limit(1);

        if (existingProfile.length > 0) {
          // Update existing profile
          await db
            .update(profiles)
            .set({
              email: authUser.email,
              fullName,
              role: userRole,
              updatedAt: new Date(),
            })
            .where(eq(profiles.id, authUser.id));
          updatedCount++;
        } else {
          // Insert new profile
          await db.insert(profiles).values({
            id: authUser.id,
            email: authUser.email,
            fullName,
            role: userRole,
            createdAt: new Date(authUser.created_at),
            updatedAt: new Date(),
          });
          syncedCount++;
        }
      } catch (error) {
        console.error(`Error syncing user ${authUser.id}:`, error);
        // Continue with other users
      }
    }

    return NextResponse.json({
      success: true,
      message: `Sync completed. ${syncedCount} users added, ${updatedCount} users updated.`,
      syncedCount,
      updatedCount,
      totalProcessed: allUsers.length,
    });
  } catch (error) {
    console.error("Sync users error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}