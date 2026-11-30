const BUSINESS_TIME_ZONE = 'Asia/Bishkek';
const DAY_MS = 24 * 60 * 60 * 1000;

const dateTimeFormat = new Intl.DateTimeFormat('ru-RU', {
    timeZone: BUSINESS_TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
});

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
    timeZone: BUSINESS_TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
});

export const formatNoticeDateTime = (iso: string) => dateTimeFormat.format(new Date(iso));

export const formatNoticeDate = (iso: string) => dateFormat.format(new Date(iso));

export const daysLeft = (deadline: string, now = Date.now()) =>
    Math.floor((new Date(deadline).getTime() - now) / DAY_MS);

export const formatFileSize = (bytes: number, units: { kb: string; mb: string }) => {
    if (!bytes) return '';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} ${units.kb}`;
    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} ${units.mb}`;
};
