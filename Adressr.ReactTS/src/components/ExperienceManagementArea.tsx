import { useEffect, useRef, useState } from "react";
import { useAuthorizedMutation } from "../auth/useAuthorizedGet";
import { ExperienceArea } from "./ExperienceArea";
import { AddSubTaskForm } from "./AddSubTaskForm";
import { AddTaskForm } from "./AddTaskForm";
import { TaskAreaList } from "./TaskAreaList";
import type { ExperienceResponse, ExperiencePublicityRequest } from "../types/Experience/experience.types";
import { type CreateWorkTaskRequest, type CreateSubTask, type UpdateTaskCompletionRequest, type WorkTaskResponse } from "../types/Task/task.types";
import { post, patch } from "../client";
import { ExperienceSkills } from "./ExperienceSkills";
import { useAuth } from "../auth/AuthContext";

const monthYear = new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" });
const formatRange = (start: string, end: string | null) => `${monthYear.format(new Date(start))} to ${end ? monthYear.format(new Date(end)) : "Present"}`;

interface AddSubTaskProps {
    startDate: string;
    endDate: string | null;
    onAdd: (subTask: CreateSubTask) => Promise<unknown>;
}

interface ExperienceManagementAreaProps {
    experience: ExperienceResponse;
    isManagement?: boolean;
}

function AddSubTask({ startDate, endDate, onAdd }: AddSubTaskProps) {
    const [open, setOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const wasOpen = useRef(false);

    useEffect(() => {
        if(wasOpen.current && !open) {
            buttonRef.current?.focus();
        }
        wasOpen.current = open;
    }, [open]);

    if(!open) {
        return(
            <button ref={buttonRef} type="button" className="manager__link-button" onClick={() => setOpen(true)}>
                Add Subtask
            </button>
        );
    }

    return <AddSubTaskForm startDate={startDate} endDate={endDate} onSubmit={onAdd} onClose={() => setOpen(false)} />;
}

export function ExperienceManagementArea({ experience, isManagement=false }: ExperienceManagementAreaProps) {
    const tasks = [...experience.currentTasks, ...experience.previousTasks];
    const { username } = useAuth();

    const [collapsedTaskIds, setCollapsedTaskIds] = useState<Set<number>>(() => new Set(tasks.map(task => task.workTaskID)));
    const [isTaskCollapsed, setIsTaskCollapsed] = useState(true);
    const [isSkillCollapsed, setIsSkillCollapsed] = useState(true);

    const isCurrent = experience.endDate === null;
    const EXPERIENCE_PATH = import.meta.env.VITE_EXPERIENCES_PATH;
    const TASKS_PATH = import.meta.env.VITE_TASKS_PATH;
    const PROFILE_PATH = import.meta.env.VITE_PROFILE_PATH;

    const setExported = (variables: {experienceId: number, request: ExperiencePublicityRequest}, token: string) => patch(`${EXPERIENCE_PATH}/updateexperienceexport/${variables.experienceId}`, variables.request, token);
    const addTask = (variables: {experienceId: number, request: CreateWorkTaskRequest}, token: string) => post<WorkTaskResponse>(`${TASKS_PATH}/addtask/${variables.experienceId}`, variables.request, token);
    const addSubTask = (variables: {taskId: number, request: CreateSubTask}, token: string) => post<WorkTaskResponse>(`${TASKS_PATH}/addsubtask/${variables.taskId}`, variables.request, token);
    const setTaskDone = (variables: {taskId: number, request: UpdateTaskCompletionRequest}, token: string) => patch(`${TASKS_PATH}/taskcompletion/${variables.taskId}`, variables.request, token);

    const exportMutation = useAuthorizedMutation(setExported, username ? [`${EXPERIENCE_PATH}/experiencemanager`, `${PROFILE_PATH}/${encodeURIComponent(username)}`] : [`${EXPERIENCE_PATH}/experiencemanager`]); //Also need to add getProfile URL to here once it's built.
    const setDoneMutation = useAuthorizedMutation(setTaskDone, username ? [`${EXPERIENCE_PATH}/experiencemanager`, `${TASKS_PATH}/dashboard`, `${PROFILE_PATH}/${encodeURIComponent(username)}`] : [`${EXPERIENCE_PATH}/experiencemanager`, `${TASKS_PATH}/dashboard`]);
    const addTaskMutation = useAuthorizedMutation(addTask, username ? [`${EXPERIENCE_PATH}/experiencemanager`, `${TASKS_PATH}/dashboard`, `${PROFILE_PATH}/${encodeURIComponent(username)}`] : [`${EXPERIENCE_PATH}/experiencemanager`, `${TASKS_PATH}/dashboard`]);
    const addSubTaskMutation = useAuthorizedMutation(addSubTask, username ? [`${EXPERIENCE_PATH}/experiencemanager`, `${TASKS_PATH}/dashboard`, `${PROFILE_PATH}/${encodeURIComponent(username)}`] : [`${EXPERIENCE_PATH}/experiencemanager`, `${TASKS_PATH}/dashboard`]);

    const toggleTaskCollapse = () => { setIsTaskCollapsed(current => !current); };
    const toggleSkillCollapse = () => { setIsSkillCollapsed(current => !current); };

    function toggleCollapse(taskId: number) {
        setCollapsedTaskIds(previousTaskIds => {
            const newTaskIdsSet = new Set(previousTaskIds);

            if(newTaskIdsSet.has(taskId)) {
                newTaskIdsSet.delete(taskId);
            }
            else {
                newTaskIdsSet.add(taskId);
            }

            return newTaskIdsSet;
        });
    }

    return(
        <ExperienceArea companyName={experience.companyName} roleTitle={experience.roleTitle} description={experience.description} isExported={experience.isExported} onExport={(isExported) => exportMutation.mutate({ experienceId: experience.experienceID, request: { isExported: isExported }})} isManagement={isManagement}>
            <div className="manager__meta">
                <p className="manager__dates">
                    {formatRange(experience.startDate, experience.endDate)}
                </p>
            </div>

            {exportMutation.isError && (
                <p className="manager__error" role="alert">Exporting your experience to your profile failed. Something went wrong. Try again?</p>
            )}

            {setDoneMutation.isError && (
                <p className="manager__error" role="alert">Something went wrong with setting the task's completion status. If the experience is already completed it cannot be switched back to incomplete. If that's not the issue, contact support?</p>
            )}

            <section className="manager__section">
                <h3 className="manager__section-title">
                    Tasks
                    <button className="collapse-button" type="button" onClick={toggleTaskCollapse} aria-expanded={!isTaskCollapsed} aria-label={isTaskCollapsed ? "Expand" : "Collapse"}>
                        <span className={isTaskCollapsed ? "collapse-arrow" : "collapse-arrow experience-manager-collapse-arrow--open tasklist-collapse-arrow--open"} />
                    </button>
                </h3>
                {!isTaskCollapsed && (
                    <TaskAreaList tasks={tasks} collapsedTaskIds={collapsedTaskIds} disabled={isManagement ? setDoneMutation.isPending || !isCurrent : true} onToggle={isManagement ? (taskId, isDone) => setDoneMutation.mutate({ taskId, request: { isDone: isDone }}) : undefined} onToggleCollapse={toggleCollapse} renderFooter={(task) => isManagement ? ( /* We use mutate here because we don't need to await it. There's no additional steps after it does what it does. Set isCurrent ? : undefined in renderFooter if you wanna limit user from toggling finished experiences. */
                        <AddSubTask startDate={experience.startDate} endDate={experience.endDate} onAdd={(subTask) => addSubTaskMutation.mutateAsync({ taskId: task.workTaskID, request: subTask })}/> /*onAdd={(description, isDone) => addSubTaskMutation.mutateAsync({ taskId: task.workTaskID, request: { description: description, isDone: isDone, completedDate: null} })}  */
                    ) : undefined} />
                )}

                {/* {isCurrent && (
                    <AddTaskForm startDate={experience.startDate} onSubmit={(task) => addTaskMutation.mutateAsync({ experienceId: experience.experienceID, request: task })} />
                )} */}
                {isManagement && (
                    <AddTaskForm startDate={experience.startDate} endDate={experience.endDate} onSubmit={(task) => addTaskMutation.mutateAsync({ experienceId: experience.experienceID, request: task })} />
                )}
            </section>
            
            <ExperienceSkills experience={experience} isManagement={isManagement} isSkillCollapsed={isSkillCollapsed} toggleSkillCollapsed={toggleSkillCollapse}/>
        </ExperienceArea>
    );
}