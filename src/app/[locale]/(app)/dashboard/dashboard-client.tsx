"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, FileText, Edit, Download, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ThemeLanguageToggle } from "@/components/theme-language-toggle";
import { createClient } from "../../../../../lib/supabase/client";

interface CV {
  id: string;
  title: string;
  lastModified: string;
  status: string;
}

interface DashboardClientProps {
  locale: string;
  cvs: CV[];
}

export function DashboardClient({ locale, cvs }: DashboardClientProps) {
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push(`/${locale}/login`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/80 to-background">
      {/* Top Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <h2 className="text-lg font-semibold text-foreground">CVForge</h2>
            </div>

            <div className="flex items-center gap-4">
              <ThemeLanguageToggle locale={locale} />

              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
                <span className="ml-2">{tCommon("logout")}</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                {t("title")}
              </h1>
              <p className="text-muted-foreground mt-2">{t("subtitle")}</p>
            </div>
            <Link href={`/${locale}/builder`}>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Plus className="w-4 h-4 mr-2" />
                {t("createNew")}
              </Button>
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="bg-card/50 border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-foreground text-sm font-medium">
                  {t("stats.totalCvs")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {cvs.length}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-foreground text-sm font-medium">
                  {t("stats.drafts")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-500">
                  {cvs.filter((cv) => cv.status === "draft").length}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-foreground text-sm font-medium">
                  {t("stats.published")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-500">
                  {cvs.filter((cv) => cv.status === "published").length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* CVs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cvs.map((cv, index) => (
              <motion.div
                key={cv.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="bg-card/50 border-border hover:border-primary/50 transition-colors group">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <FileText className="w-5 h-5 text-primary" />
                        <CardTitle className="text-foreground text-lg">
                          {cv.title}
                        </CardTitle>
                      </div>
                      <div
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          cv.status === "published"
                            ? "bg-green-500/20 text-green-500"
                            : "bg-yellow-500/20 text-yellow-500"
                        }`}
                      >
                        {t(`status.${cv.status}`)}
                      </div>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {t("lastModified")}: {cv.lastModified}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="flex space-x-2">
                      <Link
                        href={`/${locale}/builder?id=${cv.id}`}
                        className="flex-1"
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          {t("actions.edit")}
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}

            {/* Create New Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: cvs.length * 0.1 }}
            >
              <Link href={`/${locale}/builder`}>
                <Card className="bg-card/30 border-border border-dashed hover:border-primary/50 transition-colors group cursor-pointer h-full">
                  <CardContent className="flex flex-col items-center justify-center h-full min-h-[200px] text-center">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mb-4 group-hover:bg-primary/30 transition-colors">
                      <Plus className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      {t("createNew")}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {t("createNewDescription")}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
