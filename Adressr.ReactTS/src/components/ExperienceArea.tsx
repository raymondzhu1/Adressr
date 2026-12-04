import type { ReactNode } from "react";
import { useState } from "react";
import "./Experience.css";

interface BasicExperienceProps {
    companyName: string;
    roleTitle: string;
    description?: string;
    startDate?: string;
    endDate?: string | null;
    isManagement?: boolean;
    children?: ReactNode;
}

interface DemoExperienceProps extends BasicExperienceProps {
    tone: "demo";
    isExported?: never
    onExport?: never
}

interface DashboardExperienceProps extends BasicExperienceProps {
    tone: "dashboard";
    isExported: boolean;
    onExport?: never
}

interface NormalExperienceProps extends BasicExperienceProps {
    tone?: "default" | "deep";
    isExported: boolean;
    onExport: (isExported: boolean) => void;
}

type ExperienceAreaProps = DemoExperienceProps | DashboardExperienceProps | NormalExperienceProps;

export function ExperienceArea({ companyName, roleTitle, description, startDate, endDate, isExported, onExport, tone = "default", isManagement = false, children }: ExperienceAreaProps) {
    const [published, setPublished] = useState(false);

    const exportDecider = tone === "demo" ? published : isExported ?? false;

    function handleExport() {
        const updatedExport = !exportDecider;

        if(tone === "demo") {
            setPublished(updatedExport);
            return;
        }

        onExport?.(updatedExport);
    }

    return(
        <article className={tone === "deep" ? "experience experience--deep" : "experience"}>
            <header>
                <div className="experience__header">
                    <h3 className="experience__company">{companyName}</h3>
                    <span className={exportDecider ? "entry__state entry__state--public" : "entry__state"} aria-live="polite"> {/* Need to remove when viewing this from a profile. */}
                        {tone === "demo" ? (published ? "Public" : "Private") : (isExported ? "Public" : "Private")}
                    </span>
                </div>
                <p className="experience__role">{roleTitle}</p>
                {startDate && <p className="experience__tenure">Tenure: {startDate} to {endDate ? endDate : "Present"}</p>}
            </header>
            {description && <p className="experience__description">{description}</p>}
            {children}
            {isManagement && (
                <button type="button" className="entry__publish" onClick={handleExport}> {/* Need to remove when viewing this from a profile. () => tone === "demo" ? setPublished((value) => !value) : onExport ? onExport(!isExported) : setPublished((value) => !value)*/}
                    {exportDecider ? "Make private" : "Make public"}
                </button>
            )}
        </article>
    );
}