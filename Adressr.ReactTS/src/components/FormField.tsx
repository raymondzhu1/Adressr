import type { KeyboardEvent } from "react";
import "./FormField.css";

interface FormFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    type?: "text" | "email" | "password" | "date" | "datetime-local";
    autoComplete?: string;
    maxLength?: number;
    required?: boolean;
    error?: string;
    multiline?: boolean;
    hideLabel?: boolean;
    placeholder?: string;
    onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
}

export function FormField({ id, label, value, onChange, onBlur, type="text", autoComplete, maxLength, required, error, multiline, hideLabel, placeholder, onKeyDown }: FormFieldProps){
    const errorId = `${id}-error`;
    const shared = {
        id,
        name: id,
        value,
        placeholder,
        autoComplete,
        maxLength,
        required,
        onBlur,
        onKeyDown,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined
    };

    return (
        <div className="field">
            {/* <label className="field__label" htmlFor="{id}">{label}</label>
            <input className="field__input"
                id={id}
                name={id}
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onBlur={onBlur}
                autoComplete={autoComplete}
                maxLength={maxLength}
                required={required}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
            /> */}
            <label className={hideLabel ? "field__label visually-hidden" : "field__label"} htmlFor={id}>{label}</label>
            {multiline ? (
                <textarea {...shared} className="field__input field__input--multiline" rows={5} onChange={(e) => onChange(e.target.value)} />
            ) : (
                <input {...shared} className="field__input" type={type} onChange={(e) => onChange(e.target.value)} />
            )}
            <p className="field__error" id={errorId} role="alert">{error}</p> {/* {error && */}
        </div>
    );
}