import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BreadcrumbsWidget } from "@/widgets/BreadcrumbsWidget";
import { NoticeDetail } from "@/widgets/ProcurementNotices/ui";
import { procurementNoticesApi } from "@/entities/procurement-notice";
import { ApiError, getServerFetchOptions } from "@/shared/api";
import { buildPageMetadata } from "@/app/_shell/pageMetadata";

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

export async function generateMetadata({ params }: NoticePageProps): Promise<Metadata> {
    const { id, locale } = await params;
    const notice = await getNotice(id);
    if (!notice) notFound();

    const t = await getTranslations({ locale, namespace: "Metadata" });

    return buildPageMetadata({
        locale,
        path: `/procurement/${notice.id}`,
        title: `${notice.title} | ${t("siteName")}`,
        shareTitle: notice.title,
        description: notice.description || notice.title,
        keywords: t("pages.procurement.keywords"),
        article: { publishedTime: notice.published_at ?? undefined },
    });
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
