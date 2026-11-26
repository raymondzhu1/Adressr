import type { ReactNode } from "react";
import type { DashboardTaskMiniResponse } from "../types/Task/task.types";

interface StatusLineProps {
    done: boolean;
    text: string;
    onToggle?: (isDone: boolean) => void;
    disabled?: boolean;
}

interface TaskAreaListProps {
    tasks: DashboardTaskMiniResponse[];
    onToggle?: (taskID: number, isDone: boolean) => void;
    renderFooter?: (task: DashboardTaskMiniResponse) => ReactNode;
    disabled?: boolean;
}

function StatusLine({ done, text, onToggle, disabled }: StatusLineProps) {
    if(!onToggle) {
        return(
            <>
                <span className={`mark mark--notoggle ${done ? "mark--done": ""} ${disabled ? "mark--disabled" : ""}`} aria-hidden="true" />
                <span>
                    <span className="visually-hidden">{done ? "Done: " : "Not done: "}</span>
                    {text}
                </span>
            </>
        );
    }

    return(
        <label className="status-line">
            <input type="checkbox" className="visually-hidden" checked={done} disabled={disabled} onChange={() => onToggle(!done)} />
            <span className={`mark ${done ? "mark--done": ""} ${disabled ? "mark--disabled" : ""}`} aria-hidden="true" />
            <span>{text}</span>
        </label>
    );
}

function TaskArea({ task, onToggle, renderFooter, disabled }: { task: DashboardTaskMiniResponse } & Omit<TaskAreaListProps, "tasks">) {
    const hasSubTasks = task.subTasks.length > 0;
    return(
        <li className={task.isDone ? "task-area task-area--complete" : "task-area"}>
            <div className="task-area__row">
                <StatusLine done={task.isDone} text={task.description} onToggle={onToggle && ((isDone) => onToggle(task.workTaskID, isDone))} disabled={ disabled || hasSubTasks } />
            </div>

            {hasSubTasks && (
                <ul className="subtasks">
                    {task.subTasks.map((subTask) => (
                        <li key={subTask.workTaskID} className="subtask">
                            <StatusLine done={subTask.isDone} text={subTask.description} onToggle={onToggle && ((isDone) => onToggle(subTask.workTaskID, isDone))} disabled={disabled} />
                        </li>
                    ))}
                </ul>
            )}
            {renderFooter && <div className="task-area__footer">{renderFooter(task)}</div>}
        </li>
    );
}

export function TaskAreaList({ tasks, onToggle, renderFooter, disabled }: TaskAreaListProps) {
    if(tasks.length === 0) {
        return null;
    }
    
    return(
        <ul className="task-areas">
            {tasks.map((task) => (
                <TaskArea key={task.workTaskID} task={task} onToggle={onToggle} renderFooter={renderFooter} disabled={disabled} />
            ))}
        </ul>
    );
}