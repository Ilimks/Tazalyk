import type { NoticeFilter } from '@/entities/procurement-notice';

export const NOTICE_FILTERS: NoticeFilter[] = ['all', 'open', 'closed', 'cancelled'];

export const toFilter = (value: string | undefined): NoticeFilter =>
    NOTICE_FILTERS.includes(value as NoticeFilter) ? (value as NoticeFilter) : 'all';

export const toPage = (value: string | undefined) => {
    const page = Number(value);
    return Number.isInteger(page) && page > 0 ? page : 1;
};

export const listHref = (filter: NoticeFilter, page = 1) => {
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('state', filter);
    if (page > 1) params.set('page', String(page));
    const query = params.toString();
    return `/procurement${query ? `?${query}` : ''}`;
};
