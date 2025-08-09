"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { UserPlus, FileEdit, Download } from "lucide-react";

export function HowItWorks() {
  const t = useTranslations("howItWorks");

  const steps = [
    {
      icon: UserPlus,
      title: t("step1.title"),
      description: t("step1.description"),
      step: t("step1.number"),
    },
    {
      icon: FileEdit,
      title: t("step2.title"),
      description: t("step2.description"),
      step: t("step2.number"),
    },
    {
      icon: Download,
      title: t("step3.title"),
      description: t("step3.description"),
      step: t("step3.number"),
    },
  ];

  return (
    <section id="how-it-works" className="py-20 px-4 bg-muted/30">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          <div className="hidden md:block absolute top-1/2 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-primary/50 to-primary/50 -translate-y-1/2" />

          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="relative"
              >
                <Card className="text-center p-8 bg-background/80 backdrop-blur-sm border-border/50 hover:border-primary/50 hover:shadow-neon-primary/20 transition-all duration-300">
                  <CardContent className="space-y-6">
                    <div className="relative">
                      <div className="w-20 h-20 mx-auto bg-primary-gradient rounded-full flex items-center justify-center neon">
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-background border-2 border-primary rounded-full flex items-center justify-center text-sm font-bold text-primary">
                        {step.step}
                      </div>
                    </div>
                    <h3 className="text-2xl font-semibold">{step.title}</h3>
                    <p className="text-foreground/70">{step.description}</p>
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
