"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import Link from "next/link";

export function Hero() {
  const t = useTranslations("hero");

  return (
    <section className="pt-32 pb-20 px-4">
      <div className="container mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            {t("title")}{" "}
            <span className="text-gradient-primary neon">
              {t("titleHighlight")}
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-foreground/80 mb-12 max-w-2xl mx-auto">
            {t("subtitle")}
          </p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <Button
              size="lg"
              className="bg-primary-gradient hover:shadow-neon-primary transition-all duration-300 text-lg px-8 py-4"
              asChild
            >
              <Link href="/builder">{t("tryBuilder")}</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-primary text-primary hover:bg-primary/10 text-lg px-8 py-4"
            >
              <Link href="#early-access">{t("getEarlyAccess")}</Link>
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
