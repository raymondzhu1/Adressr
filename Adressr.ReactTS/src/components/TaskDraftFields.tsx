import { useEffect, useState } from "react";
import { FormField } from "./FormField";
import { MAX_SUBTASKS, type SubTaskDraft, type WorkTaskDraft } from "./TaskDrafter";
import { DoneFields } from "./DoneFields";

interface TaskDraftFieldsProps {
    idPrefix: string; //DOM ID
    keyPrefix: string; //prefix for this task's error keys
    draft: WorkTaskDraft;
    onChange: (draft: WorkTaskDraft) => void;
    errorFor: (errorKey: string) => string | undefined;
    touch: (errorKey: string) => void;
    nextKey: () => number;
    disabled?: boolean;
}

export function TaskDraftFields({ idPrefix, keyPrefix, draft, onChange, errorFor, touch, nextKey, disabled=false }: TaskDraftFieldsProps) {
    const[focusKey, setFocusKey] = useState<number | null>(null);

    useEffect(() => {
        if(focusKey === null) {
            return;
        }

        document.getElementById(`${idPrefix}-sub-${focusKey}`)?.focus();
        setFocusKey(null);
    }, [focusKey, idPrefix]);

    const errorKey = (name: string) => `${keyPrefix}${name}`;
    const hasSubTasks = draft.subTasks.length > 0;

    const setTask = (changes: Partial<Omit<WorkTaskDraft, "key" | "subTasks">>) => onChange({ ...draft, ...changes });
    const setSubTask = (key: number, changes: Partial<Omit<SubTaskDraft, "key">>) => onChange({ ...draft, subTasks: draft.subTasks.map((subTask) => (subTask.key === key ? {...subTask, ...changes} : subTask))});

    const addSubTask = () => {
        const key = nextKey(); //Reminds me of moving the pointers in C.
        onChange({ ...draft, subTasks: [ ...draft.subTasks, {key, description: "", isDone: false, completedDate: ""}]});
        setFocusKey(key);
    };

    const removeSubTask = (key: number) => onChange({ ...draft, subTasks: draft.subTasks.filter((subTask) => subTask.key !== key)}); //Removes any subTask from the WorkTaskDraft with the specified key.

    return(
        <>
            <div className="add-task__area">
                <FormField id={`${idPrefix}-description`} label="Task" value={draft.description} onChange={(value) => {
                        setTask({ description: value });
                        touch(errorKey("description"));
                    }}
                    onBlur={() => touch(errorKey("description"))}
                    error={errorFor(errorKey("description"))}
                />

                {hasSubTasks ? (<p className="add-task__note">Task is finished when all subtasks are complete.</p>) : (
                    <DoneFields idPrefix={`${idPrefix}-task`} label="Done" done={draft.isDone} date={draft.completedDate} dateError={errorFor(errorKey("completedDate"))} onDone={(isDone) => setTask({isDone})} onDate={(completedDate) => {
                            setTask({completedDate});
                            touch(errorKey("completedDate"));
                        }}
                        disabled={disabled}
                    />
                )}
            </div>

            <fieldset className="add-task__subs">
                <legend>
                    *Subtasks
                </legend>

                {draft.subTasks.map((sub, index) => (
                    <div key={sub.key} className="add-task__sub">
                        <FormField id={`${idPrefix}-sub-${sub.key}`} label={`Subtask ${index + 1}`} hideLabel placeholder={`Enter description for Subtask ${index + 1}`} value={sub.description} onChange={(value) => {
                                setSubTask(sub.key, {description: value});
                                touch(errorKey(`sub-${sub.key}`));
                            }}
                            onBlur={() => touch(errorKey(`sub-${sub.key}`))}
                            error={errorFor(errorKey(`sub-${sub.key}`))}
                        />
                        <DoneFields idPrefix={`${idPrefix}-sub-${sub.key}`} label="Done" ariaLabel={`Subtask ${index + 1} is done`} done={sub.isDone} date={sub.completedDate} dateError={errorFor(errorKey(`sub-${sub.key}-date`))} onDone={(isDone) => setSubTask(sub.key, { isDone })} onDate={(completedDate) => {
                                setSubTask(sub.key, { completedDate });
                                touch(errorKey(`sub-${sub.key}-date`));
                            }}
                            disabled={disabled}
                        />
                        <button type="button" className="manager__link-button" aria-label={`Remove subtask ${index + 1}`} onClick={() => removeSubTask(sub.key)}>
                            Remove
                        </button>
                    </div>
                ))}

                <button type="button" className="manager__link-button" disabled={draft.subTasks.length >= MAX_SUBTASKS} onClick={addSubTask}>
                    Add Subtask
                </button>
            </fieldset>
        </>
    );
}