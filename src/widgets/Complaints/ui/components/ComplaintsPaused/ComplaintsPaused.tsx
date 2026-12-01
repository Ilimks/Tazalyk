import { useTranslations } from 'next-intl';
import { Mail, Wrench } from 'lucide-react';
import { ORGANIZATION } from '@/shared/config/site';
import styles from './ComplaintsPaused.module.scss';

export const ComplaintsPaused: React.FC = () => {
    const t = useTranslations('Complaints.paused');

    return (
        <div className={styles.paused} role="status">
            <span className={styles.icon} aria-hidden>
                <Wrench size={30} />
            </span>
            <h2 className={styles.title}>{t('title')}</h2>
            <p className={styles.text}>{t('text')}</p>
            <p className={styles.text}>{t('how')}</p>
            <a className={styles.mail} href={`mailto:${ORGANIZATION.email}`}>
                <Mail size={20} aria-hidden />
                {ORGANIZATION.email}
            </a>
            <p className={styles.thanks}>{t('thanks')}</p>
        </div>
    );
};
