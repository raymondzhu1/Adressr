import type { ProblemDetails } from "../types/Error/problem.type";

export function toFieldErrors<TField extends string>(problem: ProblemDetails | null): Partial<Record<TField, string>> {
    const result: Partial<Record<string, string>> = {};
    for(const [key, messages] of Object.entries(problem?.errors ?? {})) {
        result[key.charAt(0).toLowerCase() + key.slice(1)] = messages[0];
    }
    return result as Partial<Record<TField, string>>;
}