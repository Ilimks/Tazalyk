import { baseApi, getServerFetchOptions } from '@/shared/api';
import type { CleaningMapData } from '../model/types';

export const CLEANING_MAP_REVALIDATE_SECONDS = 60;

const isMapData = (data: CleaningMapData | null | undefined): data is CleaningMapData =>
    Array.isArray(data?.districts) && Array.isArray(data?.items);

export const getCleaningMap = async (): Promise<CleaningMapData | null> => {
    try {
        const data = await baseApi.get<CleaningMapData>(
            '/cleaning-map/',
            undefined,
            getServerFetchOptions(CLEANING_MAP_REVALIDATE_SECONDS),
        );
        return isMapData(data) ? data : null;
    } catch {
        return null;
    }
};

export const getFreshCleaningMap = async (): Promise<CleaningMapData | null> => {
    try {
        const data = await baseApi.get<CleaningMapData>('/cleaning-map/', undefined, { cache: 'no-store' });
        return isMapData(data) ? data : null;
    } catch {
        return null;
    }
};
