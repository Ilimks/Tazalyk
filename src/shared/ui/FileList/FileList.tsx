import { Download, FileSpreadsheet, FileText, Image as ImageIcon } from 'lucide-react';
import { formatFileSize } from '@/shared/lib/utils/format';
import { getSafeDownloadUrl } from '@/shared/lib/utils/url';
import styles from './FileList.module.scss';

export interface FileListItem {
    name: string;
    url: string;
    size?: number;
    fileName?: string;
}

interface FileListProps {
    files: FileListItem[];
    downloadLabel: string;
    units: { kb: string; mb: string };
}

const extensionOf = (name: string) => {
    const dot = name.lastIndexOf('.');
    return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
};

const iconFor = (extension: string) => {
    if (extension === 'xls' || extension === 'xlsx') return { Icon: FileSpreadsheet, tone: styles.xls };
    if (extension === 'doc' || extension === 'docx') return { Icon: FileText, tone: styles.doc };
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) return { Icon: ImageIcon, tone: '' };
    if (extension === 'pdf') return { Icon: FileText, tone: styles.pdf };
    return { Icon: FileText, tone: '' };
};

export const FileList: React.FC<FileListProps> = ({ files, downloadLabel, units }) => {
    const safe = files
        .map((file) => ({ ...file, href: getSafeDownloadUrl(file.url) }))
        .filter((file): file is FileListItem & { href: string } => Boolean(file.href));

    if (safe.length === 0) return null;

    return (
        <ul className={styles.files}>
            {safe.map((file) => {
                const fileName = file.fileName ?? file.name;
                const extension = extensionOf(fileName);
                const { Icon, tone } = iconFor(extension);
                const meta = [extension.toUpperCase(), file.size ? formatFileSize(file.size, units) : ''].filter(Boolean).join(' · ');
                return (
                    <li key={file.href}>
                        <a className={styles.file} href={file.href} target="_blank" rel="noopener noreferrer" download={fileName}>
                            <span className={`${styles.icon} ${tone}`} aria-hidden>
                                <Icon size={20} />
                            </span>
                            <span className={styles.text}>
                                <span className={styles.name}>{file.name}</span>
                                {meta && <span className={styles.meta}>{meta}</span>}
                            </span>
                            <span className={styles.action}>
                                <Download size={18} aria-hidden />
                                <span className={styles.actionLabel}>{downloadLabel}</span>
                            </span>
                        </a>
                    </li>
                );
            })}
        </ul>
    );
};
