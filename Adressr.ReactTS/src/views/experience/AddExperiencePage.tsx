import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError } from "../../client";
import { toFieldErrors } from "../../shared/FieldErrors";
import { FormField } from "../../components/FormField";
import { useAuthorizedMutation } from "../../auth/useAuthorizedGet";
import { post } from "../../client";
import { SkillsInput } from "../../components/SkillsInput";
import { renderSkills } from "../../components/ExperienceSkills";
import { TaskDraftFields } from "../../components/TaskDraftFields";
import { draftToRequest, isTaskOpen, MAX_TASKS, newDraft, validateDrafts, type Errors, type WorkTaskDraft } from "../../components/TaskDrafter";
import type { ExperienceResponse, CreateExperienceRequest } from "../../types/Experience/experience.types";
import type { SkillRequest } from "../../types/Skill/skill.types";
import "../../components/manager.css";

interface FormValues {
    companyName: string;
    roleTitle: string;
    description: string;
    startDate: string;
    endDate: string;
}

type Field = keyof FormValues;
type FieldErrors = Partial<Record<Field, string>>;

const LIMITS = { companyName: 30, roleTitle: 40 } as const;
const emptyValues: FormValues = { companyName: "", roleTitle: "", description: "", startDate: "", endDate: ""};
const allTouched: Record<Field, boolean> = {
    companyName: true, roleTitle: true, description: true, startDate: true, endDate: true
};

function validate(values: FormValues, isCurrent: boolean): FieldErrors {
    const errors: FieldErrors = {};

    const company = values.companyName.trim();
    if(!company) {
        errors.companyName = "Company name is required.";
    }
    else if(company.length > LIMITS.companyName) {
        errors.companyName = `Company name must be ${LIMITS.companyName} or fewer characters.`;
    }

    const role = values.roleTitle.trim();
    if(!role) {
        errors.roleTitle = "Please enter your work title.";
    }
    else if(role.length > LIMITS.roleTitle) {
        errors.roleTitle = `Title name must be ${LIMITS.roleTitle} or fewer characters.`
    }

    if(!values.description.trim()) {
        errors.description = "Please add a short description of the title description you had for this experience.";
    }
    if(!values.startDate) {
        errors.startDate = "Enter a start date.";
    }

    if(!isCurrent) {
        if(!values.endDate) {
            errors.endDate = 'Enter an end date, or tick "I currently work here".';
        }
        else if(values.startDate && values.endDate < values.startDate) {
            errors.endDate = "The end date can't be before the start date.";
        }
    }

    return errors;
}

export function AddExperiencePage() {
    const navigate = useNavigate();
    const formId = useId();
    const keys = useRef(0);
    const nextKey = () => keys.current++;
    const EXPERIENCE_PATH = import.meta.env.VITE_EXPERIENCES_PATH;
    const createExperience = (request: CreateExperienceRequest, token: string) => post<ExperienceResponse>(`${EXPERIENCE_PATH}/experiencemanager`, request, token);
    const timeToMutate = useAuthorizedMutation(createExperience, [`${EXPERIENCE_PATH}/experiencemanager`]);

    const [values, setValues] = useState<FormValues>(emptyValues);
    const [isCurrent, setIsCurrent] = useState(true);
    const [skillList, setSkillList] = useState<SkillRequest[]>([]);
    const [tasks, setTasks] = useState<WorkTaskDraft[]>([]);
    const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
    const [touchedTaskFields, setTouchedTaskFields] = useState<Set<string>>(new Set());
    const [attempted, setAttempted] = useState(false);
    const [serverErrors, setServerErrors] = useState<FieldErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [focusTaskKey, setFocusTaskKey] = useState<number | null>(null);

    useEffect(() => {
        if(focusTaskKey === null) {
            return;
        }
        document.getElementById(`${formId}-task-${focusTaskKey}-description`)?.focus();
        setFocusTaskKey(null);
    }, [focusTaskKey, formId]);

    const clientErrors = validate(values, isCurrent);
    const bounds = { startDate: values.startDate, endDate: isCurrent ? null : values.endDate || null };
    const taskErrors: Errors = Object.assign({}, ...tasks.map((task) => validateDrafts(task, bounds, `task-${task.key}-`)));
    const taskCompletionError = !isCurrent && tasks.some(isTaskOpen) ? 'A finished experience cannot have open tasks. Mark task as done or tick "I currently work here"' : undefined;
    const errorFor = (field: Field): string | undefined => serverErrors[field] ?? (touched[field] ? clientErrors[field] : undefined);
    const taskErrorFor = (errorKey: string): string | undefined => attempted || touchedTaskFields.has(errorKey) ? taskErrors[errorKey] : undefined;
    const touchTaskField = (errorKey: string) => setTouchedTaskFields((current) => (current.has(errorKey) ? current : new Set(current).add(errorKey)));
    const markTouched = (field: Field) => setTouched((current) => (current[field] ? current : {...current, [field]: true}));

    const update = (field: Field) => (value: string) => {
        setValues((current) => ({...current, [field]: value}));
        setServerErrors((current) => ({...current, [field]: undefined}));
        markTouched(field);
    };

    const addTask = () => {
        const key = nextKey();
        setTasks((currentTasks) => [...currentTasks, newDraft(key)]);
        setFocusTaskKey(key);
    };
    const removeTask = (key: number) => setTasks((currentTasks) => currentTasks.filter((task) => task.key !== key));
    const changeTask = (updated: WorkTaskDraft) => setTasks((currentTasks) => currentTasks.map((task) => (task.key === updated.key ? updated : task)));

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setFormError(null);
        setServerErrors({});
        setTouched(allTouched);
        setAttempted(true);
        if(Object.keys(clientErrors).length > 0 || Object.keys(taskErrors).length > 0 || taskCompletionError) {
            return;
        }

        try {
            console.log(`${new Date(new Date(values.startDate).toLocaleString())}`);
            console.log(`${new Date(new Date(values.endDate).toLocaleString())}`); //This is just gonna //000000 and then - or + to your timezone cuz of new Date. AH
            console.log(`${new Date(values.startDate).toISOString()}`);
            console.log(`${isCurrent ? null : new Date(values.endDate).toISOString()}`); //I now know why everyone hates dates. I knew why, but now I KNOW why. AHHHHHH!
            await timeToMutate.mutateAsync({
                companyName: values.companyName.trim(),
                roleTitle: values.roleTitle.trim(),
                description: values.description.trim(),
                startDate: values.startDate, //new Date(values.startDate).toISOString()
                endDate: isCurrent ? null : values.endDate,
                skills: skillList,
                tasks: tasks.map(draftToRequest)
            });
            navigate("/experiencemanager");
        }
        catch(err) {
            if(err instanceof ApiError) {
                //console.log(err);
                const mapped = toFieldErrors<Field>(err.problem);
                const known: FieldErrors = {};
                for(const field of Object.keys(emptyValues) as Field[]) {
                    if(mapped[field]) {
                        known[field] = mapped[field];
                    }
                }
                setServerErrors(known);
                if(Object.keys(known).length === 0) {
                    setFormError(Object.values(err.problem?.errors ?? {})[0]?.[0] ?? err.message);
                }
            }
            else {
                setFormError("Couldn't reach the server. Try again.");
            }
        }
    }

    return(
        <main className="manager manager--form">
            <h1 className="manager__title">Add Experience</h1>
            <legend>All sections marked with * are optional.</legend>

            <form className="manager__form" onSubmit={handleSubmit} noValidate>
                {formError && <p className="manager__error" role="alert">{formError}</p>}

                <FormField id="companyName" label="Company" value={values.companyName} onChange={update("companyName")} onBlur={() => markTouched("companyName")} maxLength={LIMITS.companyName} required error={errorFor("companyName")} />
                <FormField id="roletitle" label="Title" value={values.roleTitle} onChange={update("roleTitle")} onBlur={() => markTouched("roleTitle")} maxLength={LIMITS.roleTitle} required error={errorFor("roleTitle")} />
                <FormField id="description" label="Description" multiline value={values.description} onChange={update("description")} onBlur={() => markTouched("description")} required error={errorFor("description")} />
                <FormField id="startdate" label="Start Date" type="date" value={values.startDate} onChange={update("startDate")} onBlur={() => markTouched("startDate")} required error={errorFor("startDate")} />

                {!isCurrent && (
                    <FormField id="endDate" label="End Date" type="date" value={values.endDate} onChange={update("endDate")} onBlur={() => markTouched("endDate")} required error={errorFor("endDate")} />
                )}

                <label className="manager__check">
                    <input type="checkbox" checked={isCurrent} onChange={(event) => setIsCurrent(event.target.checked)} />
                    I currently work here
                </label>

                <fieldset className="manager__group">
                    <legend>*Skills</legend>
                    <SkillsInput skills={skillList} onAdd={(skillRequest) => {
                            setSkillList((currentList) => [...currentList, skillRequest]);
                        }}
                    >
                        {renderSkills({
                            skillList: skillList,
                            isManagement: true,
                            disabled: false,
                            onRemove: (skill) => setSkillList((currentList) => currentList.filter((s) => s.name !== skill.name))
                        })}
                    </SkillsInput>
                </fieldset>

                <fieldset className="manager__group">
                    <legend>*Tasks</legend>
                    <p className="manager__hint">Add what you did for this experience. You can add more tasks later, even after submitting. Just edit the experience.</p>

                    {tasks.map((task, index) => (
                        <div key={task.key} className="add-task" role="group" aria-label={`Task ${index + 1}`}>
                            <div className="add-task__head">
                                <p className="add-task__title">Task {index + 1}</p>
                                <button type="button" className="manager__link-button" aria-label={`Remove task ${index + 1}`} onClick={() => removeTask(task.key)}>
                                    Remove task
                                </button>
                            </div>
                            <TaskDraftFields idPrefix={`${formId}-task-${task.key}`} keyPrefix={`task-${task.key}-`} draft={task} onChange={changeTask} errorFor={taskErrorFor} touch={touchTaskField} nextKey={nextKey} disabled={!isCurrent}/>
                        </div>
                    ))}

                    {taskCompletionError && <p className="manager__error" role="alert">{taskCompletionError}</p>}

                    <button type="button" className="manager__link-button" disabled={tasks.length >= MAX_TASKS} onClick={addTask}>
                        Add Task
                    </button>
                </fieldset>

                <div className="manager__actions">
                    <button type="submit" className="button button--fit" disabled={timeToMutate.isPending}>
                        {timeToMutate.isPending ? "Adding..." : "Add Experience"}
                    </button>
                    <Link to="/experiencemanager">Cancel</Link>
                </div>
            </form>
        </main>
    );
}