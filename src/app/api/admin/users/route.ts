import { NextRequest, NextResponse } from "next/server";
import {
  createClient,
  createAdminClient,
} from "../../../../../lib/supabase/server";
import { db } from "../../../../../db";
import { profiles } from "../../../../../db/schema";
import { count, desc, ilike, eq, and } from "drizzle-orm";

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
    if (userRole !== "admin")
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const perPage = parseInt(searchParams.get("perPage") || "10");
    const search = searchParams.get("search") || "";
    const roleFilter = searchParams.get("role") || "";

    // Build database query with filters
    const whereConditions = [];

    if (search) {
      whereConditions.push(ilike(profiles.email, `%${search}%`));
    }

    if (roleFilter) {
      whereConditions.push(eq(profiles.role, roleFilter as "admin" | "user"));
    }

    const whereClause =
      whereConditions.length > 0 ? and(...whereConditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(profiles)
      .where(whereClause);

    const total = totalResult.count;

    const dbUsers = await db
      .select({
        id: profiles.id,
        email: profiles.email,
        fullName: profiles.fullName,
        role: profiles.role,
        createdAt: profiles.createdAt,
        updatedAt: profiles.updatedAt,
      })
      .from(profiles)
      .where(whereClause)
      .orderBy(desc(profiles.createdAt))
      .limit(perPage)
      .offset((page - 1) * perPage);

    const adminClient = createAdminClient();
    const userIds = dbUsers.map((user) => user.id);

    const authDataMap = new Map();
    if (userIds.length > 0) {
      const { data: authUsers } = await adminClient.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });

      if (authUsers) {
        authUsers.users.forEach(
          (authUser: {
            id: string;
            last_sign_in_at: string | null;
            app_metadata: Record<string, any>;
            user_metadata: Record<string, any>;
          }) => {
            if (userIds.includes(authUser.id)) {
              authDataMap.set(authUser.id, {
                last_sign_in_at: authUser.last_sign_in_at,
                app_metadata: authUser.app_metadata || {},
                user_metadata: authUser.user_metadata || {},
              });
            }
          }
        );
      }
    }

    const paginatedUsers = dbUsers.map((user) => {
      const authData = authDataMap.get(user.id) || {};
      return {
        id: user.id,
        email: user.email,
        created_at: user.createdAt,
        last_sign_in_at: authData.last_sign_in_at || null,
        app_metadata: { role: user.role, ...authData.app_metadata },
        user_metadata: authData.user_metadata || {},
      };
    });

    return NextResponse.json({
      success: true,
      users: paginatedUsers,
      total,
      page,
      perPage,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
