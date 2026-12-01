'use client';

import { useId } from 'react';
import styles from './FormSelect.module.scss';

interface Option {
    value: string;
    label: string;
}

interface FormSelectProps {
    label: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    options: Option[];
    required?: boolean;
    placeholder?: string;
    hint?: string;
    error?: string;
}

export const FormSelect: React.FC<FormSelectProps> = ({
    label,
    name,
    value,
    onChange,
    options,
    required = false,
    placeholder,
    hint,
    error,
}) => {
    const id = useId();
    const hintId = hint ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

    return (
        <div className={styles.formGroup}>
            <label className={styles.label} htmlFor={id}>
                {label} {required && <span className={styles.required}>*</span>}
            </label>
            <select
                id={id}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy}
                className={`${styles.select} ${!value && placeholder ? styles.empty : ''} ${error ? styles.selectError : ''}`}
            >
                {placeholder !== undefined && (
                    <option value="" disabled={required}>
                        {placeholder}
                    </option>
                )}
                {options.map(option => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {hint && <span id={hintId} className={styles.hint}>{hint}</span>}
            {error && <span id={errorId} className={styles.error}>{error}</span>}
        </div>
    );
};
