"use client";

import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTranslations } from "next-intl";
import {
  FileText,
  Bot,
  UserCheck,
  Link2,
  Globe,
  LayoutDashboard,
} from "lucide-react";

export function ServicesGrid() {
  const t = useTranslations("services");

  const services = [
    {
      icon: FileText,
      title: t("manualBuilder.title"),
      description: t("manualBuilder.description"),
      color: "text-blue-500",
    },
    {
      icon: Bot,
      title: t("aiGenerate.title"),
      description: t("aiGenerate.description"),
      color: "text-purple-500",
    },
    {
      icon: UserCheck,
      title: t("onboarding.title"),
      description: t("onboarding.description"),
      color: "text-green-500",
    },
    {
      icon: Link2,
      title: t("adaptJob.title"),
      description: t("adaptJob.description"),
      color: "text-orange-500",
    },
    {
      icon: Globe,
      title: t("regionFormat.title"),
      description: t("regionFormat.description"),
      color: "text-cyan-500",
    },
    {
      icon: LayoutDashboard,
      title: t("dashboard.title"),
      description: t("dashboard.description"),
      color: "text-pink-500",
    },
  ];

  return (
    <section id="features" className="py-20 px-4">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            {t("title")}{" "}
            <span className="text-gradient-primary">{t("titleHighlight")}</span>
          </h2>
          <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
            {t("subtitle")}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group"
              >
                <Card className="h-full bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 hover:shadow-neon-primary/20 transition-all duration-300">
                  <CardHeader>
                    <div
                      className={`w-12 h-12 rounded-lg bg-background flex items-center justify-center mb-4 group-hover:neon transition-all duration-300`}
                    >
                      <Icon className={`w-6 h-6 ${service.color}`} />
                    </div>
                    <CardTitle className="text-xl font-semibold">
                      {service.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-foreground/70">
                      {service.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
