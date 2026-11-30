import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { isLocale } from "@/i18n/locale";
import { SiteShell } from "@/app/_shell/SiteShell";
import { buildPageMetadata } from "@/app/_shell/pageMetadata";
import { formatTariffTotals } from "@/widgets/Tariffs/model/tariffsData";

const PAGE_ROUTES = [
  "history",
  "structure",
  "directorate",
  "services",
  "vacancies",
  "tariffs",
  "complaints",
  "employee",
  "attendance",
  "news",
  "media",
  "procurement",
  "procurement/registry",
  "legislation",
  "acts",
  "contacts",
  "shop",
  "cart",
  "search",
] as const;

const DESCRIPTION_VALUES: Partial<Record<string, (locale: string) => Record<string, string>>> = {
  tariffs: formatTariffTotals,
};

const pageKey = (route: string) =>
  route.replace(/\/(\w)/g, (_, letter: string) => letter.toUpperCase());

const findPageKey = (pathWithoutLocale: string) => {
  const path = pathWithoutLocale.replace(/^\/|\/$/g, "");
  const route =
    PAGE_ROUTES.find((candidate) => candidate === path) ??
    PAGE_ROUTES.find((candidate) => path.startsWith(`${candidate}/`));
  return route ? pageKey(route) : null;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const rawPathname = (await headers()).get("x-pathname") ?? "";
  const pathname = /^\/(ru|ky)(\/[\w\-/]*)?$/.test(rawPathname) ? rawPathname : `/${locale}`;
  const path = pathname.replace(/^\/(ru|ky)(?=\/|$)/, "");
  const key = findPageKey(path);

  if (!key) {
    return buildPageMetadata({ locale, path, title: t("title"), description: t("description"), keywords: t("keywords") });
  }
  return buildPageMetadata({
    locale,
    path,
    title: `${t(`pages.${key}.title`)} | ${t("siteName")}`,
    description: t(`pages.${key}.description`, DESCRIPTION_VALUES[key]?.(locale)),
    keywords: t(`pages.${key}.keywords`),
  });
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <SiteShell locale={locale}>{children}</SiteShell>;
}
