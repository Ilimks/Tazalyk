import type { CleaningKind, CleaningStatus, DistrictId } from './types';

export const DISTRICT_IDS: DistrictId[] = ['leninsky', 'oktyabrsky', 'pervomaisky', 'sverdlovsky'];

export const DISTRICT_COLORS: Record<DistrictId, string> = {
    leninsky: '#2563eb',
    oktyabrsky: '#dc2626',
    pervomaisky: '#d97706',
    sverdlovsky: '#16a34a',
};

export const CLEANING_STATUSES: CleaningStatus[] = ['planned', 'in_progress', 'done', 'problem', 'paused'];

export const CLEANING_KINDS: CleaningKind[] = ['street', 'route'];
