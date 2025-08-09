import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { locales } from "../lib/i18n";

export default getRequestConfig(async ({ requestLocale }) => {
  // Typically corresponds to the `[locale]` segment
  const requested = await requestLocale;
  
  // Validate the locale and provide fallback
  const locale = hasLocale(locales, requested) ? requested : "en";

  const messages = await import(`../../messages/${locale}.json`);
  return {
    locale,
    messages: messages.default
  };
});
