'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { LatLngBounds, LayerGroup, Polygon, Polyline } from 'leaflet';
import { MapPin, Phone, Search } from 'lucide-react';
import { BISHKEK_BOUNDARY, MapStage, addBasePins, useCityMap } from '@/shared/ui/CityMap';
import { ORGANIZATION } from '@/shared/config/site';
import {
    CLEANING_STATUSES,
    DISTRICT_COLORS,
    DISTRICT_IDS,
    STATUS_COLORS,
    getFreshCleaningMap,
    type CleaningLine,
    type CleaningMapData,
    type CleaningStatus,
    type DistrictId,
} from '@/entities/cleaning-map';
import { labelPoint } from './geometry';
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
const POPUP_DELAY_MS = 950;

const fitOptions = () => {
    const side = window.innerWidth > 600 ? 24 : 12;
    return { padding: [side, side] as [number, number], maxZoom: 15 };
};

const normalize = (value: string) => value.toLowerCase().replace(/ё/g, 'е');

const matches = (line: CleaningLine, filters: Filters, layers: Record<LayerKey, boolean>) =>
    (!filters.district || line.district === filters.district) &&
    (!filters.status || line.status === filters.status) &&
    (line.kind === 'route' ? layers.routes : layers.streets);

export const SanitationMap: React.FC<Props> = ({ data: initialData }) => {
    const t = useTranslations('SanitationMap');
    const tCity = useTranslations('CityMap');
    const tDistrict = useTranslations('Districts');
    const locale = useLocale();
    const canvasRef = useRef<HTMLDivElement>(null);
    const fieldId = useId();
    const districtShapes = useRef(new Map<DistrictId, Polygon>());
    const lineShapes = useRef(new Map<number, Polyline>());
    const layersRef = useRef<Partial<Record<LayerKey, LayerGroup>>>({});

    const [data, setData] = useState(initialData);
    const [draft, setDraft] = useState<Filters>(NO_FILTERS);
    const [filters, setFilters] = useState<Filters>(NO_FILTERS);
    const [layers, setLayers] = useState(ALL_LAYERS);
    const [query, setQuery] = useState('');

    useEffect(() => {
        let cancelled = false;
        getFreshCleaningMap().then((fresh) => {
            if (fresh && !cancelled) setData(fresh);
        });
        return () => {
            cancelled = true;
        };
    }, []);

    const districts = useMemo(() => data?.districts ?? [], [data]);
    const lines = useMemo(() => data?.items ?? [], [data]);

    const lineName = (line: CleaningLine) => (locale === 'ky' && line.name_ky) || line.name;
    const lineNote = (line: CleaningLine) => (locale === 'ky' && line.note_ky) || line.note;
    const lineSchedule = (line: CleaningLine) => (locale === 'ky' && line.schedule_ky) || line.schedule;
    const kindLabel = (line: CleaningLine) => t(line.kind === 'route' ? 'route' : 'street');
    const dateFormat = new Intl.DateTimeFormat(locale === 'ky' ? 'ky-KG' : 'ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Bishkek',
    });
    const formatDay = (value: string) => dateFormat.format(new Date(`${value}T12:00:00+06:00`));
    const formatUpdated = (value: string) =>
        new Intl.DateTimeFormat(locale === 'ky' ? 'ky-KG' : 'ru-RU', { timeZone: 'Asia/Bishkek' }).format(new Date(value));
    const period = (line: CleaningLine) => {
        if (line.starts_on && line.ends_on) return t('periodRange', { from: formatDay(line.starts_on), to: formatDay(line.ends_on) });
        if (line.starts_on) return t('periodFrom', { date: formatDay(line.starts_on) });
        if (line.ends_on) return t('periodTo', { date: formatDay(line.ends_on) });
        return '';
    };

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
        const add = (tag: string, text: string, className = '') => {
            if (!text) return null;
            const element = document.createElement(tag);
            element.textContent = text;
            if (className) element.className = className;
            box.append(element);
            return element;
        };
        add('b', lineName(line));
        add('span', `${kindLabel(line)} · ${tDistrict(line.district)}`, styles.popupMeta);
        const status = add('span', t(`statuses.${line.status}`), `${styles.status} ${styles[`status_${line.status}`] ?? ''}`);
        status?.style.setProperty('--status', STATUS_COLORS[line.status]);
        add('p', period(line));
        add('p', lineSchedule(line) ? t('schedule', { value: lineSchedule(line) }) : '');
        add('p', lineNote(line));
        add('small', t('updated', { date: formatUpdated(line.updated_at) }));
        const actions = document.createElement('div');
        actions.className = styles.popupActions;
        const call = document.createElement('a');
        call.href = `tel:${ORGANIZATION.callCenter}`;
        call.className = styles.popupCall;
        call.textContent = t('call', { phone: ORGANIZATION.callCenter });
        const report = document.createElement('a');
        report.href = `/${locale}/complaints`;
        report.className = styles.popupReport;
        report.textContent = t('report');
        actions.append(call, report);
        box.append(actions);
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
                opacity: 0.8,
                fillColor: color,
                fillOpacity: 0.1,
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
                L.polyline(line.points, { color: '#fff', weight: 9, opacity: 0.95, interactive: false, lineCap: 'round', lineJoin: 'round' }).addTo(lineLayer);
                const shape = L.polyline(line.points, {
                    color: STATUS_COLORS[line.status],
                    weight: 5,
                    opacity: 1,
                    lineCap: 'round',
                    lineJoin: 'round',
                    dashArray: line.kind === 'route' ? '10 9' : undefined,
                    className: styles.line,
                }).addTo(lineLayer);
                shape.bindPopup(() => popupFor(line), { className: styles.popupWrap, maxWidth: 320 });
                shape.bindTooltip(`${lineName(line)} — ${t(`statuses.${line.status}`)}`, { sticky: true, className: styles.lineTip });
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
            shape.setStyle({ fillOpacity: chosen ? (filters.district ? 0.18 : 0.1) : 0.03, opacity: chosen ? 0.8 : 0.3 });
        });
    }, [map, layers.districts, filters.district, districts]);

    useEffect(() => {
        const bases = layersRef.current.bases;
        if (!map || !bases) return;
        if (layers.bases) bases.addTo(map);
        else bases.remove();
    }, [map, layers.bases]);

    const apply = (next: Filters, fly = true) => {
        setFilters(next);
        if (!fly) return;
        const shape = next.district ? districtShapes.current.get(next.district) : null;
        flyTo(shape ? (shape.getBounds() as LatLngBounds) : null);
    };

    const reset = () => {
        setDraft(NO_FILTERS);
        setQuery('');
        apply(NO_FILTERS);
    };

    const pickStatus = (status: CleaningStatus) => {
        const next = { ...filters, status: filters.status === status ? '' : status } as Filters;
        setDraft(next);
        apply(next, false);
    };

    const showLine = (line: CleaningLine) => {
        const L = leaflet.current;
        const shape = lineShapes.current.get(line.id);
        if (!L || !shape) return;
        flyTo(L.latLngBounds(line.points), LINE_ZOOM);
        canvasRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => shape.openPopup(), POPUP_DELAY_MS);
    };

    const statusCounts = useMemo(() => {
        const counts = Object.fromEntries(CLEANING_STATUSES.map((status) => [status, 0])) as Record<CleaningStatus, number>;
        lines.filter((line) => !filters.district || line.district === filters.district).forEach((line) => {
            counts[line.status] += 1;
        });
        return counts;
    }, [lines, filters.district]);

    const groups = useMemo(() => {
        const words = normalize(query).split(/\s+/).filter(Boolean);
        const found = lines
            .filter((line) => matches(line, filters, layers))
            .filter((line) => {
                const text = normalize(`${line.name} ${line.name_ky} ${line.note} ${line.schedule}`);
                return words.every((word) => text.includes(word));
            })
            .sort((a, b) => lineName(a).localeCompare(lineName(b), locale));
        return DISTRICT_IDS.map((id) => ({ id, lines: found.filter((line) => line.district === id) })).filter((group) => group.lines.length);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lines, filters, layers, query, locale]);

    const shown = groups.reduce((sum, group) => sum + group.lines.length, 0);
    const changed = draft.district !== filters.district || draft.status !== filters.status;

    return (
        <div className={styles.layout}>
            <div className={styles.card}>
                <p className={styles.callBar}>
                    <Phone size={18} aria-hidden />
                    <span>{t('callNote')}</span>
                    <a href={`tel:${ORGANIZATION.callCenter}`}>{ORGANIZATION.callCenter}</a>
                </p>

                <MapStage
                    canvasRef={canvasRef}
                    title={t('mapTitle')}
                    state={state}
                    hint={hint}
                    failedText={t('failed')}
                    className={styles.stage}
                />

                <div className={styles.legend}>
                    <div className={styles.legendGroup}>
                        <h3 className={styles.legendTitle}>{t('statusLegend')}</h3>
                        <ul className={styles.legendList}>
                            {CLEANING_STATUSES.map((status) => (
                                <li key={status}>
                                    <span className={styles.lineSample} style={{ color: STATUS_COLORS[status] }} aria-hidden />
                                    {t(`statuses.${status}`)}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className={styles.legendGroup}>
                        <h3 className={styles.legendTitle}>{t('lineLegend')}</h3>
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
                    <div className={styles.legendGroup}>
                        <h3 className={styles.legendTitle}>{t('districtLegend')}</h3>
                        <ul className={styles.legendList}>
                            {DISTRICT_IDS.map((id) => (
                                <li key={id}>
                                    <span className={styles.swatch} style={{ background: DISTRICT_COLORS[id] }} aria-hidden />
                                    {tDistrict(id)}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <fieldset className={styles.layers}>
                        <legend className={styles.legendTitle}>{t('layers')}</legend>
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
                </div>
            </div>

            <aside className={styles.sidebar} aria-label={t('filters')}>
                <form
                    className={styles.group}
                    onSubmit={(event) => {
                        event.preventDefault();
                        apply(draft);
                    }}
                >
                    <h2 className={styles.groupTitle}>{t('filters')}</h2>
                    <div className={styles.fieldRow}>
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
                    </div>
                    <p className={styles.note}>{t('applyHint')}</p>
                    <div className={styles.buttons}>
                        <button type="submit" className={`${styles.button} ${styles.primary} ${changed ? styles.pending : ''}`}>
                            {t('apply')}
                        </button>
                        <button type="button" className={styles.button} onClick={reset}>
                            {t('reset')}
                        </button>
                    </div>
                </form>

                {lines.length > 0 && (
                    <div className={styles.chips} role="group" aria-label={t('statusLegend')}>
                        {CLEANING_STATUSES.map((status) => {
                            const active = filters.status === status;
                            return (
                                <button
                                    key={status}
                                    type="button"
                                    className={`${styles.chip} ${active ? styles.chipActive : ''}`}
                                    aria-pressed={active}
                                    onClick={() => pickStatus(status)}
                                >
                                    <span className={styles.dot} style={{ background: STATUS_COLORS[status] }} aria-hidden />
                                    {t(`statuses.${status}`)}
                                    <b>{statusCounts[status]}</b>
                                </button>
                            );
                        })}
                    </div>
                )}

                <section className={styles.list} aria-labelledby={`${fieldId}-list`}>
                    <h2 id={`${fieldId}-list`} className={styles.groupTitle}>
                        {t('listTitle')} {lines.length > 0 && <span className={styles.count}>{shown}</span>}
                    </h2>
                    {lines.length > 0 && (
                        <label className={styles.search}>
                            <Search size={16} aria-hidden />
                            <span className={styles.srOnly}>{t('search')}</span>
                            <input
                                type="search"
                                value={query}
                                placeholder={t('searchPlaceholder')}
                                onChange={(event) => setQuery(event.target.value)}
                            />
                        </label>
                    )}
                    {!data ? (
                        <p className={styles.empty}>{t('unavailable')}</p>
                    ) : lines.length === 0 ? (
                        <p className={styles.empty}>{t('empty')}</p>
                    ) : shown === 0 ? (
                        <p className={styles.empty}>
                            {query ? t('notFound') : t('emptyFiltered')}{' '}
                            <button type="button" className={styles.linkButton} onClick={reset}>
                                {t('showAll')}
                            </button>
                        </p>
                    ) : (
                        <div className={styles.groups}>
                            {groups.map((group) => (
                                <div key={group.id}>
                                    <h3 className={styles.groupName}>
                                        <span className={styles.swatch} style={{ background: DISTRICT_COLORS[group.id] }} aria-hidden />
                                        {tDistrict(group.id)}
                                        <span className={styles.groupCount}>{group.lines.length}</span>
                                    </h3>
                                    <ul className={styles.rows}>
                                        {group.lines.map((line) => (
                                            <li key={line.id}>
                                                <button type="button" className={styles.row} onClick={() => showLine(line)}>
                                                    <span
                                                        className={`${styles.rowLine} ${line.kind === 'route' ? styles.dashed : ''}`}
                                                        style={{ color: STATUS_COLORS[line.status] }}
                                                        aria-hidden
                                                    />
                                                    <span className={styles.rowText}>
                                                        <b>{lineName(line)}</b>
                                                        <span>
                                                            {[kindLabel(line), period(line), lineSchedule(line)].filter(Boolean).join(' · ')}
                                                        </span>
                                                    </span>
                                                    <span
                                                        className={`${styles.status} ${styles[`status_${line.status}`] ?? ''}`}
                                                    >
                                                        {t(`statuses.${line.status}`)}
                                                    </span>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </aside>
        </div>
    );
};
