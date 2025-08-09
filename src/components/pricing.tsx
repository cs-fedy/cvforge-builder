"use client";

import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

export function Pricing() {
  const t = useTranslations("pricing");

  const plans = [
    {
      name: t("earlyAccess.name"),
      price: t("earlyAccess.price"),
      period: t("earlyAccess.period"),
      description: t("earlyAccess.description"),
      features: [
        t("earlyAccess.features.unlimitedTemplates"),
        t("earlyAccess.features.aiSuggestions"),
        t("earlyAccess.features.atsOptimization"),
        t("earlyAccess.features.premiumFeatures"),
        t("earlyAccess.features.feedbackChannel"),
        t("earlyAccess.features.prioritySupport"),
        t("earlyAccess.features.lifetimeDiscount"),
      ],
      cta: t("earlyAccess.cta"),
      popular: true,
    },
  ];
  return (
    <section id="pricing" className="py-20 px-4">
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

        <div className="flex justify-center max-w-md mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -10, scale: 1.02 }}
              className="relative"
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-gradient text-white px-4 py-1 neon">
                  {t("mostPopular")}
                </Badge>
              )}

              <Card
                className={`h-full p-8 text-center ${
                  plan.popular
                    ? "bg-primary-gradient/5 border-primary shadow-neon-primary/20"
                    : "bg-background/80 backdrop-blur-sm border-border/50"
                } hover:border-primary/50 hover:shadow-neon-primary/20 transition-all duration-300`}
              >
                <CardHeader className="space-y-4">
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <div>
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-foreground/60">/{plan.period}</span>
                  </div>
                  <CardDescription className="text-base">
                    {plan.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center space-x-3">
                        <Check className="w-5 h-5 text-primary flex-shrink-0" />
                        <span className="text-foreground/80">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className={`w-full ${
                      plan.popular
                        ? "bg-primary-gradient hover:shadow-neon-primary"
                        : "variant-outline border-primary text-primary hover:bg-primary/10"
                    } transition-all duration-300`}
                  >
                    {plan.cta}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
