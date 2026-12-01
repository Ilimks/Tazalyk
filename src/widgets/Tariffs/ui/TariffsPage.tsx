'use client'
import { getAdditionalInfo, getChangesBlock, getContractBlock, getPopulationDocumentsBlock } from '../model/tariffsData';
import { useTranslations } from 'next-intl';
import { TARIFF_FORMS_VISIBLE } from '@/shared/config/site';
import { PageHeader } from '@/shared/ui/PageHeader';
import { InfoBox } from '@/shared/ui/InfoBox';
import { TariffsSection } from './components/TariffsSection';
import { TariffsBlock } from './components/TariffsBlock';
import { TariffsForms } from './components/TariffsForms';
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

            <section className={styles.note}>
                <div className="container">
                    <InfoBox
                        title={additionalInfo.title}
                        items={additionalInfo.items}
                    />
                </div>
            </section>

            <TariffsBlock block={getContractBlock(t)} />

            <TariffsBlock block={getChangesBlock(t)} />

            <div className={styles.tail}>
                <TariffsBlock block={getPopulationDocumentsBlock(t)} />
                {TARIFF_FORMS_VISIBLE && <TariffsForms />}
            </div>
        </>
    )
}
