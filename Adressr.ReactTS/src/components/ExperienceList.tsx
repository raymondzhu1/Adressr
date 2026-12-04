import { Link } from "react-router";
import { ExperienceArea } from "./ExperienceArea";
import { TaskAreaList } from "./TaskAreaList";
import { ExperienceManagementArea } from "./ExperienceManagementArea";
import type { ExperienceResponse } from "../types/Experience/experience.types";
import type { DashboardExpTaskResponse } from "../types/Task/task.types";

//This component will be used for the profile page and experience manager page to list experiences.

type ExperienceListProps = 
    | { 
        variant: "dashboard";
        experiences: DashboardExpTaskResponse[];
    }
    | {
        variant: "full";
        experiences: ExperienceResponse[];
    }
    | {
        variant: "noinputfull";
        experiences: ExperienceResponse[];
    };

export function ExperienceList({ experiences, variant } : ExperienceListProps) { //{ experiences }: { experiences: ExperienceResponse[] }
    if(variant === "dashboard")
    {
        return(
            <ul className="task-experiences">
                {experiences.map((experience) => (
                    <li key={experience.experienceID}>
                        <ExperienceArea companyName={experience.companyName} roleTitle={experience.roleTitle} isExported={experience.isExported} tone="dashboard">
                            <TaskAreaList tasks={experience.tasks} />
                            {experience.openTaskCount > experience.tasks.length && (
                                <Link className="task-experience__more" to="/experiencemanager">
                                    { experience.openTaskCount - experience.tasks.length } more open tasks
                                </Link>
                            )}
                        </ExperienceArea>
                    </li>
                ))}
            </ul>
        );
    }

    if(variant === "full" || variant === "noinputfull"){
        return(
            <>
                <h2 className="visually-hidden">Your experiences</h2>
                <ul className="experience-list">
                    {experiences.map((experience) => (
                        <li key={experience.experienceID}> {/* className="experience-item" */}
                            <ExperienceManagementArea experience={experience} isManagement={variant === "full" ? true : false}/>
                            {/* <ExperienceArea companyName={experience.companyName} roleTitle={experience.roleTitle} description={experience.description} startDate={experience.startDate} endDate={experience.endDate}>
                                <TaskAreaList tasks={[...experience.currentTasks, ...experience.previousTasks]} />
                            </ExperienceArea> */}
                        </li>
                    ))}
                </ul>
            </>
        );
    }
}