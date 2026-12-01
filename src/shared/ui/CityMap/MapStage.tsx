'use client';

import type { RefObject } from 'react';
import { useTranslations } from 'next-intl';
import { Loading } from '@/shared/ui/Loading';
import type { MapHint, MapState } from './useCityMap';
import styles from './CityMap.module.scss';

interface Props {
    canvasRef: RefObject<HTMLDivElement>;
    title: string;
    state: MapState;
    hint: MapHint;
    failedText: string;
    className?: string;
}

export const MapStage: React.FC<Props> = ({ canvasRef, title, state, hint, failedText, className = '' }) => {
    const t = useTranslations('CityMap');

    return (
        <div className={`${styles.stage} ${className}`}>
            <div ref={canvasRef} className={styles.canvas} role="region" aria-label={title} tabIndex={0} />
            {state !== 'ready' && (
                <div className={styles.state} aria-live="polite">
                    {state === 'loading' ? <Loading /> : <p>{failedText}</p>}
                </div>
            )}
            <p className={`${styles.hint} ${hint ? styles.hintOn : ''}`} aria-hidden>
                {hint === 'touch' ? t('hintTouch') : t('hintWheel')}
            </p>
        </div>
    );
};
