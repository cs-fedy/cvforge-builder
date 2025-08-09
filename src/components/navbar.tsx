"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { createClient } from "../../lib/supabase/client";
import { Menu, X } from "lucide-react";

export function Navbar() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const locale = pathname.match(/^\/(\w{2})\//)?.[1] || "en";

  useEffect(() => {
    const supabase = createClient();

    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border"
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-gradient-primary">
            {t("brand")}
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="#features"
              className="text-foreground/80 hover:text-foreground transition-colors"
            >
              {t("features")}
            </Link>
            <Link
              href="#how-it-works"
              className="text-foreground/80 hover:text-foreground transition-colors"
            >
              {t("howItWorks")}
            </Link>
            <Link
              href="#pricing"
              className="text-foreground/80 hover:text-foreground transition-colors"
            >
              {t("pricing")}
            </Link>
            <Link
              href="#faq"
              className="text-foreground/80 hover:text-foreground transition-colors"
            >
              {t("faq")}
            </Link>
            <Link
              href="/contact"
              className="text-foreground/80 hover:text-foreground transition-colors"
            >
              {t("contact")}
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-foreground"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={t("mobileMenu.toggle")}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <LanguageSwitcher />
              <ThemeSwitcher />
            </div>
            <div className="hidden md:flex items-center gap-2">
              {!loading &&
                (user ? (
                  <Button variant="ghost" asChild>
                    <Link href={`/${locale}/dashboard`}>{t("dashboard")}</Link>
                  </Button>
                ) : (
                  <Button variant="ghost" asChild>
                    <Link href={`/${locale}/login`}>{t("login")}</Link>
                  </Button>
                ))}
              <Button className="bg-primary-gradient hover:shadow-neon-primary transition-all duration-300">
                <Link href="#early-access">{t("getEarlyAccess")}</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden border-t border-border mt-4 pt-4"
            >
              <div className="flex flex-col space-y-4">
                <Link
                  href="#features"
                  className="text-foreground/80 hover:text-foreground transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t("features")}
                </Link>
                <Link
                  href="#how-it-works"
                  className="text-foreground/80 hover:text-foreground transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t("howItWorks")}
                </Link>
                <Link
                  href="#pricing"
                  className="text-foreground/80 hover:text-foreground transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t("pricing")}
                </Link>
                <Link
                  href="#faq"
                  className="text-foreground/80 hover:text-foreground transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t("faq")}
                </Link>
                <Link
                  href="/contact"
                  className="text-foreground/80 hover:text-foreground transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t("contact")}
                </Link>
                <div className="flex flex-col space-y-3 pt-4 border-t border-border">
                  {!loading &&
                    (user ? (
                      <Button variant="ghost" asChild className="justify-start">
                        <Link
                          href={`/${locale}/dashboard`}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {t("dashboard")}
                        </Link>
                      </Button>
                    ) : (
                      <Button variant="ghost" asChild className="justify-start">
                        <Link
                          href={`/${locale}/login`}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {t("login")}
                        </Link>
                      </Button>
                    ))}
                  <Button
                    className="bg-primary-gradient hover:shadow-neon-primary transition-all duration-300 justify-start"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Link href="#early-access">{t("getEarlyAccess")}</Link>
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
