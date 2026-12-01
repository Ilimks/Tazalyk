import { useTranslations } from 'next-intl';
import { CalendarClock, Headset, Phone } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import styles from './ComplaintsLayout.module.scss';

export const ComplaintsLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const tMain = useTranslations('Main');
    const tEmployee = useTranslations('Employee');

    return (
        <section className={styles.complaints}>
            <div className={`container ${styles.layout}`}>
                {children}
                <aside className={styles.aside}>
                    <h3>{tMain('MainReceptionTitle')}</h3>
                    <a className={styles.call} href="tel:1400">
                        <Headset size={24} aria-hidden />
                        <span>{tMain('MainReceptionCallCenter')}</span>
                        <b>1400</b>
                    </a>
                    <a className={styles.call} href="tel:+996312345102">
                        <Phone size={24} aria-hidden />
                        <span>{tMain('MainReceptionCityNumber')}</span>
                        <b>+996 (312) 34-51-02</b>
                    </a>
                    <p>{tMain('MainReceptionCall')}</p>
                    <Link href="/employee" className={styles.asideLink}>
                        <CalendarClock size={20} aria-hidden />
                        {tEmployee('title')}
                    </Link>
                </aside>
            </div>
        </section>
    );
};
