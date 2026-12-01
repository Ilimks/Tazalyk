import { useTranslations } from 'next-intl';
import { FileList } from '@/shared/ui/FileList';
import { TARIFF_FORMS } from '@/widgets/Tariffs/model/tariffsData';
import styles from './TariffsForms.module.scss';

export const TariffsForms: React.FC = () => {
    const t = useTranslations('Tariffs.forms');
    const files = TARIFF_FORMS.map(({ id, url, fileName }) => ({ name: t(`items.${id}`), url, fileName }));

    return (
        <section className={styles.forms} aria-labelledby="tariffs-forms">
            <div className="container">
                <h2 id="tariffs-forms" className={styles.title}>{t('title')}</h2>
                <p className={styles.lead}>{t('lead')}</p>
                <div className={styles.list}>
                    <FileList files={files} downloadLabel={t('download')} units={{ kb: t('units.kb'), mb: t('units.mb') }} />
                </div>
            </div>
        </section>
    );
};
