"use client";

import { useState } from "react";
import { AdminSidebar } from "./admin-sidebar";
import { AdminNavigation } from "./admin-navigation";
import { AdminHeader } from "./admin-header";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";

interface ResponsiveAdminLayoutProps {
  locale: string;
  children: React.ReactNode;
}

export function ResponsiveAdminLayout({
  locale,
  children,
}: ResponsiveAdminLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const t = useTranslations("admin.navigation");

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen bg-background">
        {/* Desktop Sidebar */}
        <div className="hidden md:block">
          <AdminSidebar locale={locale} />
        </div>

        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetContent side="left" className="w-80">
            <SheetTitle className="text-xl font-semibold mb-6">CVForge Admin</SheetTitle>
            <div className="flex-1 overflow-auto px-4">
              <AdminNavigation
                locale={locale}
                onItemClick={() => setIsMobileMenuOpen(false)}
              />
            </div>
          </SheetContent>
        </Sheet>

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header with Mobile Menu Button */}
          <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
            <div className="flex h-16 items-center justify-between px-6">
              <div className="flex items-center gap-4">
                {/* Mobile Menu Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  className="md:hidden"
                  onClick={() => setIsMobileMenuOpen(true)}
                >
                  <Menu className="h-4 w-4" />
                </Button>
                <h1 className="hidden md:block text-xl font-semibold">CVForge Admin</h1>
              </div>

              {/* Header Actions */}
              <AdminHeader locale={locale} hideTitle />
            </div>
          </header>

          <main className="flex-1 overflow-auto p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
