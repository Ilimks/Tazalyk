'use client';
import React, { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import ReCAPTCHA from 'react-google-recaptcha';
import { Check } from 'lucide-react';
import {
    FormInput,
    FormTextarea,
    FormSelect,
    FormCheckbox,
    FormFileUpload,
} from '@/shared/ui/Forms';
import styles from './ComplaintForm.module.scss';
import { ButtonComplaint } from '@/shared/ui/Buttons/ButtonComplaint';
import { ComplaintsLayout } from '../ComplaintsLayout';

interface Attachment {
    name: string;
    data: string;
    size: number;
    type: string;
}

const MAX_ATTACHMENTS = 5;

const APPEAL_TYPES = ['complaint', 'suggestion', 'gratitude', 'question', 'other'] as const;
const COMPLAINT_TYPES = ['waste_issue', 'billing_error', 'service_quality', 'employee_complaint', 'other'] as const;
const DISTRICTS = ['leninsky', 'oktyabrsky', 'pervomaisky', 'sverdlovsky'] as const;

const EMPTY_FORM = {
    full_name: '',
    email: '',
    phone: '',
    appeal_type: '',
    complaint_type: 'waste_issue',
    district: '',
    subject: '',
    description: '',
    incident_date: '',
    incident_location: '',
    attachments: [] as Attachment[],
    consent: false,
};

export const ComplaintForm: React.FC = () => {
    const t = useTranslations("Complaints");
    const tDistrict = useTranslations('Districts');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [appealNumber, setAppealNumber] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [captchaToken, setCaptchaToken] = useState<string | null>(null);
    const captchaRef = useRef<ReCAPTCHA>(null);

    const [formData, setFormData] = useState(EMPTY_FORM);

    const appealTypes = APPEAL_TYPES.map((value) => ({ value, label: t(`appealTypes.${value}`) }));
    const complaintTypes = COMPLAINT_TYPES.map((value) => ({ value, label: t(`complaintTypes.${value}`) }));
    const districts = DISTRICTS.map((value) => ({ value, label: tDistrict(value) }));

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const freeSlots = MAX_ATTACHMENTS - formData.attachments.length;
        const selected = Array.from(e.target.files || []);
        const files = selected.slice(0, Math.max(freeSlots, 0));
        const newAttachments: Attachment[] = [];
        const tooMany = selected.length > files.length;

        for (const file of files) {
            if (file.size > 5 * 1024 * 1024) {
                setError(t('form.fileTooBig'));
                continue;
            }
            
            const reader = new FileReader();
            const data = await new Promise<string>((resolve) => {
                reader.onload = () => resolve(reader.result as string);
                reader.readAsDataURL(file);
            });
            
            newAttachments.push({
                name: file.name,
                data: data,
                size: file.size,
                type: file.type,
            });
        }
        
        setFormData(prev => ({
            ...prev,
            attachments: [...prev.attachments, ...newAttachments]
        }));
        setError(tooMany ? t('form.tooManyFiles', { max: MAX_ATTACHMENTS }) : null);
        e.target.value = '';
    };

    const removeAttachment = (index: number) => {
        setFormData(prev => ({
            ...prev,
            attachments: prev.attachments.filter((_, i) => i !== index)
        }));
    };

    const onCaptchaChange = (token: string | null) => {
        setCaptchaToken(token);
        if (token) {
            setError(null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);
        
        if (!formData.appeal_type) {
            setError(t('form.appealTypeRequired'));
            setIsSubmitting(false);
            return;
        }

        if (!formData.consent) {
            setError(t('form.consentRequired'));
            setIsSubmitting(false);
            return;
        }
        
        if (!captchaToken) {
            setError(t('form.captchaRequired'));
            setIsSubmitting(false);
            return;
        }

        try {
            const response = await fetch('/api/send-complaint', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: formData.full_name,
                    email: formData.email,
                    phone: formData.phone,
                    appeal_type: formData.appeal_type,
                    complaint_type: formData.complaint_type,
                    district: formData.district,
                    subject: formData.subject,
                    description: formData.description,
                    incident_date: formData.incident_date,
                    incident_location: formData.incident_location,
                    attachments: formData.attachments,
                    captchaToken,
                }),
            });
            
            const result = await response.json();
            
            if (result.success) {
                setIsSuccess(true);
                setAppealNumber(typeof result.number === 'number' ? result.number : null);
                setFormData(EMPTY_FORM);
                captchaRef.current?.reset();
                setCaptchaToken(null);
            } else {
                const messages: Record<string, string> = {
                    captcha_invalid: t('form.captchaInvalid'),
                    rate_limited: t('form.rateLimited'),
                    too_large: t('form.tooLarge'),
                };
                setError(messages[result.code] ?? t('form.error'));
                captchaRef.current?.reset();
                setCaptchaToken(null);
            }
        } catch (err) {
            console.error('Error:', err);
            setError(t('form.error'));
            captchaRef.current?.reset();
            setCaptchaToken(null);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className={styles.successContainer}>
                <div className={styles.successIcon}>
                    <Check size={36} strokeWidth={3} aria-hidden />
                </div>
                <h3>{appealNumber ? t('form.successNumber', { number: appealNumber }) : t('form.success')}</h3>
                <p>{t('form.successMessage')}</p>
                {appealNumber && <p>{t('form.successNumberHint')}</p>}
                <button 
                    className={styles.newComplaintBtn} 
                    onClick={() => {
                        setIsSuccess(false);
                        captchaRef.current?.reset();
                        setCaptchaToken(null);
                    }}
                >
                    {t('form.newComplaint')}
                </button>
            </div>
        );
    }

    return (
        <ComplaintsLayout>
            <form className={styles.form} onSubmit={handleSubmit}>
                
                <div className={styles.section}>
                    <h3>{t('form.applicantInfo')}</h3>
                    
                    <div className={styles.row}>
                        <FormInput
                            label={t('form.fullName')}
                            name="full_name"
                            value={formData.full_name}
                            onChange={handleChange}
                            required
                            placeholder={t('form.fullNamePlaceholder')}
                        />
                    </div>
    
                    <div className={styles.row}>
                        <FormInput
                            label={t('form.email')}
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            placeholder={t('form.emailPlaceholder')}
                        />
                        
                        <FormInput
                            label={t('form.phone')}
                            name="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            placeholder={t('form.phonePlaceholder')}
                        />
                    </div>
                </div>
    
                <div className={styles.section}>
                    <h3>{t('form.complaintContent')}</h3>
                    
                    <div className={styles.row}>
                        <FormSelect
                            label={t('form.appealType')}
                            name="appeal_type"
                            value={formData.appeal_type}
                            onChange={handleChange}
                            options={appealTypes}
                            placeholder={t('form.appealTypePlaceholder')}
                            required
                        />

                        <FormSelect
                            label={t('form.complaintType')}
                            name="complaint_type"
                            value={formData.complaint_type}
                            onChange={handleChange}
                            options={complaintTypes}
                            required
                        />
                    </div>
    
                    <FormInput
                        label={t('form.subject')}
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        placeholder={t('form.subjectPlaceholder')}
                    />
    
                    <FormTextarea
                        label={t('form.description')}
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        rows={6}
                        placeholder={t('form.descriptionPlaceholder')}
                    />
    
                    <div className={styles.row}>
                        <FormSelect
                            label={t('form.district')}
                            name="district"
                            value={formData.district}
                            onChange={handleChange}
                            options={districts}
                            placeholder={t('form.districtPlaceholder')}
                        />

                        <FormInput
                            label={t('form.incidentDate')}
                            name="incident_date"
                            type="date"
                            value={formData.incident_date}
                            onChange={handleChange}
                        />
                    </div>

                    <FormInput
                        label={t('form.incidentLocation')}
                        name="incident_location"
                        value={formData.incident_location}
                        onChange={handleChange}
                        placeholder={t('form.incidentLocationPlaceholder')}
                    />
                </div>
    
                <div className={styles.section}>
                    <h3>{t('form.documents')}</h3>
                    
                    <FormFileUpload
                        label={t('form.attachFiles')}
                        onChange={handleFileChange}
                        onRemove={removeAttachment}
                        attachments={formData.attachments}
                        hint={t('form.fileHint')}
                    />
                </div>
    
                <div className={styles.section}>
                    <FormCheckbox
                        label={t('form.consent')}
                        name="consent"
                        checked={formData.consent}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className={styles.section}>
                    <div className={styles.captcha}>
                        <ReCAPTCHA
                            ref={captchaRef}
                            sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
                            onChange={onCaptchaChange}
                            onExpired={() => {
                                setCaptchaToken(null);
                                setError(t('form.captchaExpired'));
                            }}
                            onErrored={() => {
                                setCaptchaToken(null);
                                setError(t('form.captchaError'));
                            }}
                        />
                    </div>
                </div>

                {error && <div className={styles.error}>{error}</div>}
    
                <ButtonComplaint
                    type="submit" 
                    isLoading={isSubmitting}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? t('form.submitting') : t('form.submit')}
                </ButtonComplaint>
            </form>
        </ComplaintsLayout>
    );
};