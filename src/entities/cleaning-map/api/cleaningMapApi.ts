import { baseApi, getServerFetchOptions } from '@/shared/api';
import type { CleaningMapData } from '../model/types';

export const CLEANING_MAP_REVALIDATE_SECONDS = 60;

export const getCleaningMap = async (): Promise<CleaningMapData | null> => {
    try {
        const data = await baseApi.get<CleaningMapData>(
            '/cleaning-map/',
            undefined,
            getServerFetchOptions(CLEANING_MAP_REVALIDATE_SECONDS),
        );
        return Array.isArray(data?.districts) && Array.isArray(data?.items) ? data : null;
    } catch {
        return null;
    }
};
