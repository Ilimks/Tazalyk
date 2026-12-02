import type { useTranslations } from 'next-intl';

export const TARIFF_TOTALS = {
    population: 42.23,
    pensioners: 23.18,
    legal: 411.54,
} as const;

export const formatTariffTotals = (locale: string) => {
    const format = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return {
        population: format.format(TARIFF_TOTALS.population),
        pensioners: format.format(TARIFF_TOTALS.pensioners),
        legal: format.format(TARIFF_TOTALS.legal),
    };
};

export const getTariffs = (t: (key: string) => string) => [
    {
        id: 1,
        icon: 'user',
        title: t('TariffsIndividualCardPopulation'),
        caption: t('TariffsIndividualCaption'),
        rows: [
            { label: t('TariffsTableCardBase'), amount: 41.00 },
            { label: `${t('TariffsNsp')} 3%`, amount: 1.23 },
        ],
        totalLabel: t('TariffsIndividualCardTotal'),
        total: TARIFF_TOTALS.population,
        note: t('TariffsIndividualCardPeople'),
    },
    {
        id: 2,
        icon: 'star',
        title: t('TariffsIndividualCardPensioners'),
        caption: t('TariffsIndividualCaption'),
        rows: [
            { label: t('TariffsTableCardBase'), amount: 22.50 },
            { label: `${t('TariffsNsp')} 3%`, amount: 0.68 },
        ],
        totalLabel: t('TariffsIndividualCardTotal'),
        total: TARIFF_TOTALS.pensioners,
        note: t('TariffsIndividualCardPreferential'),
    },
    {
        id: 3,
        icon: 'building',
        title: t('TariffsIndLegalCardTitle'),
        caption: t('TariffsLegalCaption'),
        rows: [
            { label: t('TariffsTableCardBase'), amount: 361.00 },
            { label: `${t('TariffsVat')} 12%`, amount: 43.32 },
            { label: `${t('TariffsNsp')} 2%`, amount: 7.22 },
        ],
        totalLabel: t('TariffsIndLegalCardTotal'),
        total: TARIFF_TOTALS.legal,
        note: t('TariffsIndLegalCardWaste'),
    },
];

export const getAdditionalInfo = (t: (key: string) => string) => ({
    title: t('TariffsNoteTitle'),
    items: [
        t('TariffsNoteCardText1'),
        t('TariffsNoteCardText2'),
        t('TariffsNoteCardText3'),
        t('TariffsNoteCardText4'),
        t('TariffsNoteCardText5'),
    ]
});

type Translate = ReturnType<typeof useTranslations>;

export interface TariffsCard {
    id: string;
    title: string;
    text?: string;
    items?: string[];
    ordered?: boolean;
    wide?: boolean;
}

export interface TariffsBlockData {
    id: string;
    title: string;
    cards: TariffsCard[];
}

const card = (t: Translate, path: string, id: string, options: Partial<TariffsCard> = {}): TariffsCard => {
    const raw = t.raw(`${path}.${id}`) as Pick<TariffsCard, 'title' | 'text' | 'items'>;
    return { id, title: raw.title, text: raw.text, items: raw.items, ...options };
};

export const getContractBlock = (t: Translate): TariffsBlockData => ({
    id: 'contract',
    title: t('contract.title'),
    cards: [
        card(t, 'contract.cards', 'required', { wide: true }),
        card(t, 'contract.cards', 'steps', { ordered: true }),
        card(t, 'contract.cards', 'special'),
        card(t, 'contract.cards', 'legal'),
        card(t, 'contract.cards', 'individual'),
        card(t, 'contract.cards', 'norms'),
        card(t, 'contract.cards', 'actual'),
    ],
});

export const getChangesBlock = (t: Translate): TariffsBlockData => ({
    id: 'changes',
    title: t('changes.title'),
    cards: [
        card(t, 'changes.cards', 'organizations'),
        card(t, 'changes.cards', 'residents'),
        card(t, 'changes.cards', 'refusal', { wide: true }),
    ],
});

export const getPopulationDocumentsBlock = (t: Translate): TariffsBlockData => ({
    id: 'documents',
    title: t('TariffsDocsTitle'),
    cards: [
        {
            id: 'reissue',
            title: t('TariffsDocsReissueTitle'),
            ordered: true,
            items: [
                t('TariffsDocsReissue1'),
                t('TariffsDocsReissue2'),
                t('TariffsDocsReissue3'),
                t('TariffsDocsReissue4'),
                t('TariffsDocsReissue5'),
            ],
        },
        {
            id: 'benefits',
            title: t('TariffsDocsBenefitsTitle'),
            ordered: true,
            items: [t('TariffsDocsBenefits1'), t('TariffsDocsBenefits2')],
        },
    ],
});

export const TARIFF_FORMS = [
    { id: 'norms', url: '/assets/documents/tariffs/zayavlenie-dogovor-po-normam.docx', fileName: 'Заявление о заключении договора на вывоз ТБО.docx' },
    { id: 'actual', url: '/assets/documents/tariffs/zayavlenie-dogovor-po-faktu.docx', fileName: 'Заявление о заключении договора по фактическому вывозу.docx' },
    { id: 'suspension', url: '/assets/documents/tariffs/zayavlenie-priostanovlenie.docx', fileName: 'Заявление о приостановлении договора.docx' },
    { id: 'termination', url: '/assets/documents/tariffs/zayavlenie-rastorzhenie.docx', fileName: 'Заявление о расторжении договора.docx' },
    { id: 'resumption', url: '/assets/documents/tariffs/zayavlenie-vozobnovlenie.docx', fileName: 'Заявление о возобновлении начислений.docx' },
] as const;
