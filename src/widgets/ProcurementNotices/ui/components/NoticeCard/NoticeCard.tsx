import { useTranslations } from 'next-intl';
import { ArrowRight, CalendarClock } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { daysLeft, formatNoticeDate, formatNoticeDateTime, type ProcurementNotice } from '@/entities/procurement-notice';
import { NoticeStatus } from '../NoticeStatus';
import styles from './NoticeCard.module.scss';

interface NoticeCardProps {
    notice: ProcurementNotice;
    now: number;
}

export const NoticeCard: React.FC<NoticeCardProps> = ({ notice, now }) => {
    const t = useTranslations('ProcurementNotices');
    const accepting = notice.state === 'accepting';
    const cancelled = notice.state === 'cancelled';
    const left = daysLeft(notice.deadline, now);
    const deadlineText = accepting
        ? t('deadline', { date: formatNoticeDateTime(notice.deadline) })
        : cancelled && notice.cancelled_at
          ? t('cancelledOn', { date: formatNoticeDateTime(notice.cancelled_at) })
          : t('deadlinePassed', { date: formatNoticeDateTime(notice.deadline) });

    return (
        <article className={styles.card}>
            <div className={styles.head}>
                <NoticeStatus state={notice.state} />
                <span className={styles.number}>{t('number', { number: notice.id })}</span>
            </div>
            <h2 className={styles.title}>
                <Link href={`/procurement/${notice.id}`} className={styles.link}>
                    {notice.title}
                </Link>
            </h2>
            <p className={styles.kind}>
                {t(`kinds.${notice.kind}`)} · {t(`categories.${notice.category}`)}
            </p>
            <div className={styles.foot}>
                <span className={`${styles.deadline} ${accepting ? styles.deadlineOpen : ''}`}>
                    <CalendarClock size={18} aria-hidden />
                    {deadlineText}
                    {accepting && (
                        <span className={styles.left}>{left < 1 ? t('lastDay') : t('daysLeft', { count: left })}</span>
                    )}
                </span>
                {notice.published_at && (
                    <span className={styles.published}>{t('published', { date: formatNoticeDate(notice.published_at) })}</span>
                )}
                <span className={styles.more} aria-hidden>
                    {t('more')}
                    <ArrowRight size={16} />
                </span>
            </div>
        </article>
    );
};
