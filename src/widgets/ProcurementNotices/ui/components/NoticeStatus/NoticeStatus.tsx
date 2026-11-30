import { useTranslations } from 'next-intl';
import type { NoticeState } from '@/entities/procurement-notice';
import styles from './NoticeStatus.module.scss';

const TONES: Record<NoticeState, string> = {
    accepting: styles.open,
    review: styles.waiting,
    protocol: styles.waiting,
    results: styles.done,
    contract: styles.done,
    execution: styles.closed,
    republished: styles.closed,
    cancelled: styles.cancelled,
};

export const NoticeStatus: React.FC<{ state: NoticeState }> = ({ state }) => {
    const t = useTranslations('ProcurementNotices.states');
    return <span className={`${styles.status} ${TONES[state]}`}>{t(state)}</span>;
};
