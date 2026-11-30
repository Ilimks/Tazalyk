'use client'
import { BadgePercent, FileText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { InfoBox } from '@/shared/ui/InfoBox';
import { getDocuments } from '@/widgets/Tariffs/model/tariffsData';
import styles from './TariffsDocuments.module.scss';

const ICONS = { reissue: FileText, benefits: BadgePercent };

export const TariffsDocuments: React.FC = () => {
    const t = useTranslations("Tariffs");

    return (
        <section className={styles.documents} aria-labelledby="tariffs-documents">
            <div className="container">
                <h2 id="tariffs-documents" className={styles.title}>{t('TariffsDocsTitle')}</h2>
                <div className={styles.grid}>
                    {getDocuments(t).map(({ id, title, items }) => (
                        <InfoBox key={id} icon={ICONS[id as keyof typeof ICONS]} title={title} items={items} ordered headingLevel="h3" />
                    ))}
                </div>
            </div>
        </section>
    );
};
