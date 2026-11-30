import { useTranslations } from 'next-intl';
import { Download, FileSpreadsheet, FileText, Image as ImageIcon } from 'lucide-react';
import { formatFileSize, type NoticeAttachment } from '@/entities/procurement-notice';
import { getSafeDownloadUrl } from '@/shared/lib/utils/url';
import styles from './NoticeFiles.module.scss';

const iconFor = (name: string) => {
    const extension = name.split('.').pop()?.toLowerCase() || '';
    if (extension === 'xls' || extension === 'xlsx') return { Icon: FileSpreadsheet, tone: styles.xls };
    if (extension === 'doc' || extension === 'docx') return { Icon: FileText, tone: styles.doc };
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) return { Icon: ImageIcon, tone: '' };
    if (extension === 'pdf') return { Icon: FileText, tone: styles.pdf };
    return { Icon: FileText, tone: '' };
};

export const NoticeFiles: React.FC<{ files: NoticeAttachment[] }> = ({ files }) => {
    const t = useTranslations('ProcurementNotices');
    const units = { kb: t('units.kb'), mb: t('units.mb') };
    const safe = files
        .map((file) => ({ ...file, href: getSafeDownloadUrl(file.url) }))
        .filter((file): file is NoticeAttachment & { href: string } => Boolean(file.href));

    if (safe.length === 0) return null;

    return (
        <ul className={styles.files}>
            {safe.map((file) => {
                const { Icon, tone } = iconFor(file.name);
                const extension = file.name.split('.').pop()?.toUpperCase();
                const size = formatFileSize(file.size, units);
                return (
                    <li key={file.href}>
                        <a className={styles.file} href={file.href} target="_blank" rel="noopener noreferrer" download={file.name}>
                            <span className={`${styles.icon} ${tone}`} aria-hidden>
                                <Icon size={20} />
                            </span>
                            <span className={styles.text}>
                                <span className={styles.name}>{file.name}</span>
                                <span className={styles.meta}>{[extension, size].filter(Boolean).join(' · ')}</span>
                            </span>
                            <span className={styles.action}>
                                <Download size={18} aria-hidden />
                                <span className={styles.actionLabel}>{t('download')}</span>
                            </span>
                        </a>
                    </li>
                );
            })}
        </ul>
    );
};
