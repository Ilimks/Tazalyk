export const formatAmount = (amount: number): string => {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'KGS',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount).replace('KGS', 'сом');
};

export const truncateText = (text: string, max: number): string => {
    const plain = text.replace(/\s+/g, ' ').trim();
    return plain.length > max ? `${plain.slice(0, max - 1).trimEnd()}…` : plain;
};

export const formatFileSize = (bytes: number, units: { kb: string; mb: string }): string => {
    if (!bytes) return '';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} ${units.kb}`;
    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} ${units.mb}`;
};
