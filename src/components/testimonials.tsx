"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTranslations } from "next-intl";
import { Star } from "lucide-react";

export function Testimonials() {
  const t = useTranslations("testimonials");

  const testimonials = [
    {
      name: t("testimonial1.name"),
      role: t("testimonial1.role"),
      company: t("testimonial1.company"),
      content: t("testimonial1.content"),
      rating: 5,
    },
    {
      name: t("testimonial2.name"),
      role: t("testimonial2.role"),
      company: t("testimonial2.company"),
      content: t("testimonial2.content"),
      rating: 5,
    },
    {
      name: t("testimonial3.name"),
      role: t("testimonial3.role"),
      company: t("testimonial3.company"),
      content: t("testimonial3.content"),
      rating: 5,
    },
  ];

  return (
    <section className="py-20 px-4 bg-muted/30">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -5 }}
            >
              <Card className="h-full p-6 bg-background/80 backdrop-blur-sm border-border/50 hover:border-primary/50 hover:shadow-neon-primary/20 transition-all duration-300">
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-yellow-400 text-yellow-400"
                      />
                    ))}
                  </div>

                  <p className="text-foreground/80 italic">
                    &ldquo;{testimonial.content}&rdquo;
                  </p>

                  <div className="flex items-center space-x-3 pt-4">
                    <Avatar>
                      <AvatarFallback className="bg-primary-gradient text-white">
                        {testimonial.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-foreground/60">
                        {testimonial.role} at {testimonial.company}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
