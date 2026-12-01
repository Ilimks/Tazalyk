import { getCleaningMap } from "@/entities/cleaning-map";
import { BreadcrumbsWidget } from "@/widgets/BreadcrumbsWidget";
import { ServiceZonePage } from "@/widgets/Service/ui";

export default async function ServiceZone() {
    const data = await getCleaningMap();

    return (
        <main>
            <BreadcrumbsWidget />
            <ServiceZonePage data={data} />
        </main>
    );
}
