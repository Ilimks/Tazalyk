import { BreadcrumbsWidget } from "@/widgets/BreadcrumbsWidget";
import { Procurements } from "@/widgets/Procurement/ui";

export default function ProcurementRegistry() {
    return (
        <main>
            <BreadcrumbsWidget />
            <Procurements />
        </main>
    );
}
