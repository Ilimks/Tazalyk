import { useTranslations } from 'next-intl';
import { ArrowLeft, ArrowRight, Ban, CalendarClock, Check, Clock, Repeat } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { PlainText } from '@/shared/ui/PlainText';
import { daysLeft, formatNoticeDateTime, type NoticeStageKind, type ProcurementNotice } from '@/entities/procurement-notice';
import { NoticeStatus } from '../components/NoticeStatus';
import { FileList } from '@/shared/ui/FileList';
import styles from './NoticeDetail.module.scss';

const STAGE_ORDER: NoticeStageKind[] = ['protocol', 'results', 'contract', 'execution'];

interface NoticeDetailProps {
    notice: ProcurementNotice;
    now: number;
}

export const NoticeDetail: React.FC<NoticeDetailProps> = ({ notice, now }) => {
    const t = useTranslations('ProcurementNotices');
    const accepting = notice.state === 'accepting';
    const cancelled = notice.state === 'cancelled';
    const fileLabels = { downloadLabel: t('download'), units: { kb: t('units.kb'), mb: t('units.mb') } };
    const deadline = formatNoticeDateTime(notice.deadline);
    const left = daysLeft(notice.deadline, now);
    const stages = STAGE_ORDER.flatMap((kind) => notice.stages.filter((stage) => stage.kind === kind));
    const deadlinePassed = new Date(notice.deadline).getTime() <= now;

    const facts = [
        { label: t('factNumber'), value: t('number', { number: notice.id }) },
        { label: t('factKind'), value: t(`kinds.${notice.kind}`) },
        { label: t('factCategory'), value: t(`categories.${notice.category}`) },
        { label: t('factPublished'), value: notice.published_at ? formatNoticeDateTime(notice.published_at) : '—' },
        { label: t('factDeadline'), value: deadline, strong: accepting },
        { label: t('factSubmission'), value: t(`submissions.${notice.submission}`) },
    ];

    return (
        <section className={styles.detail}>
            <div className="container">
                <header className={styles.header}>
                    <div className={styles.headerMeta}>
                        <NoticeStatus state={notice.state} />
                        <span className={styles.number}>{t('number', { number: notice.id })}</span>
                    </div>
                    <h1 className={styles.title}>{notice.title}</h1>
                    <p className={styles.kind}>
                        {t(`kinds.${notice.kind}`)} · {t(`categories.${notice.category}`)}
                    </p>
                </header>

                {accepting && (
                    <div className={`${styles.banner} ${styles.bannerOpen}`}>
                        <CalendarClock size={22} aria-hidden />
                        <div>
                            <strong>{t('acceptingTitle', { date: deadline })}</strong>
                            <span>{left < 1 ? t('lastDay') : t('daysLeft', { count: left })} · {t('timeZoneNote')}</span>
                        </div>
                    </div>
                )}

                {cancelled && (
                    <div className={`${styles.banner} ${styles.bannerCancelled}`} role="note">
                        <Ban size={22} aria-hidden />
                        <div>
                            <strong>
                                {notice.cancelled_at
                                    ? t('cancelledTitle', { date: formatNoticeDateTime(notice.cancelled_at) })
                                    : t('states.cancelled')}
                            </strong>
                            {notice.cancel_reason && <span>{t('cancelReason', { reason: notice.cancel_reason })}</span>}
                        </div>
                    </div>
                )}

                {notice.republished_as && (
                    <Link href={`/procurement/${notice.republished_as}`} className={`${styles.banner} ${styles.bannerLink}`}>
                        <Repeat size={22} aria-hidden />
                        <div>
                            <strong>{t('republishedTitle')}</strong>
                            <span>{t('republishedLink', { number: notice.republished_as })}</span>
                        </div>
                        <ArrowRight size={18} aria-hidden className={styles.bannerArrow} />
                    </Link>
                )}

                {notice.previous && (
                    <p className={styles.previous}>
                        {t('previousNote')}{' '}
                        <Link href={`/procurement/${notice.previous}`}>{t('number', { number: notice.previous })}</Link>
                    </p>
                )}

                <div className={styles.layout}>
                    <div className={styles.main}>
                        <section className={styles.block} aria-labelledby="notice-description">
                            <h2 id="notice-description" className={styles.blockTitle}>
                                {t('descriptionTitle')}
                            </h2>
                            <PlainText text={notice.description} />
                        </section>

                        {notice.attachments.length > 0 && (
                            <section className={styles.block} aria-labelledby="notice-files">
                                <h2 id="notice-files" className={styles.blockTitle}>
                                    {t('filesTitle')}
                                </h2>
                                <FileList files={notice.attachments} {...fileLabels} />
                            </section>
                        )}

                        <section className={styles.block} aria-labelledby="notice-progress">
                            <h2 id="notice-progress" className={styles.blockTitle}>
                                {t('progressTitle')}
                            </h2>
                            <ol className={styles.timeline}>
                                {notice.published_at && (
                                    <li className={styles.step}>
                                        <span className={`${styles.mark} ${styles.markDone}`} aria-hidden>
                                            <Check size={14} />
                                        </span>
                                        <div className={styles.stepBody}>
                                            <strong>{t('stepPublished')}</strong>
                                            <span className={styles.stepDate}>{formatNoticeDateTime(notice.published_at)}</span>
                                        </div>
                                    </li>
                                )}
                                {(deadlinePassed || !cancelled) && (
                                    <li className={styles.step}>
                                        <span className={`${styles.mark} ${deadlinePassed ? styles.markDone : styles.markCurrent}`} aria-hidden>
                                            {deadlinePassed ? <Check size={14} /> : <Clock size={14} />}
                                        </span>
                                        <div className={styles.stepBody}>
                                            <strong>{deadlinePassed ? t('stepClosed') : t('stepAccepting')}</strong>
                                            <span className={styles.stepDate}>{deadline}</span>
                                        </div>
                                    </li>
                                )}
                                {stages.map((stage) => (
                                    <li key={stage.kind} className={styles.step}>
                                        <span className={`${styles.mark} ${styles.markDone}`} aria-hidden>
                                            <Check size={14} />
                                        </span>
                                        <div className={styles.stepBody}>
                                            <strong>{t(`stages.${stage.kind}`)}</strong>
                                            <span className={styles.stepDate}>{formatNoticeDateTime(stage.published_at)}</span>
                                            {stage.note && <PlainText text={stage.note} className={styles.stepNote} />}
                                            <FileList files={stage.attachments} {...fileLabels} />
                                        </div>
                                    </li>
                                ))}
                                {cancelled && (
                                    <li className={styles.step}>
                                        <span className={`${styles.mark} ${styles.markCancelled}`} aria-hidden>
                                            <Ban size={14} />
                                        </span>
                                        <div className={styles.stepBody}>
                                            <strong>{t('states.cancelled')}</strong>
                                            {notice.cancelled_at && (
                                                <span className={styles.stepDate}>{formatNoticeDateTime(notice.cancelled_at)}</span>
                                            )}
                                        </div>
                                    </li>
                                )}
                                {notice.state === 'review' && (
                                    <li className={styles.step}>
                                        <span className={`${styles.mark} ${styles.markCurrent}`} aria-hidden>
                                            <Clock size={14} />
                                        </span>
                                        <div className={styles.stepBody}>
                                            <strong>{t('states.review')}</strong>
                                            <span className={styles.stepDate}>{t('reviewNote')}</span>
                                        </div>
                                    </li>
                                )}
                            </ol>
                        </section>
                    </div>

                    <aside className={styles.aside} aria-labelledby="notice-facts">
                        <h2 id="notice-facts" className={styles.blockTitle}>
                            {t('factsTitle')}
                        </h2>
                        <dl className={styles.facts}>
                            {facts.map(({ label, value, strong }) => (
                                <div key={label} className={styles.fact}>
                                    <dt>{label}</dt>
                                    <dd className={strong ? styles.factStrong : undefined}>{value}</dd>
                                </div>
                            ))}
                            <div className={styles.fact}>
                                <dt>{t('factContacts')}</dt>
                                <dd className={styles.contacts}>{notice.contacts}</dd>
                            </div>
                        </dl>
                        <Link href="/procurement" className={styles.back}>
                            <ArrowLeft size={18} aria-hidden />
                            {t('backToList')}
                        </Link>
                    </aside>
                </div>
            </div>
        </section>
    );
};
