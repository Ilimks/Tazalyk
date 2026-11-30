import { useTranslations } from 'next-intl';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import styles from './Pagination.module.scss';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange?: (page: number) => void;
    hrefFor?: (page: number) => string;
    itemsPerPage?: number;
    totalItems?: number;
    currentItemsCount?: number;
}

interface ControlProps {
    page: number;
    className: string;
    label: string;
    current?: boolean;
    disabled?: boolean;
    children: React.ReactNode;
}

export const Pagination: React.FC<PaginationProps> = ({
    currentPage,
    totalPages,
    onPageChange,
    hrefFor,
    totalItems,
    currentItemsCount,
}) => {
    const t = useTranslations('Pagination');

    if (totalPages <= 1) {
        return null;
    }

    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    const pages = [];
    for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
    }

    const Control = ({ page, className, label, current = false, disabled = false, children }: ControlProps) => {
        if (hrefFor) {
            if (disabled) {
                return (
                    <span className={`${className} ${styles.disabled}`} aria-label={label} aria-disabled="true">
                        {children}
                    </span>
                );
            }
            return (
                <Link
                    href={hrefFor(page)}
                    className={className}
                    aria-label={label}
                    aria-current={current ? 'page' : undefined}
                    scroll
                >
                    {children}
                </Link>
            );
        }
        return (
            <button
                type="button"
                className={className}
                onClick={() => onPageChange?.(page)}
                disabled={disabled}
                aria-label={label}
                aria-current={current ? 'page' : undefined}
            >
                {children}
            </button>
        );
    };

    return (
        <div className={styles.pagination}>
            <Control
                page={currentPage - 1}
                className={styles.paginationArrow}
                label={t('previous')}
                disabled={currentPage === 1}
            >
                <ChevronLeft size={20} aria-hidden />
            </Control>

            {startPage > 1 && (
                <>
                    <Control page={1} className={styles.paginationItem} label={t('first')}>
                        1
                    </Control>
                    {startPage > 2 && <span className={styles.paginationDots}>...</span>}
                </>
            )}

            {pages.map((page) => (
                <Control
                    key={page}
                    page={page}
                    className={`${styles.paginationItem} ${currentPage === page ? styles.active : ''}`}
                    label={t('page', { page })}
                    current={currentPage === page}
                >
                    {page}
                </Control>
            ))}

            {endPage < totalPages && (
                <>
                    {endPage < totalPages - 1 && <span className={styles.paginationDots}>...</span>}
                    <Control page={totalPages} className={styles.paginationItem} label={t('last')}>
                        {totalPages}
                    </Control>
                </>
            )}

            <Control
                page={currentPage + 1}
                className={styles.paginationArrow}
                label={t('next')}
                disabled={currentPage === totalPages}
            >
                <ChevronRight size={20} aria-hidden />
            </Control>

            {totalItems !== undefined && currentItemsCount !== undefined && (
                <div className={styles.paginationInfo}>
                    {t('shown', { count: currentItemsCount, total: totalItems })}
                </div>
            )}
        </div>
    );
};
