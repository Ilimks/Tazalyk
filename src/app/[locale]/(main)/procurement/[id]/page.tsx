import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BreadcrumbsWidget } from "@/widgets/BreadcrumbsWidget";
import { NoticeDetail } from "@/widgets/ProcurementNotices/ui";
import { procurementNoticesApi } from "@/entities/procurement-notice";
import { ApiError, getServerFetchOptions } from "@/shared/api";
import { SITE_URL } from "@/shared/config/site";

interface NoticePageProps {
    params: Promise<{ id: string; locale: string }>;
}

const getNotice = cache(async (id: string) => {
    if (!/^\d{1,9}$/.test(id)) return null;
    try {
        return await procurementNoticesApi.getById(Number(id), getServerFetchOptions());
    } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
    }
});

const truncate = (text: string, max: number) =>
    text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

export async function generateMetadata({ params }: NoticePageProps): Promise<Metadata> {
    const { id, locale } = await params;
    const notice = await getNotice(id);
    if (!notice) notFound();

    const t = await getTranslations({ locale, namespace: "Metadata" });
    const title = `${notice.title} | ${t("siteName")}`;
    const description = truncate(notice.description.replace(/\s+/g, " ").trim(), 160);

    return {
        title,
        description,
        openGraph: {
            title: notice.title,
            description,
            type: "article",
            url: `${SITE_URL}/${locale}/procurement/${notice.id}`,
            siteName: t("siteName"),
            locale: locale === "ky" ? "ky_KG" : "ru_RU",
            publishedTime: notice.published_at ?? undefined,
        },
        twitter: { title: notice.title, description },
    };
}

export default async function NoticePage({ params }: NoticePageProps) {
    const { id } = await params;
    const notice = await getNotice(id);
    if (!notice) notFound();

    return (
        <main>
            <BreadcrumbsWidget currentLabel={notice.title} />
            <NoticeDetail notice={notice} now={Date.now()} />
        </main>
    );
}
