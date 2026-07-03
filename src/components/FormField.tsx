import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface WrapperProps {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
}

function FieldWrapper({ label, htmlFor, error, children }: WrapperProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
    </div>
  );
}

const inputClass =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15';

export function TextField({
  label,
  error,
  id,
  ...rest
}: { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldWrapper label={label} htmlFor={id ?? label} error={error}>
      <input id={id ?? label} className={inputClass} {...rest} />
    </FieldWrapper>
  );
}

export function TextAreaField({
  label,
  error,
  id,
  ...rest
}: { label: string; error?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldWrapper label={label} htmlFor={id ?? label} error={error}>
      <textarea id={id ?? label} className={`${inputClass} min-h-[92px] resize-y`} {...rest} />
    </FieldWrapper>
  );
}

export function SelectField({
  label,
  error,
  id,
  children,
  ...rest
}: { label: string; error?: string } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FieldWrapper label={label} htmlFor={id ?? label} error={error}>
      <select id={id ?? label} className={inputClass} {...rest}>
        {children}
      </select>
    </FieldWrapper>
  );
}
