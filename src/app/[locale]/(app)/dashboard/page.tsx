import { DashboardClient } from "./dashboard-client";

interface DashboardPageProps {
  params: Promise<{ locale: string }>;
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { locale } = await params;

  const cvs = [
    {
      id: "1",
      title: "Software Engineer Resume",
      lastModified: "2024-01-15",
      status: "draft",
    },
    {
      id: "2",
      title: "Frontend Developer CV",
      lastModified: "2024-01-10",
      status: "published",
    },
  ];

  return <DashboardClient locale={locale} cvs={cvs} />;
}
