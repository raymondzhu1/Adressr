import { useId, useRef, useState, type SubmitEvent } from "react";
import { ApiError } from "../client";
import type { CreateWorkTaskRequest } from "../types/Task/task.types";
import { draftToRequest, newDraft, validateDrafts, type WorkTaskDraft } from "./TaskDrafter";
import { TaskDraftFields } from "./TaskDraftFields";

interface AddTaskFormProps {
    startDate: string;
    endDate: string | null;
    onSubmit: (task: CreateWorkTaskRequest) => Promise<unknown>;
}

export function AddTaskForm({ startDate, endDate, onSubmit }: AddTaskFormProps) {
    const formId = useId();
    const keys = useRef(0);
    const nextKey = () => keys.current++;

    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState<WorkTaskDraft>(() => newDraft(nextKey()));
    const [touched, setTouched] = useState<Set<string>>(new Set());
    const [attempted, setAttempted] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const errors = validateDrafts(draft, { startDate, endDate: endDate});
    const errorFor = (key: string) => (attempted || touched.has(key) ? errors[key] : undefined);
    const touch = (key: string) => setTouched((current) => (current.has(key) ? current : new Set(current).add(key)));

    const reset = () => {
        setOpen(false);
        setDraft(newDraft(nextKey()));
        setTouched(new Set());
        setAttempted(false);
        setFormError(null);
    };

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setFormError(null);
        setAttempted(true);
        if(Object.keys(errors).length > 0) {
            return;
        }

        if(endDate) {
            draft.isDone = true;
            draft.completedDate = endDate;
        }

        setIsSubmitting(true);
        try {
            await onSubmit(draftToRequest(draft));
            reset();
        }
        catch(err) {
            if(err instanceof ApiError) {
                const first = Object.values(err.problem?.errors ?? {})[0]?.[0];
                setFormError(first ?? err.message);
            }
            else {
                setFormError("Couldn't submit your tasks. Please try again.");
            }
        }
        finally {
            setIsSubmitting(false);
        }
    }
    if(!open) {
        return(
            <button type="button" className="manager__link-button manager__add" onClick={() => setOpen(true)}>
                Add Task
            </button>
        );
    }

    return(
        <form className="add-task" onSubmit={handleSubmit} noValidate>
            <h4 className="add-task__title">New Task</h4>
            {formError && <p className="manager__error" role="alert">{formError}</p>}

            <TaskDraftFields idPrefix={formId} keyPrefix="" draft={draft} onChange={setDraft} errorFor={errorFor} touch={touch} nextKey={nextKey} disabled={endDate ? true : false} />

            <div className="add-task__actions">
                <button type="submit" className="button button--fit" disabled={isSubmitting}>
                    {isSubmitting ? "Adding..." : "Add task"}
                </button>
                <button type="button" className="manager__link-button" onClick={reset}>Cancel</button>
            </div>
        </form>
    );
}