import { ResponsiveAdminLayout } from "../../../components/admin/responsive-admin-layout";
import { getTranslations } from "next-intl/server";
import { PropsWithChildren } from "react";

interface AdminLayoutProps {
  params: Promise<{ locale: string }>;
}

export default async function AdminLayout({
  children,
  params,
}: PropsWithChildren<AdminLayoutProps>) {
  const locale = (await params).locale;
  const t = await getTranslations("admin");

  return (
    <ResponsiveAdminLayout locale={locale}>
      {children}
    </ResponsiveAdminLayout>
  );
}

export async function generateMetadata({ params }: AdminLayoutProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "admin" });
  return { title: t("title") };
}
