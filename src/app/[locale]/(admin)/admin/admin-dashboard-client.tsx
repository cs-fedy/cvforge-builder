"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  Clock,
  Mail,
  CheckCircle,
  XCircle,
  MessageSquare,
} from "lucide-react";

interface DashboardStats {
  totalUsers: number;
  waitlistStats: {
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
  };
  contactStats: {
    total: number;
    new: number;
    reviewed: number;
  };
}

interface AdminDashboardClientProps {
  locale: string;
}

export default function AdminDashboardClient({
  locale,
}: AdminDashboardClientProps) {
  const t = useTranslations("admin.dashboard");
  const tCommon = useTranslations("admin.common");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/admin/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-foreground">{tCommon("loading")}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("stats.totalUsers")}
            </CardTitle>
            <Users className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stats?.totalUsers || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {t("stats.totalUsersDesc")}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("stats.waitlistSubmissions")}
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stats?.waitlistStats.total || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.waitlistStats.pending || 0} {t("stats.pendingApproval")}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("stats.contactMessages")}
            </CardTitle>
            <Mail className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {stats?.contactStats.total || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.contactStats.new || 0} {t("stats.newMessages")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
        {/* Waitlist Stats */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-400" />
              {t("stats.waitlistOverview")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-yellow-400" />
                <span className="text-muted-foreground">
                  {t("waitlist.status.pending")}
                </span>
              </div>
              <span className="text-foreground font-semibold">
                {stats?.waitlistStats.pending || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span className="text-muted-foreground">
                  {t("waitlist.status.accepted")}
                </span>
              </div>
              <span className="text-foreground font-semibold">
                {stats?.waitlistStats.accepted || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-400" />
                <span className="text-muted-foreground">
                  {t("waitlist.status.rejected")}
                </span>
              </div>
              <span className="text-foreground font-semibold">
                {stats?.waitlistStats.rejected || 0}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Contact Stats */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Mail className="h-5 w-5 text-green-400" />
              {t("stats.contactMessages")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-blue-400" />
                <span className="text-muted-foreground">
                  {t("contacts.status.new")}
                </span>
              </div>
              <span className="text-foreground font-semibold">
                {stats?.contactStats.new || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-yellow-400" />
                <span className="text-muted-foreground">
                  {t("contacts.status.reviewed")}
                </span>
              </div>
              <span className="text-foreground font-semibold">
                {stats?.contactStats.reviewed || 0}
              </span>
            </div>

          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">
            {t("quickActions.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            <a
              href={`/${locale}/admin/waitlist`}
              className="p-4 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Clock className="h-6 w-6 text-yellow-400" />
                <div>
                  <h3 className="text-foreground font-medium">
                    {t("quickActions.reviewWaitlist")}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {t("quickActions.reviewWaitlistDesc")}
                  </p>
                </div>
              </div>
            </a>
            <a
              href={`/${locale}/admin/users`}
              className="p-4 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Users className="h-6 w-6 text-blue-400" />
                <div>
                  <h3 className="text-foreground font-medium">
                    {t("quickActions.manageUsers")}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {t("quickActions.manageUsersDesc")}
                  </p>
                </div>
              </div>
            </a>
            <a
              href={`/${locale}/admin/contacts`}
              className="p-4 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Mail className="h-6 w-6 text-green-400" />
                <div>
                  <h3 className="text-foreground font-medium">
                    {t("quickActions.handleContacts")}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {t("quickActions.handleContactsDesc")}
                  </p>
                </div>
              </div>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
