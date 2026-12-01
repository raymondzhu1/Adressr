import { FormField } from "./FormField";

interface DoneFieldsProps {
    idPrefix: string;
    label: string;
    ariaLabel?: string;
    done: boolean;
    date: string;
    dateError?: string;
    disabled?: boolean;
    onDone: (done: boolean) => void;
    onDate: (date: string) => void;
}

export function DoneFields({ idPrefix, label, ariaLabel, done, date, dateError, onDone, onDate, disabled=false}: DoneFieldsProps) {
    return(
        <div className="add-task__done">
            <label className="manager__check">
                <input type="checkbox" disabled={disabled} aria-label={ariaLabel} checked={done || disabled} onChange={(event) => onDone(event.target.checked)} />
                {label}
            </label>
            {(done && !disabled) && (
                <FormField id={`${idPrefix}-date`} label="Completed on" type="datetime-local" value={date} onChange={onDate} error={dateError} />
            )}
        </div>
    );
}