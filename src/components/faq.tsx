"use client";

import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useTranslations } from "next-intl";

export function FAQ() {
  const t = useTranslations("faq");

  const faqs = [
    {
      question: t("question1.question"),
      answer: t("question1.answer"),
    },
    {
      question: t("question2.question"),
      answer: t("question2.answer"),
    },
    {
      question: t("question3.question"),
      answer: t("question3.answer"),
    },
    {
      question: t("question4.question"),
      answer: t("question4.answer"),
    },
    {
      question: t("question5.question"),
      answer: t("question5.answer"),
    },
    {
      question: t("question6.question"),
      answer: t("question6.answer"),
    },
    {
      question: t("question7.question"),
      answer: t("question7.answer"),
    },
  ];
  return (
    <section id="faq" className="py-20 px-4 bg-muted/30">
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

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-background/80 backdrop-blur-sm border border-border/50 rounded-lg px-6 hover:border-primary/50 transition-colors duration-300"
              >
                <AccordionTrigger className="text-left hover:text-primary transition-colors duration-300">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-foreground/80 pt-2">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
