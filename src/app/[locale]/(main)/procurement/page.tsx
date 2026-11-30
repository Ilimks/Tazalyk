import { BreadcrumbsWidget } from "@/widgets/BreadcrumbsWidget";
import { ProcurementNoticesPage } from "@/widgets/ProcurementNotices/ui";
import { toFilter, toPage } from "@/widgets/ProcurementNotices/model/filters";

interface ProcurementPageProps {
    searchParams: Promise<{ state?: string; page?: string }>;
}

export default async function Procurement({ searchParams }: ProcurementPageProps) {
    const { state, page } = await searchParams;

    return (
        <main>
            <BreadcrumbsWidget />
            <ProcurementNoticesPage filter={toFilter(state)} page={toPage(page)} />
        </main>
    );
}
