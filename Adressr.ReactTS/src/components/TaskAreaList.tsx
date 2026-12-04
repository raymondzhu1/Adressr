import type { ReactNode } from "react";
import type { DashboardTaskMiniResponse } from "../types/Task/task.types";

interface StatusLineProps {
    done: boolean;
    text: string;
    onToggle?: (isDone: boolean) => void;
    onToggleCollapse?: () => void;
    disabled?: boolean;
    isCollapsed?: boolean;
}

interface TaskAreaProps {
    task: DashboardTaskMiniResponse;
    onToggle?: (taskID: number, isDone: boolean) => void;
    renderFooter?: (task: DashboardTaskMiniResponse) => ReactNode;
    disabled?: boolean;
    isCollapsed?: boolean;
    onToggleCollapse?: (taskID: number) => void;
}

interface TaskAreaListProps {
    tasks: DashboardTaskMiniResponse[];
    collapsedTaskIds?: Set<number>;
    onToggle?: (taskID: number, isDone: boolean) => void;
    onToggleCollapse?: (taskID: number) => void;
    renderFooter?: (task: DashboardTaskMiniResponse) => ReactNode;
    disabled?: boolean;
}

function StatusLine({ done, text, onToggle, onToggleCollapse, disabled, isCollapsed }: StatusLineProps) {
    if(!onToggle) {
        return(
            <>
                {/* If you want to be not lazy you can add onToggleCollapse stuff into demo portion but eh, and you SHOULD, but I'm not gonna. For an actual product, I would though. */}
                {onToggleCollapse && (
                    <button className="collapse-button" type="button" onClick={onToggleCollapse} aria-expanded={!isCollapsed} aria-label={isCollapsed ? "Expand" : "Collapse"}>
                        <span className={isCollapsed ? "collapse-arrow" : "collapse-arrow collapse-arrow--open"} />
                    </button>
                )}
                <span className={`mark mark--notoggle ${done ? "mark--done": ""} ${disabled ? "mark--disabled" : ""}`} aria-hidden="true" />
                <span>
                    <span className="visually-hidden">{done ? "Done: " : "Not done: "}</span>
                    {text}
                </span>
            </>
        );
    }

    return(
        <label className={onToggleCollapse ? "status-line clickable" : "status-line"}>
            {onToggleCollapse && (
                <button className="collapse-button" type="button" onClick={onToggleCollapse} aria-expanded={!isCollapsed} aria-label={isCollapsed ? "Expand" : "Collapse"}>
                    <span className={isCollapsed ? "collapse-arrow" : "collapse-arrow collapse-arrow--open"} />
                </button>
            )}
            <input type="checkbox" className="visually-hidden" checked={done} disabled={disabled} onChange={() => onToggle(!done)} />
            <span className={`mark ${done ? "mark--done": ""} ${disabled ? "mark--disabled" : ""}`} aria-hidden="true" />
            <span>{text}</span>
        </label>
    );
}

function TaskArea({ task, onToggle, onToggleCollapse, renderFooter, disabled, isCollapsed }: TaskAreaProps) {
    const hasSubTasks = task.subTasks.length > 0;
    return(
        <li className={task.isDone ? "task-area task-area--complete" : "task-area"}>
            <div className="task-area__row">
                <StatusLine done={task.isDone} text={task.description} onToggle={onToggle && ((isDone) => onToggle(task.workTaskID, isDone))} onToggleCollapse={onToggleCollapse && (() => onToggleCollapse(task.workTaskID))} disabled={ disabled || hasSubTasks } isCollapsed={ isCollapsed } />
            </div>

            {!isCollapsed && (
                <>
                    {hasSubTasks && (
                        <ul className="subtasks">
                            {task.subTasks.map((subTask) => (
                                <li key={subTask.workTaskID} className="subtask">
                                    <StatusLine done={subTask.isDone} text={subTask.description} onToggle={onToggle && ((isDone) => onToggle(subTask.workTaskID, isDone))} disabled={disabled} />
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}
            {renderFooter && <div className="task-area__footer">{renderFooter(task)}</div>}
        </li>
    );
}

export function TaskAreaList({ tasks, collapsedTaskIds, onToggle, onToggleCollapse, renderFooter, disabled }: TaskAreaListProps) {
    if(tasks.length === 0) {
        return null;
    }
    
    return(
        <ul className="task-areas">
            {tasks.map((task) => (
                <TaskArea key={task.workTaskID} task={task} onToggle={onToggle} onToggleCollapse={onToggleCollapse} renderFooter={renderFooter} disabled={disabled} isCollapsed={collapsedTaskIds ? collapsedTaskIds.has(task.workTaskID) : false} />
            ))}
        </ul>
    );
}