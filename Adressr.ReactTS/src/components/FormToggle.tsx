import "./Toggle.css";

interface FormToggleProps {
    id: string;
    label: string;
    toggleState: boolean;
    onChange: (toggleState: boolean) => void;
    disabled?: boolean;
}

export function FormToggle({id, label, toggleState, onChange, disabled}: FormToggleProps) {
    return(
        <div className="toggle__field">
            <label className="toggle__label" htmlFor={id}>
                {label}
            </label>

            <button id={id} type="button" className={`toggle ${toggleState ? "toggle--on" : ""}`} onClick={() => onChange(!toggleState)} aria-pressed={toggleState} disabled={disabled}>
                <span className="toggle__slider" />
            </button>
        </div>
    );
}