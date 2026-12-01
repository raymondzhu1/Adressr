import { useEffect, useId, useState, type SubmitEvent } from "react";
import { ApiError } from "../client";
import { FormField } from "./FormField";
import type { CreateSubTask } from "../types/Task/task.types";
import { DoneFields } from "./DoneFields";
import { subTaskToRequest, validateSubTask } from "./TaskDrafter";

const KEY = "subtask";

interface AddSubTaskFormProps {
    startDate: string; //Utilize startDate for an experience to validate subTask completion date versus experience start date.
    endDate: string | null; //Experience endDate
    onSubmit: (subTask: CreateSubTask) => Promise<unknown>;
    onClose: () => void;
}

export function AddSubTaskForm({ startDate, endDate, onSubmit, onClose }: AddSubTaskFormProps) {
    const id = useId();
    const [description, setDescription] = useState("");
    const [isDone, setIsDone] = useState(false);
    const [completedDate, setCompletedDate] = useState("");
    const [touched, setTouched] = useState<Set<string>>(new Set());
    const [attempted, setAttempted] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        document.getElementById(`${id}-description`)?.focus();
    }, [id]);

    const draft = { description, isDone, completedDate };
    const errors = validateSubTask(draft, { startDate: startDate, endDate: endDate}, KEY); //new Date(startDate).toISOString()
    const errorFor = (key: string) => (attempted || touched.has(key) ? errors[key] : undefined);
    const touch = (key: string) => setTouched((current) => (current.has(key) ? current : new Set(current).add(key)));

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
            setIsDone(true);
            setCompletedDate(completedDate);
        }

        setIsSubmitting(true);
        try {
            await onSubmit(subTaskToRequest(draft));
            onClose();
        }
        catch(err) {
            if(err instanceof ApiError) {
                const first = Object.values(err.problem?.errors ?? {})[0]?.[0];
                setFormError(first ?? err.message);
            }
            else {
                setFormError("Couldn't reach the server Please try again. Beep.");
            }
        }
        finally {
            setIsSubmitting(false);
        }
    }

    return(
        <form className="add-task add-task--inline" onSubmit={handleSubmit} noValidate>
            <h4 className="add-task__title">New Subtask</h4>

            <FormField id={`${id}-description`} label="New subtask" hideLabel placeholder="Enter subtask description" value={description} onChange={(value) => {
                    setDescription(value);
                    touch(KEY);
                }}
                onBlur={() => touch(KEY)}
                error={errorFor(KEY)}
            />

            {formError && <p className="manager__error" role="alert">{formError}</p>}

            <DoneFields idPrefix={id} label="Already Done" done={isDone} date={completedDate} dateError={errorFor(`${KEY}-date`)} onDone={setIsDone} onDate={(value) => {
                    setCompletedDate(value);
                    touch(`${KEY}-date`);
                }}
                disabled={endDate ? true : false}
            />

            <div className="add-task__actions">
                <button type="submit" className="button button--fit" disabled={isSubmitting}>
                    {isSubmitting ? "Adding..." : "Add Subtask"}
                </button>
                <button type="button" className="manager__link-button" onClick={onClose}>Cancel</button>
            </div>
        </form>
    );
}