import { Hero } from "@/components/hero";
import { ServicesGrid } from "@/components/services-grid";
import { HowItWorks } from "@/components/how-it-works";
import { Waitlist } from "@/components/waitlist";
import { Testimonials } from "@/components/testimonials";
import { Pricing } from "@/components/pricing";
import { FAQ } from "@/components/faq";
import { generateSEOMetadata, defaultSEO } from "@/lib/metadata";
import { getTranslations } from "next-intl/server";

export default async function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <main>
        <Hero />
        <ServicesGrid />
        <HowItWorks />
        <Waitlist />
        <Testimonials />
        <Pricing />
        <FAQ />
      </main>
    </div>
  );
}

interface LandingPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: LandingPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo.home" });

  return generateSEOMetadata({
    title: t("title"),
    description: t("description"),
    keywords: t("keywords")
      .split(",")
      .map((k) => k.trim()),
    canonical: `/${locale}`,
    locale,
  });
}
