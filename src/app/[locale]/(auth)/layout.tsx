import { PropsWithChildren } from "react";
import { getTranslations } from "next-intl/server";
import { ThemeLanguageToggle } from "@/components/theme-language-toggle";

interface AuthLayoutProps {
  params: Promise<{ locale: string }>;
}

export default async function AuthLayout({
  children,
  params,
}: PropsWithChildren<AuthLayoutProps>) {
  const locale = (await params).locale;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-100 to-slate-100 dark:from-slate-900 dark:via-blue-900 dark:to-slate-900 relative">
      <div className="absolute top-4 right-4 z-50">
        <ThemeLanguageToggle locale={locale} />
      </div>

      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: AuthLayoutProps) {
  const locale = (await params).locale;
  const t = await getTranslations({ locale, namespace: "auth.login" });
  return { title: t("title") };
}
