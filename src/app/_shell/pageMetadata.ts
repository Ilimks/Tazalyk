import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { isLocale, type Locale } from "@/i18n/locale";
import { SITE_URL, OG_IMAGE } from "@/shared/config/site";
import { truncateText } from "@/shared/lib/utils";

const DESCRIPTION_LIMIT = 160;

const OG_LOCALES: Record<Locale, string> = { ru: "ru_RU", ky: "ky_KG" };

export const languageAlternates = (path: string) => ({
  ...Object.fromEntries(routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}${path}`])),
  "x-default": `${SITE_URL}/${routing.defaultLocale}${path}`,
});

interface PageMetadataInput {
  locale: string;
  path: string;
  title: string;
  shareTitle?: string;
  description: string;
  keywords: string;
  article?: { publishedTime?: string; image?: string | null };
}

export async function buildPageMetadata({
  locale: requestedLocale,
  path,
  title,
  shareTitle = title,
  description: fullDescription,
  keywords,
  article,
}: PageMetadataInput): Promise<Metadata> {
  const locale = isLocale(requestedLocale) ? requestedLocale : routing.defaultLocale;
  const description = truncateText(fullDescription, DESCRIPTION_LIMIT);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const siteName = t("siteName");
  const url = `${SITE_URL}/${locale}${path}`;
  const images = article?.image
    ? [{ url: article.image }]
    : [{ url: OG_IMAGE, width: 1200, height: 630, alt: t("ogImageAlt") }];
  const openGraph = {
    title: shareTitle,
    description,
    url,
    siteName,
    images,
    locale: OG_LOCALES[locale],
    alternateLocale: routing.locales.filter((other) => other !== locale).map((other) => OG_LOCALES[other]),
  };

  return {
    title,
    description,
    keywords,
    authors: [{ name: siteName }],
    creator: siteName,
    publisher: siteName,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: article
      ? { ...openGraph, type: "article", publishedTime: article.publishedTime }
      : { ...openGraph, type: "website" },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}
