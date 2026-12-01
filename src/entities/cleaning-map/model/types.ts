export type DistrictId = 'leninsky' | 'oktyabrsky' | 'pervomaisky' | 'sverdlovsky';
export type CleaningKind = 'street' | 'route';
export type CleaningStatus = 'planned' | 'in_progress' | 'done' | 'problem' | 'paused';
export type MapPoint = [number, number];

export interface District {
    id: DistrictId;
    name: string;
    name_ky: string;
    rings: MapPoint[][];
}

export interface CleaningLine {
    id: number;
    kind: CleaningKind;
    name: string;
    name_ky: string;
    district: DistrictId;
    status: CleaningStatus;
    note: string;
    note_ky: string;
    schedule: string;
    schedule_ky: string;
    starts_on: string | null;
    ends_on: string | null;
    points: MapPoint[];
    updated_at: string;
}

export interface CleaningMapData {
    districts: District[];
    items: CleaningLine[];
}
