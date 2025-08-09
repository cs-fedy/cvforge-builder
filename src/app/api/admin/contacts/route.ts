import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../../../db";
import { contactSubmissions } from "../../../../../db/schema";
import { desc, eq, ilike, or } from "drizzle-orm";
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

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const perPage = parseInt(searchParams.get("perPage") || "10");
    const offset = (page - 1) * perPage;

    // Build query with filters
    const conditions = [];

    if (status && ["new", "reviewed"].includes(status)) {
      conditions.push(
        eq(contactSubmissions.status, status as "new" | "reviewed")
      );
    }

    if (search) {
      conditions.push(
        or(
          ilike(contactSubmissions.email, `%${search}%`),
          ilike(contactSubmissions.fullName, `%${search}%`),
          ilike(contactSubmissions.subject, `%${search}%`)
        )
      );
    }

    let baseQuery = db
      .select()
      .from(contactSubmissions)
      .where(
        conditions.length > 0
          ? conditions.length === 1
            ? conditions[0]
            : or(...conditions)
          : undefined
      );

    // Get total count with same filters
    const totalResult = await db
      .select({ count: contactSubmissions.id })
      .from(contactSubmissions)
      .where(
        conditions.length > 0
          ? conditions.length === 1
            ? conditions[0]
            : or(...conditions)
          : undefined
      );
    const total = totalResult.length;

    // Get paginated results
    const submissions = await baseQuery
      .orderBy(desc(contactSubmissions.createdAt))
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
    console.error("Get contact submissions error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
