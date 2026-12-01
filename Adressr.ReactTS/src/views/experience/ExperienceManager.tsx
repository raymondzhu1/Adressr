import { Link } from "react-router";
import { ExperienceList } from "../../components/ExperienceList";
import { useAuthorizedGet } from "../../auth/useAuthorizedGet";
import type { ExperienceResponse } from "../../types/Experience/experience.types";
import "../../components/manager.css";

export function ExperienceManager() {
    const query = useAuthorizedGet<ExperienceResponse[]>("/api/experience/experiencemanager");

    if(query.isLoading) {
        return(
            <div className="manager__status">
                <p>Loading experiences....</p>
            </div>
        );
    }

    if(query.isError) {
        return(
            <div className="manager__status">
                <p>Something went wrong. Oops. Teehee.</p>
                <button type="button" className="button button--fit" onClick={() => query.refetch()}>Reload</button>
            </div>
        );
    }

    function renderBody() {
        if(!query.data || query.data.length === 0) {
            return <p className="manager__empty">Nothing here.</p>;
        }

        return <ExperienceList experiences={query.data} variant="full" />;
    }
    
    return(
        <main className="manager">
            <div className="manager__intro">
                <div className="manager__head">
                    <h1 className="manager__title">Experiences</h1>
                    <Link className="button button--fit" to="/experiencemanager/add">Add experience</Link>
                </div>
                <p className="manager__lead">Every experience added here is private until you choose to display it on your profile using the "Make Public" button. Any text in red, that arise due to an issue processing your request, will not appear in your exported experience(s) in your profile.</p>
            </div>
            {renderBody()}
        </main>
    );
}