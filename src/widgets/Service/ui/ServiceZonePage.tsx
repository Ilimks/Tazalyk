'use client'
import { Handshake } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { CleaningMapData } from '@/entities/cleaning-map';
import { PageHeader } from '@/shared/ui/PageHeader';
import { InfoBox } from '@/shared/ui/InfoBox';
import { SanitationMap } from './components/SanitationMap';
import styles from './ServiceZonePage.module.scss';

interface Props {
    data: CleaningMapData | null;
}

export const ServiceZonePage: React.FC<Props> = ({ data }) => {
    const t = useTranslations("Service");

    return (
        <>
            <PageHeader
                title={t('ServiceTitle')}
                description={t('ServiceDescription')}
                image="/assets/images/covers/zone.webp"
                imagePosition="50% 46%"
            />
            <section className={styles.map}>
                <div className="container">
                    <SanitationMap data={data} />
                </div>
            </section>
            <section className={styles.provision}>
                <div className="container">
                    <InfoBox icon={Handshake} title={t('ServiceProvisionTitle')} text={t('ServiceProvisionText')} />
                </div>
            </section>
        </>
    )
}
