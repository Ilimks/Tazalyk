import { getTranslations } from 'next-intl/server';
import { ArrowRight, ClipboardList, Megaphone } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { PageHeader } from '@/shared/ui/PageHeader';
import { Pagination } from '@/shared/ui/Pagination';
import { getServerFetchOptions, type PageResult } from '@/shared/api';
import { procurementNoticesApi, type NoticeFilter, type ProcurementNotice } from '@/entities/procurement-notice';
import { ProcurementFilesSection } from '@/widgets/Procurement/ui/components/ProcurementFilesSection';
import { NOTICE_FILTERS, listHref } from '../model/filters';
import { NoticeCard } from './components/NoticeCard';
import styles from './ProcurementNoticesPage.module.scss';

interface ProcurementNoticesPageProps {
    filter: NoticeFilter;
    page: number;
}

const loadNotices = async (filter: NoticeFilter, page: number): Promise<PageResult<ProcurementNotice> | null> => {
    try {
        return await procurementNoticesApi.getPage(filter, page, getServerFetchOptions());
    } catch (error) {
        console.error('Failed to load procurement notices:', error);
        return null;
    }
};

export const ProcurementNoticesPage = async ({ filter, page }: ProcurementNoticesPageProps) => {
    const [t, result] = await Promise.all([getTranslations('ProcurementNotices'), loadNotices(filter, page)]);
    const now = Date.now();

    return (
        <>
            <PageHeader
                title={t('title')}
                description={t('description')}
                image="/assets/images/covers/procurement.webp"
                imagePosition="50% 42%"
            />

            <section className={styles.section} aria-labelledby="notices-heading">
                <div className="container">
                    <h2 id="notices-heading" className={styles.srOnly}>
                        {t('title')}
                    </h2>
                    <nav className={styles.filters} aria-label={t('filtersLabel')}>
                        {NOTICE_FILTERS.map((value) => (
                            <Link
                                key={value}
                                href={listHref(value)}
                                className={`${styles.filter} ${value === filter ? styles.filterActive : ''}`}
                                aria-current={value === filter ? 'page' : undefined}
                                scroll={false}
                            >
                                {t(`filters.${value}`)}
                            </Link>
                        ))}
                    </nav>

                    {result === null && (
                        <div className={styles.empty} role="alert">
                            <Megaphone size={28} aria-hidden />
                            <p>{t('loadError')}</p>
                        </div>
                    )}

                    {result !== null && result.items.length === 0 && (
                        <div className={styles.empty}>
                            <Megaphone size={28} aria-hidden />
                            <h3>{t(`emptyTitle.${filter}`)}</h3>
                            <p>{t('emptyDescription')}</p>
                        </div>
                    )}

                    {result !== null && result.items.length > 0 && (
                        <>
                            <div className={styles.list}>
                                {result.items.map((notice) => (
                                    <NoticeCard key={notice.id} notice={notice} now={now} />
                                ))}
                            </div>
                            <Pagination
                                currentPage={result.currentPage}
                                totalPages={result.totalPages}
                                hrefFor={(target) => listHref(filter, target)}
                            />
                        </>
                    )}

                    <Link href="/procurement/registry" className={styles.registry}>
                        <span className={styles.registryIcon} aria-hidden>
                            <ClipboardList size={24} />
                        </span>
                        <span className={styles.registryText}>
                            <strong>{t('registryTitle')}</strong>
                            <span>{t('registryText')}</span>
                        </span>
                        <span className={styles.registryLink}>
                            {t('registryLink')}
                            <ArrowRight size={18} aria-hidden />
                        </span>
                    </Link>
                </div>
            </section>

            <ProcurementFilesSection />
        </>
    );
};
