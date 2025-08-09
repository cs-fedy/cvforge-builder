import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../../../db";
import { waitlistSubmissions } from "../../../../../db/schema";
import { desc, eq, ilike, or, and, count } from "drizzle-orm";
import { createClient } from "../../../../../lib/supabase/server";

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

    // Get pagination and filter parameters
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const perPage = parseInt(searchParams.get("perPage") || "10");
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const offset = (page - 1) * perPage;

    const conditions = [];

    if (search)
      conditions.push(
        or(
          ilike(waitlistSubmissions.email, `%${search}%`),
          ilike(waitlistSubmissions.fullName, `%${search}%`)
        )
      );

    if (status && status !== "all")
      conditions.push(
        eq(
          waitlistSubmissions.status,
          status as "pending" | "accepted" | "rejected"
        )
      );

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const totalResult = await db
      .select({ count: count() })
      .from(waitlistSubmissions)
      .where(whereClause);
    const total = totalResult[0]?.count || 0;

    const submissions = await db
      .select()
      .from(waitlistSubmissions)
      .where(whereClause)
      .orderBy(desc(waitlistSubmissions.createdAt))
      .limit(perPage)
      .offset(offset);

    return NextResponse.json({
      success: true,
      submissions,
      total,
      page,
      perPage,
    });
  } catch (error) {
    console.error("Get waitlist submissions error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
