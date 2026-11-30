import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { BreadcrumbsWidget } from "@/widgets/BreadcrumbsWidget";
import { Procurements } from "@/widgets/Procurement/ui";

interface RegistryPageProps {
    params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: RegistryPageProps): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "Metadata" });
    const title = `${t("pages.procurementRegistry.title")} | ${t("siteName")}`;
    const description = t("pages.procurementRegistry.description");
    return { title, description, openGraph: { title, description }, twitter: { title, description } };
}

export default function ProcurementRegistry() {
    return (
        <main>
            <BreadcrumbsWidget />
            <Procurements />
        </main>
    );
}
