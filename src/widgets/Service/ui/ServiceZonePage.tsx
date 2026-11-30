'use client'
import { Handshake } from 'lucide-react';
import { ServiceZoneMap } from './components/ServiceZoneMap';
import { PageHeader } from '@/shared/ui/PageHeader';
import { InfoBox } from '@/shared/ui/InfoBox';
import { useTranslations } from 'next-intl';
import styles from './ServiceZonePage.module.scss';

export const ServiceZonePage: React.FC = () => {
    const t = useTranslations("Service");

    return (
        <>
            <PageHeader
                title={t('ServiceTitle')}
                description={t('ServiceDescription')}
                image="/assets/images/covers/zone.webp"
                imagePosition="50% 46%"
            />
            <section className={styles.provision}>
                <div className="container">
                    <InfoBox icon={Handshake} title={t('ServiceProvisionTitle')} text={t('ServiceProvisionText')} />
                </div>
            </section>
            <ServiceZoneMap />
        </>
    )
}
