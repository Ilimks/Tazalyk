import { baseApi, toPageResult, type PaginatedResponse } from '@/shared/api';
import type { NoticeFilter, ProcurementNotice } from '../model/types';

export const NOTICES_PAGE_SIZE = 10;

export const procurementNoticesApi = {
    getPage: async (filter: NoticeFilter, page: number, init?: RequestInit) => {
        const response = await baseApi.get<PaginatedResponse<ProcurementNotice>>(
            '/procurement-notices/',
            { state: filter === 'all' ? undefined : filter, page, page_size: NOTICES_PAGE_SIZE },
            init,
        );
        return toPageResult(response, page, NOTICES_PAGE_SIZE);
    },

    getById: (id: number, init?: RequestInit) => baseApi.get<ProcurementNotice>(`/procurement-notices/${id}/`, undefined, init),

    getAll: async (init?: RequestInit): Promise<ProcurementNotice[]> => {
        const all: ProcurementNotice[] = [];
        for (let page = 1; page <= 50; page++) {
            const { results, next } = await baseApi.get<PaginatedResponse<ProcurementNotice>>(
                '/procurement-notices/',
                { page, page_size: 20 },
                init,
            );
            all.push(...results);
            if (!next) break;
        }
        return all;
    },
};
