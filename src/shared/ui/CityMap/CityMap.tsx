'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Route } from 'lucide-react';
import { BASES, type BaseId } from './bases';
import { BASE_ZOOM, addBasePins, routeUrl } from './basePins';
import { MapStage } from './MapStage';
import { prefersCalm, useCityMap } from './useCityMap';
import styles from './CityMap.module.scss';

interface Props {
    title: string;
}

const PANEL_WIDTH = 348 + 130;

const fitOptions = () => {
    const side = 72;
    const left = window.innerWidth > 1024 ? PANEL_WIDTH : side;
    return { paddingTopLeft: [left, side] as [number, number], paddingBottomRight: [side, side] as [number, number], maxZoom: BASE_ZOOM };
};

export const CityMap: React.FC<Props> = ({ title }) => {
    const t = useTranslations('CityMap');
    const canvasRef = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState<BaseId | null>(null);
    const focusRef = useRef<(id: BaseId) => void>(() => undefined);

    const { map, state, hint } = useCityMap(canvasRef, {
        home: (L) => L.latLngBounds(BASES.map((base) => [base.lat, base.lon] as [number, number])),
        fit: fitOptions,
        setup: (L, created) => {
            if (!canvasRef.current) return;
            addBasePins(
                L,
                created,
                canvasRef.current,
                { name: (id) => t(`bases.${id}.name`), address: (id) => t(`bases.${id}.address`) },
                (id) => focusRef.current(id),
            );
        },
    });

    useEffect(() => {
        focusRef.current = (id: BaseId) => {
            const base = BASES.find((item) => item.id === id);
            if (!base || !map) return;
            setActive(id);
            if (prefersCalm()) map.setView([base.lat, base.lon], BASE_ZOOM, { animate: false });
            else map.flyTo([base.lat, base.lon], BASE_ZOOM, { duration: 0.9 });
        };
    }, [map]);

    return (
        <div className={`${styles.map} ${styles.basesOnly}`}>
            <MapStage canvasRef={canvasRef} title={title} state={state} hint={hint} failedText={t('failed')} />

            <div className={styles.panel}>
                <ul className={styles.bases}>
                    {BASES.map((base) => (
                        <li key={base.id} className={`${styles.base} ${active === base.id ? styles.on : ''}`}>
                            <button
                                type="button"
                                className={styles.show}
                                onClick={() => focusRef.current(base.id)}
                                aria-pressed={active === base.id}
                            >
                                <span className={styles.number} aria-hidden>{base.id}</span>
                                <span className={styles.text}>
                                    <b>{t(`bases.${base.id}.name`)}</b>
                                    <span>{t(`bases.${base.id}.address`)}</span>
                                </span>
                            </button>
                            <a
                                className={styles.route}
                                href={routeUrl(base.lat, base.lon)}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${t('route')}: ${t(`bases.${base.id}.name`)}`}
                            >
                                <Route size={18} aria-hidden />
                                {t('route')}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};
