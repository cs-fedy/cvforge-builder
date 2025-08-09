import AdminDashboardClient from "./admin-dashboard-client";

interface AdminDashboardProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminDashboard({ params }: AdminDashboardProps) {
  const locale = (await params).locale;

  return <AdminDashboardClient locale={locale} />;
}
