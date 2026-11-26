export interface DashboardTaskMiniResponse {
    workTaskID: number;
    description: string;
    isDone: boolean;
    subTasks: DashboardSubTaskResponse[];
}

export interface DashboardExpTaskResponse {
    experienceID: number;
    companyName: string;
    roleTitle: string;
    isExported: boolean;
    openTaskCount: number;
    tasks: DashboardTaskMiniResponse[];
}

export interface DashboardSubTaskResponse {
    workTaskID: number;
    description: string;
    isDone: boolean;
}

export interface WorkTaskResponse extends DashboardTaskMiniResponse {
    creationDate: string;
    completedDate: string | null;
    subTasks: WorkTaskResponse[];
}

export interface CreateWorkTaskRequest {
    description: string;
    isDone: boolean;
    completedDate: string | null;
    subTasks: CreateSubTask[];
}

export interface CreateSubTask {
    description: string;
    isDone: boolean;
    completedDate: string | null;
}

export interface UpdateTaskCompletionRequest {
    isDone: boolean;
}