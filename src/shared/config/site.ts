export const OG_IMAGE = '/assets/og-image.jpg';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mptazalyk.kg').replace(/\/$/, '');

export const ORGANIZATION = {
    names: [
        'МП «Тазалык»',
        '«Тазалык» МИ',
        'Тазалык',
        'Тазалык Бишкек',
        'Муниципальное предприятие «Тазалык»',
        '«Тазалык» муниципалдык ишканасы',
    ],
    foundingDate: '2008',
    callCenter: '1400',
    phone: '+996312345102',
    email: 'tazalyk@bishkek.gov.kg',
    city: { ru: 'Бишкек', ky: 'Бишкек' },
    street: { ru: 'ул. Ростовская, 19б', ky: 'Ростов көч., 19б' },
    social: [
        'https://www.facebook.com/share/18aptKGFMg/',
        'https://www.instagram.com/mp_tazalyk_bishkek',
    ],
} as const;

export const COMPLAINTS_FORM_OPEN = false;

export const TARIFF_FORMS_VISIBLE = false;

export const COMPANY_FACTS = {
    years: 18,
    vehicles: 400,
    employees: 2000,
} as const;
