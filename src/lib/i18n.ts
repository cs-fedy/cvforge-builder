const locales = ["en", "fr", "ar"] as const;

export { locales };
export type Locale = (typeof locales)[number];
