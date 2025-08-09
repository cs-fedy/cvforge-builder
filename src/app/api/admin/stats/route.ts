import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../../../db";
import {
  waitlistSubmissions,
  contactSubmissions,
} from "../../../../../db/schema";
import { eq, count } from "drizzle-orm";
import { createClient, createAdminClient } from "../../../../../lib/supabase/server";

export async function GET(request: NextRequest) {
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

    // Get total users from Supabase Auth
    const adminClient = createAdminClient();
    const { data: usersData, error: usersError } =
      await adminClient.auth.admin.listUsers({
        page: 1,
        perPage: 1,
      });

    if (usersError) {
      console.error("Error fetching users count:", usersError);
      return NextResponse.json(
        { success: false, message: "Failed to fetch user statistics" },
        { status: 500 }
      );
    }

    // Get waitlist statistics
    const [waitlistTotal] = await db
      .select({ count: count() })
      .from(waitlistSubmissions);

    const [waitlistPending] = await db
      .select({ count: count() })
      .from(waitlistSubmissions)
      .where(eq(waitlistSubmissions.status, "pending"));

    const [waitlistAccepted] = await db
      .select({ count: count() })
      .from(waitlistSubmissions)
      .where(eq(waitlistSubmissions.status, "accepted"));

    const [waitlistRejected] = await db
      .select({ count: count() })
      .from(waitlistSubmissions)
      .where(eq(waitlistSubmissions.status, "rejected"));

    // Get contact statistics
    const [contactsTotal] = await db
      .select({ count: count() })
      .from(contactSubmissions);

    const [contactsNew] = await db
      .select({ count: count() })
      .from(contactSubmissions)
      .where(eq(contactSubmissions.status, "new"));

    const [contactsReviewed] = await db
      .select({ count: count() })
      .from(contactSubmissions)
      .where(eq(contactSubmissions.status, "reviewed"));



    return NextResponse.json({
      totalUsers: usersData.total || 0,
      waitlistStats: {
        total: waitlistTotal.count,
        pending: waitlistPending.count,
        accepted: waitlistAccepted.count,
        rejected: waitlistRejected.count,
      },
      contactStats: {
        total: contactsTotal.count,
        new: contactsNew.count,
        reviewed: contactsReviewed.count,
      },
    });
  } catch (error) {
    console.error("Get admin stats error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
