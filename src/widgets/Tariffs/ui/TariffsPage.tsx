'use client'
import { getAdditionalInfo } from '../model/tariffsData';
import { useTranslations } from 'next-intl';
import { PageHeader } from '@/shared/ui/PageHeader';
import { InfoBox } from '@/shared/ui/InfoBox';
import { TariffsSection } from './components/TariffsSection';
import { TariffsDocuments } from './components/TariffsDocuments';
import styles from './TariffsPage.module.scss';

export const TariffsPage: React.FC = () => {
    const t = useTranslations("Tariffs");
    const additionalInfo = getAdditionalInfo(t);

    return (
        <>
            <PageHeader
                title={t('TariffsTitle')}
                description={t('TariffsDescription')}
                image="/assets/images/covers/tariffs.webp"
                imagePosition="50% 50%"
            />

            <TariffsSection />

            <TariffsDocuments />

            <section className={styles.note}>
                <div className="container">
                    <InfoBox
                        title={additionalInfo.title}
                        items={additionalInfo.items}
                    />
                </div>
            </section>
        </>
    )
}
