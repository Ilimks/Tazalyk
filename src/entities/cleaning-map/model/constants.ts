import type { CleaningKind, CleaningStatus, DistrictId } from './types';

export const DISTRICT_IDS: DistrictId[] = ['leninsky', 'oktyabrsky', 'pervomaisky', 'sverdlovsky'];

export const DISTRICT_COLORS: Record<DistrictId, string> = {
    leninsky: '#7c3aed',
    oktyabrsky: '#0e7490',
    pervomaisky: '#be185d',
    sverdlovsky: '#a16207',
};

export const CLEANING_STATUSES: CleaningStatus[] = ['in_progress', 'planned', 'done', 'problem', 'paused'];

export const STATUS_COLORS: Record<CleaningStatus, string> = {
    planned: '#2563eb',
    in_progress: '#f59e0b',
    done: '#16a34a',
    problem: '#dc2626',
    paused: '#64748b',
};

export const CLEANING_KINDS: CleaningKind[] = ['street', 'route'];
