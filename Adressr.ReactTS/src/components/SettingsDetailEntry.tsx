interface SettingsDetailEntryProps {
    label: string;
    content: string;
}

export function SettingsDetailEntry({ label, content }: SettingsDetailEntryProps) {
    return(
        <div className="user-details__entry">
            <span className="user-details__label">
                {label} 
            </span>
            <span className="user-details__content">
                {content}
            </span>
        </div>
    );
}