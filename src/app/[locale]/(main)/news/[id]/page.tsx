import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { NewsDetail } from "@/widgets/News/ui/components/NewsDetail";
import { BreadcrumbsWidget } from "@/widgets/BreadcrumbsWidget";
import {
  newsApi,
  getNewsTitle,
  getNewsDescription,
  getServerFetchOptions,
} from "@/entities/news";
import { ApiError } from "@/shared/api";
import { SITE_URL } from "@/shared/config/site";
import { truncateText } from "@/shared/lib/utils";
import { JsonLd } from "@/shared/ui/JsonLd";
import { buildPageMetadata } from "@/app/_shell/pageMetadata";

interface NewsDetailProps {
  params: Promise<{
    id: string;
    locale: string;
  }>;
}

const getNews = cache(async (id: string) => {
  try {
    return await newsApi.getById(id, getServerFetchOptions());
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
});

const getRelatedNews = async (id: string) => {
  try {
    const { results } = await newsApi.getAll({ page: 1, page_size: 6 }, getServerFetchOptions());
    return results.filter((item) => String(item.id) !== id).slice(0, 5);
  } catch {
    return [];
  }
};

export async function generateMetadata({ params }: NewsDetailProps): Promise<Metadata> {
  const { id, locale } = await params;
  const news = await getNews(id);
  if (!news) notFound();

  const t = await getTranslations({ locale, namespace: "Metadata" });
  const title = getNewsTitle(news, locale);

  return buildPageMetadata({
    locale,
    path: `/news/${id}`,
    title: `${title} | ${t("siteName")}`,
    shareTitle: title,
    description: getNewsDescription(news, locale) || title,
    keywords: t("pages.news.keywords"),
    article: { publishedTime: news.date || news.created_at, image: news.image },
  });
}

export default async function NewsDetailPage({ params }: NewsDetailProps) {
  const { id, locale } = await params;
  const [news, relatedNews] = await Promise.all([getNews(id), getRelatedNews(id)]);

  if (!news) {
    notFound();
  }

  const title = getNewsTitle(news, locale);
  const article = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: title,
    description: truncateText(getNewsDescription(news, locale) || title, 300),
    datePublished: news.date || news.created_at,
    dateModified: news.created_at || news.date,
    inLanguage: locale,
    mainEntityOfPage: `${SITE_URL}/${locale}/news/${id}`,
    image: news.image ? [news.image] : [`${SITE_URL}/assets/og-image.jpg`],
    publisher: { "@id": `${SITE_URL}/#organization` },
    author: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <main>
      <JsonLd data={article} />
      <BreadcrumbsWidget currentLabel={title} />
      <NewsDetail news={news} relatedNews={relatedNews} />
    </main>
  );
}
