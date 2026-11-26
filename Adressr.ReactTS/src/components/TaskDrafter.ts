import type { CreateWorkTaskRequest, CreateSubTask } from "../types/Task/task.types";

export const MAX_DESCRIPTION_LENGTH = 1000;
export const MAX_SUBTASKS = 20;
export const MAX_TASKS = 50;

export interface SubTaskDraft {
    key: number;
    description: string;
    isDone: boolean;
    completedDate: string;
}

export interface WorkTaskDraft {
    key: number;
    description: string;
    isDone: boolean;
    completedDate: string;
    subTasks: SubTaskDraft[];
}

export type Errors = Record<string, string>;

type SubTaskFields = Pick<SubTaskDraft, "description" | "isDone" | "completedDate">;

export interface DateBounds {
    startDate: string;
    endDate: string | null;
}

export const newDraft = (key: number): WorkTaskDraft => ({ key, description: "", isDone: false, completedDate: "", subTasks: [] });

export const isTaskOpen = (task: WorkTaskDraft) => task.subTasks.length > 0 ? task.subTasks.some((sub) => !sub.isDone) : !task.isDone; //Checks if any subtasks is still not done. Returns true if it is. If no subtasks, checks the task isDone state.

export const subTaskToRequest = (subFields: SubTaskFields): CreateSubTask => ({
    description: subFields.description.trim(),
    isDone: subFields.isDone,
    completedDate: subFields.isDone && subFields.completedDate ? new Date(subFields.completedDate).toISOString() : null
});

function checkCompletedDate(isDone: boolean, date: string, bounds: DateBounds, key: string, errors: Errors) {
    if(!isDone || !date) {
        console.log("GOT HERE");
        if(!date && isDone) {
            console.log("GOT HERE 2");
            errors[key] = "Please enter a valid date and time for this completed task.";
        }
        return;
    }
    // const MY_ORIGINS = import.meta.env.VITE_MY_REGION;
    // const today = () => new Date().toLocaleDateString(`${MY_ORIGINS}`);
    // const start = bounds.startDate.slice(0, 10);
    // console.log(start);
    // console.log(`Bound Start Date: ${bounds.startDate}`);
    // console.log(new Date(bounds.startDate).toISOString());
    // const dateFormatted = new Date(date).toLocaleDateString(`${MY_ORIGINS}`); //new Date(date) converts date to UTC timezone then toLocale converts it to my timezone. Causes the day to shift -1. Fix this.
    const dateInDateFormat = new Date(date);
    // const dateChosenUTC = new Date(date).toISOString();
    // const startDateUTC = new Date(bounds.startDate).toISOString();
    // const endDateUTC = bounds.endDate ? new Date(bounds.endDate).toISOString() : null;
    // console.log(`Date: ${date}`); 
    // console.log(new Date(date).toISOString());
    // console.log(`Date Formatted: ${dateFormatted}`);
    // console.log(`Today's Date: ${today()}`);
    // console.log(`Date Comparison selected formatted: ${new Date(date)}`);
    // console.log(`Date Comparison today formatted: ${new Date()}`);
    // console.log(`Bound End Date: ${bounds.endDate}`);
    // console.log(`Date Chosen UTC: ${dateChosenUTC}`);
    // console.log(`Start Date UTC: ${startDateUTC}`);
    // console.log(`End Date UTC: ${endDateUTC}`);

    if(dateInDateFormat > new Date()) {
        errors[key] = "A completion date can't be in the future.";
    }
    else if(bounds.startDate && date < bounds.startDate) {
        errors[key] = "A task can't be completed before the experience even started.";
    }
    else if(bounds.endDate && date > bounds.endDate) {
        errors[key] = "A task can't be after the experience already ended.";
    }
}

export function validateDrafts(draft: WorkTaskDraft, bounds: DateBounds, prefix = ""): Errors {
    const errors: Errors = {};
    const description = draft.description.trim();

    if(!description) {
        errors[`${prefix}description`] = "Please enter a description for the task.";
    }
    else if(description.length > MAX_DESCRIPTION_LENGTH) {
        errors[`${prefix}description`] = `Keep it to ${MAX_DESCRIPTION_LENGTH} number of characters or less.`;
    }

    if(draft.subTasks.length === 0) {
        checkCompletedDate(draft.isDone, draft.completedDate, bounds, `${prefix}completedDate`, errors);
    }

    for(const subTask of draft.subTasks) {
        Object.assign(errors, validateSubTask(subTask, bounds, `${prefix}sub-${subTask.key}`)); //Even tho subTask is type SubTaskDraft it's fine because all the props of SubTaskFields is in SubTaskDraft. Thanks TypeScript.
    }
    return errors;
}

export function validateSubTask(subFields: SubTaskFields, bounds: DateBounds, key: string): Errors {
    const errors: Errors = {};
    const text = subFields.description.trim();

    if(!text) {
        errors[key] = "Enter a description for this subtask.";
    }
    else if(text.length > MAX_DESCRIPTION_LENGTH) {
        errors[key] = `Keep the subtask's description to ${MAX_DESCRIPTION_LENGTH} characters or less.`;
    }

    checkCompletedDate(subFields.isDone, subFields.completedDate, bounds, `${key}-date`, errors);
    return errors;
}

export function draftToRequest(draft: WorkTaskDraft): CreateWorkTaskRequest {
    const hasSubTasks = draft.subTasks.length > 0;

    return {
        description: draft.description.trim(),
        isDone: hasSubTasks ? false : draft.isDone, //backend will figure out isDone by subTasks, no need to check it here. Extra work.
        completedDate: !hasSubTasks && draft.isDone && draft.completedDate ? new Date(draft.completedDate).toISOString() : null,
        subTasks: draft.subTasks.map(subTaskToRequest)
    };
}