import { getTranslations } from "next-intl/server";
import { generateSEOMetadata } from "@/lib/metadata";
import ContactForm from "@/components/contact-form";

interface ContactPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: ContactPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo.contact' });
  
  return generateSEOMetadata({
    title: t('title'),
    description: t('description'),
    keywords: t('keywords').split(',').map(k => k.trim()),
    canonical: `/${locale}/contact`,
    locale,
  });
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale } = await params;
  return <ContactForm />;
}
