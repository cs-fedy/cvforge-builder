"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { ThemeLanguageToggle } from "@/components/theme-language-toggle";
import { createClient } from "../../../lib/supabase/client";

interface AdminHeaderProps {
  locale: string;
  hideTitle?: boolean;
}

export function AdminHeader({ locale, hideTitle = false }: AdminHeaderProps) {
  const t = useTranslations("admin.header");
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (hideTitle) {
    return (
      <div className="flex items-center gap-4">
        <ThemeLanguageToggle locale={locale} />

        <Button variant="ghost" size="sm" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" />
          <span className="ml-2">{t("signOut")}</span>
        </Button>
      </div>
    );
  }

  return (
    <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
      <div className="flex h-16 items-center justify-between px-6">
        <h1 className="text-xl font-semibold">{t("title")}</h1>

        <div className="flex items-center gap-4">
          <ThemeLanguageToggle locale={locale} />

          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" />
            <span className="ml-2">{t("signOut")}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
