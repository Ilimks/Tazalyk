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
