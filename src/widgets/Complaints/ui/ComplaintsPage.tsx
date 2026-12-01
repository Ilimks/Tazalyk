'use client';
import { PageHeader } from '@/shared/ui/PageHeader';
import { useTranslations } from 'next-intl';
import { COMPLAINTS_FORM_OPEN } from '@/shared/config/site';
import { ComplaintForm } from './components/ComplaintForm';
import { ComplaintsLayout } from './components/ComplaintsLayout';
import { ComplaintsPaused } from './components/ComplaintsPaused';

export const ComplaintsPage: React.FC = () => {
    const t = useTranslations("Complaints");

    return (
        <>
            <PageHeader
                title={t('title')}
                description={COMPLAINTS_FORM_OPEN ? t('description') : t('paused.description')}
                image="/assets/images/covers/complaints.webp"
                imagePosition="50% 50%"
            />

            {COMPLAINTS_FORM_OPEN ? (
                <ComplaintForm />
            ) : (
                <ComplaintsLayout>
                    <ComplaintsPaused />
                </ComplaintsLayout>
            )}
        </>
    );
};
