import { Metadata } from 'next';

interface SEOConfig {
  title: string;
  description: string;
  keywords?: string[];
  canonical?: string;
  ogImage?: string;
  locale?: string;
}

export function generateSEOMetadata(config: SEOConfig): Metadata {
  const {
    title,
    description,
    keywords = [],
    canonical,
    ogImage,
    locale = 'en'
  } = config;

  const fullTitle = title.includes('CVForge') ? title : `${title} | CVForge`;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cvforge.com';
  const canonicalUrl = canonical ? `${baseUrl}${canonical}` : undefined;

  return {
    title: fullTitle,
    description,
    keywords: keywords.join(', '),
    authors: [{ name: 'CVForge Team' }],
    creator: 'CVForge',
    publisher: 'CVForge',
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale,
      url: canonicalUrl,
      title: fullTitle,
      description,
      siteName: 'CVForge',
      ...(ogImage && {
        images: [
          {
            url: ogImage,
            width: 1200,
            height: 630,
            alt: title,
          },
        ],
      }),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      ...(ogImage && { images: [ogImage] }),
      creator: '@cvforge',
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'en': `${baseUrl}/en`,
        'fr': `${baseUrl}/fr`,
        'ar': `${baseUrl}/ar`,
      },
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
    },
  };
}

export const defaultSEO: SEOConfig = {
  title: 'CVForge - Professional Resume Builder',
  description: 'Create professional resumes with AI assistance. Build, customize, and optimize your CV for any job application with CVForge.',
  keywords: [
    'resume builder',
    'CV maker',
    'professional resume',
    'job application',
    'career tools',
    'AI resume',
    'resume templates',
    'CV templates'
  ],
};