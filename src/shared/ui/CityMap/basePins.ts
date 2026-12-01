import type { LayerGroup, Map as LeafletMap } from 'leaflet';
import { BASES, type BaseId } from './bases';
import styles from './CityMap.module.scss';

type Leaflet = typeof import('leaflet');

interface BaseText {
    name: (id: BaseId) => string;
    address: (id: BaseId) => string;
}

const PIN_GAP = 40;

export const BASE_ZOOM = 16;

export const routeUrl = (lat: number, lon: number) =>
    `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=%3B${lat}%2C${lon}`;

export const addBasePins = (
    L: Leaflet,
    map: LeafletMap,
    canvas: HTMLElement,
    text: BaseText,
    onFocus?: (id: BaseId) => void,
    labels = true,
): LayerGroup => {
    const group = L.layerGroup().addTo(map);

    for (const base of BASES) {
        const pin = document.createElement('span');
        const number = document.createElement('span');
        number.textContent = String(base.id);
        pin.append(number);
        const marker = L.marker([base.lat, base.lon], {
            icon: L.divIcon({
                className: `${styles.pin} ${base.id === 1 ? styles.pinLeft : styles.pinRight}`,
                html: pin,
                iconSize: [34, 44],
                iconAnchor: [17, 43],
            }),
            title: `${text.name(base.id)}, ${text.address(base.id)}`,
            alt: text.name(base.id),
            keyboard: true,
            riseOnHover: true,
        });
        marker.bindTooltip(labels ? text.address(base.id) : `${text.name(base.id)}, ${text.address(base.id)}`, {
            permanent: labels,
            direction: base.id === 1 ? 'left' : 'right',
            offset: base.id === 1 ? [-18, -22] : [18, -22],
            className: `${styles.label} ${base.id === 1 ? styles.labelLeft : styles.labelRight}`,
        });
        if (onFocus) marker.on('click', () => onFocus(base.id));
        marker.addTo(group);
    }

    const [first, second] = BASES;
    const spread = () => {
        const gap = map.project([first.lat, first.lon]).distanceTo(map.project([second.lat, second.lon]));
        canvas.dataset.spread = gap < PIN_GAP ? 'on' : 'off';
    };
    map.on('zoomend', spread);
    spread();

    return group;
};
