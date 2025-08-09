"use client";

import { EarlyAccessForm } from "@/components/early-access-form";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

export function Waitlist() {
  const t = useTranslations("waitlist");

  return (
    <section className="py-20 px-4 bg-background/50">
      <div className="container mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
          id="early-access"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            {t("title")}{" "}
            <span className="text-gradient-primary">{t("titleHighlight")}</span>
            ?
          </h2>

          <p className="text-xl text-foreground/80 mb-12">{t("subtitle")}</p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="max-w-md mx-auto"
          >
            <EarlyAccessForm />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
