'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { LatLngBounds, LayerGroup, Polygon, Polyline } from 'leaflet';
import { MapPin } from 'lucide-react';
import { BASES, BISHKEK_BOUNDARY, MapStage, addBasePins, useCityMap } from '@/shared/ui/CityMap';
import {
    CLEANING_STATUSES,
    DISTRICT_COLORS,
    DISTRICT_IDS,
    type CleaningLine,
    type CleaningMapData,
    type CleaningStatus,
    type District,
    type DistrictId,
    type MapPoint,
} from '@/entities/cleaning-map';
import styles from './SanitationMap.module.scss';

interface Props {
    data: CleaningMapData | null;
}

interface Filters {
    district: DistrictId | '';
    status: CleaningStatus | '';
}

type LayerKey = 'districts' | 'streets' | 'routes' | 'bases';

const NO_FILTERS: Filters = { district: '', status: '' };
const ALL_LAYERS: Record<LayerKey, boolean> = { districts: true, streets: true, routes: true, bases: true };
const LAYER_KEYS: LayerKey[] = ['districts', 'streets', 'routes', 'bases'];
const LINE_ZOOM = 16;

const fitOptions = () => {
    const side = window.innerWidth > 600 ? 24 : 12;
    return { padding: [side, side] as [number, number], maxZoom: 15 };
};

const ringArea = (ring: MapPoint[]) =>
    Math.abs(ring.reduce((sum, [lat, lon], i) => {
        const [nextLat, nextLon] = ring[(i + 1) % ring.length];
        return sum + lon * nextLat - nextLon * lat;
    }, 0)) / 2;

const GRID = 24;
const KEEP_CLEAR = 0.02;
const BASE_POINTS: MapPoint[] = BASES.map((base) => [base.lat, base.lon]);

const insideRing = ([lat, lon]: MapPoint, ring: MapPoint[]) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [latI, lonI] = ring[i];
        const [latJ, lonJ] = ring[j];
        if (latI > lat !== latJ > lat && lon < ((lonJ - lonI) * (lat - latI)) / (latJ - latI) + lonI) inside = !inside;
    }
    return inside;
};

const edgeDistance = ([lat, lon]: MapPoint, ring: MapPoint[]) => {
    let best = Infinity;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ay, ax] = ring[j];
        const [by, bx] = ring[i];
        const dx = bx - ax;
        const dy = by - ay;
        const t = dx || dy ? Math.max(0, Math.min(1, ((lon - ax) * dx + (lat - ay) * dy) / (dx * dx + dy * dy))) : 0;
        best = Math.min(best, Math.hypot(lon - ax - t * dx, lat - ay - t * dy));
    }
    return best;
};

const labelPoint = (district: District): MapPoint => {
    const ring = [...district.rings].sort((a, b) => ringArea(b) - ringArea(a))[0];
    const lats = ring.map(([lat]) => lat);
    const lons = ring.map(([, lon]) => lon);
    const [south, north, west, east] = [Math.min(...lats), Math.max(...lats), Math.min(...lons), Math.max(...lons)];
    let best: MapPoint = ring[0];
    let bestDistance = -1;
    for (let row = 1; row < GRID; row++) {
        for (let col = 1; col < GRID; col++) {
            const point: MapPoint = [south + ((north - south) * row) / GRID, west + ((east - west) * col) / GRID];
            if (!insideRing(point, ring)) continue;
            if (BASE_POINTS.some(([lat, lon]) => Math.hypot(point[0] - lat, point[1] - lon) < KEEP_CLEAR)) continue;
            const distance = edgeDistance(point, ring);
            if (distance > bestDistance) {
                best = point;
                bestDistance = distance;
            }
        }
    }
    return best;
};

const matches = (line: CleaningLine, filters: Filters, layers: Record<LayerKey, boolean>) =>
    (!filters.district || line.district === filters.district) &&
    (!filters.status || line.status === filters.status) &&
    (line.kind === 'route' ? layers.routes : layers.streets);

export const SanitationMap: React.FC<Props> = ({ data }) => {
    const t = useTranslations('SanitationMap');
    const tCity = useTranslations('CityMap');
    const tDistrict = useTranslations('Districts');
    const locale = useLocale();
    const canvasRef = useRef<HTMLDivElement>(null);
    const fieldId = useId();
    const districtShapes = useRef(new Map<DistrictId, Polygon>());
    const lineShapes = useRef(new Map<number, Polyline>());
    const layersRef = useRef<Partial<Record<LayerKey, LayerGroup>>>({});

    const [draft, setDraft] = useState<Filters>(NO_FILTERS);
    const [filters, setFilters] = useState<Filters>(NO_FILTERS);
    const [layers, setLayers] = useState(ALL_LAYERS);

    const districts = useMemo(() => data?.districts ?? [], [data]);
    const lines = useMemo(() => data?.items ?? [], [data]);

    const lineName = (line: CleaningLine) => (locale === 'ky' && line.name_ky) || line.name;
    const lineNote = (line: CleaningLine) => (locale === 'ky' && line.note_ky) || line.note;
    const formatDate = (value: string) =>
        new Intl.DateTimeFormat(locale === 'ky' ? 'ky-KG' : 'ru-RU', { timeZone: 'Asia/Bishkek' }).format(new Date(value));

    const { map, leaflet, state, hint, flyTo } = useCityMap(canvasRef, {
        home: (L) => L.latLngBounds(BISHKEK_BOUNDARY[0]),
        fit: fitOptions,
        cityFill: false,
        setup: (L, created) => {
            if (!canvasRef.current) return;
            layersRef.current.bases = addBasePins(
                L,
                created,
                canvasRef.current,
                {
                    name: (id) => tCity(`bases.${id}.name`),
                    address: (id) => tCity(`bases.${id}.address`),
                },
                undefined,
                false,
            );
        },
    });

    const popupFor = (line: CleaningLine) => {
        const box = document.createElement('div');
        box.className = styles.popup;
        const title = document.createElement('b');
        title.textContent = lineName(line);
        const meta = document.createElement('span');
        meta.textContent = `${t(line.kind === 'route' ? 'route' : 'street')} · ${tDistrict(line.district)}`;
        const status = document.createElement('span');
        status.className = `${styles.status} ${styles[`status_${line.status}`] ?? ''}`;
        status.textContent = t(`statuses.${line.status}`);
        box.append(title, meta, status);
        const note = lineNote(line);
        if (note) {
            const text = document.createElement('p');
            text.textContent = note;
            box.append(text);
        }
        const updated = document.createElement('small');
        updated.textContent = t('updated', { date: formatDate(line.updated_at) });
        box.append(updated);
        return box;
    };

    useEffect(() => {
        const L = leaflet.current;
        if (!map || !L) return;

        const districtLayer = L.layerGroup();
        districtShapes.current.clear();
        districts.forEach((district) => {
            const color = DISTRICT_COLORS[district.id];
            const shape = L.polygon(district.rings, {
                color,
                weight: 2,
                opacity: 0.85,
                fillColor: color,
                fillOpacity: 0.16,
                interactive: false,
            }).addTo(districtLayer);
            districtShapes.current.set(district.id, shape);
            const label = document.createElement('span');
            label.textContent = tDistrict(district.id);
            label.style.setProperty('--district', color);
            L.marker(labelPoint(district), {
                interactive: false,
                keyboard: false,
                icon: L.divIcon({ className: styles.districtLabel, html: label, iconSize: [0, 0] }),
            }).addTo(districtLayer);
        });
        districtLayer.addTo(map);
        layersRef.current.districts = districtLayer;

        return () => {
            districtLayer.remove();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [map, districts, locale]);

    useEffect(() => {
        const L = leaflet.current;
        if (!map || !L) return;

        const lineLayer = L.layerGroup();
        lineShapes.current.clear();
        lines
            .filter((line) => matches(line, filters, layers))
            .forEach((line) => {
                const color = DISTRICT_COLORS[line.district];
                L.polyline(line.points, { color: '#fff', weight: 9, opacity: 0.9, interactive: false, lineCap: 'round' }).addTo(lineLayer);
                const shape = L.polyline(line.points, {
                    color,
                    weight: 5,
                    opacity: 1,
                    lineCap: 'round',
                    lineJoin: 'round',
                    dashArray: line.kind === 'route' ? '10 9' : undefined,
                    className: styles.line,
                }).addTo(lineLayer);
                shape.bindPopup(() => popupFor(line), { className: styles.popupWrap, maxWidth: 300 });
                shape.bindTooltip(lineName(line), { sticky: true, className: styles.lineTip });
                lineShapes.current.set(line.id, shape);
            });
        lineLayer.addTo(map);

        return () => {
            lineLayer.remove();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [map, lines, filters, layers, locale]);

    useEffect(() => {
        const districtLayer = layersRef.current.districts;
        if (!map || !districtLayer) return;
        if (layers.districts) districtLayer.addTo(map);
        else districtLayer.remove();
        districtShapes.current.forEach((shape, id) => {
            const chosen = !filters.district || filters.district === id;
            shape.setStyle({ fillOpacity: chosen ? (filters.district ? 0.24 : 0.16) : 0.04, opacity: chosen ? 0.85 : 0.3 });
        });
    }, [map, layers.districts, filters.district, districts]);

    useEffect(() => {
        const bases = layersRef.current.bases;
        if (!map || !bases) return;
        if (layers.bases) bases.addTo(map);
        else bases.remove();
    }, [map, layers.bases]);

    const apply = (next: Filters) => {
        setFilters(next);
        const shape = next.district ? districtShapes.current.get(next.district) : null;
        flyTo(shape ? (shape.getBounds() as LatLngBounds) : null);
    };

    const reset = () => {
        setDraft(NO_FILTERS);
        apply(NO_FILTERS);
    };

    const showLine = (line: CleaningLine) => {
        const L = leaflet.current;
        const shape = lineShapes.current.get(line.id);
        if (!L || !shape) return;
        flyTo(L.latLngBounds(line.points), LINE_ZOOM);
        canvasRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => shape.openPopup(), 950);
    };

    const visible = useMemo(
        () =>
            lines
                .filter((line) => matches(line, filters, layers))
                .sort(
                    (a, b) =>
                        DISTRICT_IDS.indexOf(a.district) - DISTRICT_IDS.indexOf(b.district) ||
                        lineName(a).localeCompare(lineName(b), locale),
                ),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [lines, filters, layers, locale],
    );

    const changed = draft.district !== filters.district || draft.status !== filters.status;

    return (
        <div className={styles.layout}>
            <aside className={styles.panel} aria-label={t('filters')}>
                <form
                    className={styles.group}
                    onSubmit={(event) => {
                        event.preventDefault();
                        apply(draft);
                    }}
                >
                    <h2 className={styles.groupTitle}>{t('filters')}</h2>
                    <div className={styles.field}>
                        <label htmlFor={`${fieldId}-district`}>{t('district')}</label>
                        <select
                            id={`${fieldId}-district`}
                            value={draft.district}
                            onChange={(event) => setDraft((prev) => ({ ...prev, district: event.target.value as DistrictId | '' }))}
                        >
                            <option value="">{t('allDistricts')}</option>
                            {DISTRICT_IDS.map((id) => (
                                <option key={id} value={id}>{tDistrict(id)}</option>
                            ))}
                        </select>
                    </div>
                    <div className={styles.field}>
                        <label htmlFor={`${fieldId}-status`}>{t('status')}</label>
                        <select
                            id={`${fieldId}-status`}
                            value={draft.status}
                            onChange={(event) => setDraft((prev) => ({ ...prev, status: event.target.value as CleaningStatus | '' }))}
                        >
                            <option value="">{t('allStatuses')}</option>
                            {CLEANING_STATUSES.map((status) => (
                                <option key={status} value={status}>{t(`statuses.${status}`)}</option>
                            ))}
                        </select>
                    </div>
                    <p className={styles.note}>{t('applyHint')}</p>
                    <button type="submit" className={`${styles.button} ${styles.primary} ${changed ? styles.pending : ''}`}>
                        {t('apply')}
                    </button>
                    <button type="button" className={styles.button} onClick={reset}>
                        {t('reset')}
                    </button>
                </form>

                <fieldset className={styles.group}>
                    <legend className={styles.groupTitle}>{t('layers')}</legend>
                    {LAYER_KEYS.map((key) => (
                        <label key={key} className={styles.check}>
                            <input
                                type="checkbox"
                                checked={layers[key]}
                                onChange={(event) => setLayers((prev) => ({ ...prev, [key]: event.target.checked }))}
                            />
                            <span>{t(`layer.${key}`)}</span>
                        </label>
                    ))}
                </fieldset>
            </aside>

            <div className={styles.card}>
                <MapStage
                    canvasRef={canvasRef}
                    title={t('mapTitle')}
                    state={state}
                    hint={hint}
                    failedText={t('failed')}
                    className={styles.stage}
                />

                <div className={styles.legend}>
                    <h3 className={styles.legendTitle}>{t('legend')}</h3>
                    <ul className={styles.legendList}>
                        {DISTRICT_IDS.map((id) => (
                            <li key={id}>
                                <span className={styles.swatch} style={{ background: DISTRICT_COLORS[id] }} aria-hidden />
                                {tDistrict(id)}
                            </li>
                        ))}
                    </ul>
                    <ul className={styles.legendList}>
                        <li>
                            <span className={styles.lineSample} aria-hidden />
                            {t('street')}
                        </li>
                        <li>
                            <span className={`${styles.lineSample} ${styles.dashed}`} aria-hidden />
                            {t('route')}
                        </li>
                        <li>
                            <MapPin size={16} className={styles.baseSample} aria-hidden />
                            {t('base')}
                        </li>
                    </ul>
                </div>

                <section className={styles.list} aria-labelledby="sanitation-list">
                    <h3 id="sanitation-list" className={styles.legendTitle}>
                        {t('listTitle')} {lines.length > 0 && <span className={styles.count}>{visible.length}</span>}
                    </h3>
                    {!data ? (
                        <p className={styles.empty}>{t('unavailable')}</p>
                    ) : lines.length === 0 ? (
                        <p className={styles.empty}>{t('empty')}</p>
                    ) : visible.length === 0 ? (
                        <p className={styles.empty}>{t('emptyFiltered')}</p>
                    ) : (
                        <ul className={styles.rows}>
                            {visible.map((line) => (
                                <li key={line.id}>
                                    <button type="button" className={styles.row} onClick={() => showLine(line)}>
                                        <span
                                            className={`${styles.rowLine} ${line.kind === 'route' ? styles.dashed : ''}`}
                                            style={{ color: DISTRICT_COLORS[line.district] }}
                                            aria-hidden
                                        />
                                        <span className={styles.rowText}>
                                            <b>{lineName(line)}</b>
                                            <span>
                                                {t(line.kind === 'route' ? 'route' : 'street')} · {tDistrict(line.district)}
                                                {lineNote(line) ? ` · ${lineNote(line)}` : ''}
                                            </span>
                                        </span>
                                        <span className={`${styles.status} ${styles[`status_${line.status}`] ?? ''}`}>
                                            {t(`statuses.${line.status}`)}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    );
};
