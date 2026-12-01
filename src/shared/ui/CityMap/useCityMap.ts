'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { useTranslations } from 'next-intl';
import type { FitBoundsOptions, LatLngBounds, Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BISHKEK_BOUNDARY } from './boundary';
import styles from './CityMap.module.scss';

type Leaflet = typeof import('leaflet');

export type MapState = 'loading' | 'ready' | 'failed';
export type MapHint = 'touch' | 'wheel' | null;

interface CityMapOptions {
    home: (L: Leaflet, cityBounds: LatLngBounds) => LatLngBounds;
    fit: () => FitBoundsOptions;
    setup?: (L: Leaflet, map: LeafletMap) => void;
    cityFill?: boolean;
}

const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const AROUND: [number, number][] = [[40, 70], [46, 70], [46, 79], [40, 79]];
const HINT_MS = 1400;

export const prefersCalm = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const useCityMap = (canvasRef: RefObject<HTMLDivElement>, options: CityMapOptions) => {
    const t = useTranslations('CityMap');
    const mapRef = useRef<LeafletMap | null>(null);
    const leafletRef = useRef<Leaflet | null>(null);
    const homeRef = useRef<LatLngBounds | null>(null);
    const optionsRef = useRef(options);
    optionsRef.current = options;

    const [state, setState] = useState<MapState>('loading');
    const [hint, setHint] = useState<MapHint>(null);
    const [map, setMap] = useState<LeafletMap | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        let cancelled = false;
        let hintTimer: ReturnType<typeof setTimeout> | undefined;
        const cleanups: (() => void)[] = [];

        const showHint = (kind: 'touch' | 'wheel') => {
            setHint(kind);
            clearTimeout(hintTimer);
            hintTimer = setTimeout(() => setHint(null), HINT_MS);
        };

        const start = async () => {
            const L = await import('leaflet');
            if (cancelled) return;
            leafletRef.current = L;

            const coarse = window.matchMedia('(pointer: coarse)').matches;
            const calm = prefersCalm();

            const borderClass = optionsRef.current.cityFill === false ? styles.borderLine : styles.border;
            const border = L.polygon(BISHKEK_BOUNDARY, { className: borderClass, interactive: false });
            const cityBounds = border.getBounds();

            const created = L.map(canvas, {
                zoomControl: false,
                scrollWheelZoom: false,
                dragging: !coarse,
                minZoom: 10,
                maxZoom: 18,
                zoomSnap: 0.25,
                maxBounds: cityBounds.pad(0.6),
                maxBoundsViscosity: 0.8,
                zoomAnimation: !calm,
                fadeAnimation: !calm,
                markerZoomAnimation: !calm,
            });
            mapRef.current = created;

            const home = optionsRef.current.home(L, cityBounds);
            homeRef.current = home;
            created.fitBounds(home, { ...optionsRef.current.fit(), animate: false });

            created.attributionControl.setPrefix(false);
            const tiles = L.tileLayer(TILES, {
                maxZoom: 19,
                attribution: `© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">${t('attribution')}</a>`,
            }).addTo(created);

            let anyTile = false;
            tiles.once('tileload', () => {
                anyTile = true;
                setState('ready');
            });
            tiles.on('tileerror', () => {
                if (!anyTile) setState('failed');
            });

            L.polygon([AROUND, ...BISHKEK_BOUNDARY], { className: styles.outside, stroke: false, interactive: false }).addTo(created);
            border.addTo(created);

            L.control.zoom({ position: 'bottomright', zoomInTitle: t('zoomIn'), zoomOutTitle: t('zoomOut') }).addTo(created);

            optionsRef.current.setup?.(L, created);

            const enableWheel = () => created.scrollWheelZoom.enable();
            const disableWheel = () => created.scrollWheelZoom.disable();
            created.on('click focus', enableWheel);
            canvas.addEventListener('mouseleave', disableWheel);
            canvas.addEventListener('blur', disableWheel);
            const onWheel = () => {
                if (!created.scrollWheelZoom.enabled()) showHint('wheel');
            };
            canvas.addEventListener('wheel', onWheel, { passive: true });
            const onTouchMove = (event: TouchEvent) => {
                if (coarse && event.touches.length === 1) showHint('touch');
            };
            canvas.addEventListener('touchmove', onTouchMove, { passive: true });

            const resize = new ResizeObserver(() => created.invalidateSize({ animate: false }));
            resize.observe(canvas);

            cleanups.push(() => {
                canvas.removeEventListener('mouseleave', disableWheel);
                canvas.removeEventListener('blur', disableWheel);
                canvas.removeEventListener('wheel', onWheel);
                canvas.removeEventListener('touchmove', onTouchMove);
                resize.disconnect();
                created.remove();
            });
            setMap(created);
        };

        start().catch(() => {
            if (!cancelled) setState('failed');
        });

        return () => {
            cancelled = true;
            clearTimeout(hintTimer);
            cleanups.forEach((run) => run());
            mapRef.current = null;
            setMap(null);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const flyTo = (bounds: LatLngBounds | null, maxZoom?: number) => {
        const current = mapRef.current;
        const target = bounds ?? homeRef.current;
        if (!current || !target) return;
        const fit = { ...optionsRef.current.fit(), ...(maxZoom ? { maxZoom } : {}) };
        if (prefersCalm()) current.fitBounds(target, { ...fit, animate: false });
        else current.flyToBounds(target, { ...fit, duration: 0.9 });
    };

    return { map, leaflet: leafletRef, state, hint, flyTo };
};
