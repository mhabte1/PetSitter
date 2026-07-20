import type { InputHTMLAttributes, ReactNode } from 'react';
import styles from './FormField.module.css';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  children?: ReactNode;
}

export function FormField({
  label,
  id,
  error,
  hint,
  children,
  ...inputProps
}: FormFieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children ?? (
        <input id={id} className={styles.input} aria-invalid={Boolean(error)} {...inputProps} />
      )}
      {hint && !error ? <p className={styles.hint}>{hint}</p> : null}
      {error ? <p className={styles.error}>{error}</p> : null}
    </div>
  );
}
