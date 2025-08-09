"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";

const createEarlyAccessSchema = (t: (key: string) => string) =>
  z.object({
    email: z.string().email(t("emailValidation")),
    fullName: z.string().optional(),
    role: z.string().optional(),
    notes: z.string().optional(),
  });

type EarlyAccessFormData = z.infer<typeof createEarlyAccessSchema>;

export function EarlyAccessForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const t = useTranslations("earlyAccess");

  const earlyAccessSchema = createEarlyAccessSchema(t);
  type EarlyAccessFormData = z.infer<typeof earlyAccessSchema>;

  const form = useForm<EarlyAccessFormData>({
    resolver: zodResolver(earlyAccessSchema),
    defaultValues: {
      email: "",
      fullName: "",
      role: "",
      notes: "",
    },
  });

  const onSubmit = async (data: EarlyAccessFormData) => {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/early-access", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to submit");
      }

      const result = await response.json();

      if (result.success) {
        toast.success(t("successMessage"));
        form.reset();
      } else {
        throw new Error(result.error || "Failed to submit");
      }
    } catch (error) {
      toast.error(t("errorMessage"));
      console.error("Early access form error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("emailRequired")}</FormLabel>
              <FormControl>
                <Input
                  placeholder={t("emailPlaceholder")}
                  {...field}
                  className="focus:ring-neon-primary"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("fullName")}</FormLabel>
              <FormControl>
                <Input
                  placeholder={t("fullNamePlaceholder")}
                  {...field}
                  className="focus:ring-neon-primary"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("currentRole")}</FormLabel>
              <FormControl>
                <Input
                  placeholder={t("rolePlaceholder")}
                  {...field}
                  className="focus:ring-neon-primary"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("additionalNotes")}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={t("notesPlaceholder")}
                  {...field}
                  className="focus:ring-neon-primary"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-primary-gradient hover:shadow-neon-primary transition-all duration-300"
        >
          {isSubmitting ? t("joining") : t("joinWaitlist")}
        </Button>
      </form>
    </Form>
  );
}
