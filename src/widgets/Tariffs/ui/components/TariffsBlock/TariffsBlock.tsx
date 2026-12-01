import {
    BadgePercent,
    Building2,
    Calculator,
    Container,
    FileText,
    House,
    KeyRound,
    ListChecks,
    Scale,
    TriangleAlert,
    UserRound,
    type LucideIcon,
} from 'lucide-react';
import { InfoBox } from '@/shared/ui/InfoBox';
import type { TariffsBlockData } from '@/widgets/Tariffs/model/tariffsData';
import styles from './TariffsBlock.module.scss';

const ICONS: Record<string, LucideIcon> = {
    required: Scale,
    steps: ListChecks,
    special: KeyRound,
    legal: Building2,
    individual: UserRound,
    norms: Calculator,
    actual: Container,
    organizations: Building2,
    residents: House,
    refusal: TriangleAlert,
    reissue: FileText,
    benefits: BadgePercent,
};

export const TariffsBlock: React.FC<{ block: TariffsBlockData }> = ({ block }) => (
    <section className={styles.block} aria-labelledby={`tariffs-${block.id}`}>
        <div className="container">
            <h2 id={`tariffs-${block.id}`} className={styles.title}>{block.title}</h2>
            <div className={styles.grid}>
                {block.cards.map(({ id, title, text, items, ordered, wide }) => (
                    <div key={id} className={wide ? styles.wide : undefined}>
                        <InfoBox icon={ICONS[id]} title={title} text={text} items={items} ordered={ordered} headingLevel="h3" />
                    </div>
                ))}
            </div>
        </div>
    </section>
);
