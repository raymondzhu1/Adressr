import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { get } from "../client";
import { useAuth } from "./AuthContext";

//This makes use of Tanstack Query for the AbortSignal it gives us without us needing to keep track of an AbortController.
export function useAuthorizedGet<T>(path: string | null) {
    const { token } = useAuth();

    return useQuery({
        queryKey: ["authorized", path],
        queryFn: ({ signal }) => get<T>(path!, token!, signal),
        enabled: token !== null && path !== null
    });
}

export function usePublicGet<T>(path: string | null) {
    const { token } = useAuth();
    const isTokenAvailable = token ?? undefined;

    return useQuery({
        queryKey: ["public", path],
        queryFn: ({ signal }) => get<T>(path!, isTokenAvailable, signal),
        enabled: path !== null
    });
}

export function useAuthorizedMutation<TVariables, TResult = unknown>(sendMethod: (variables: TVariables, token: string) => Promise<TResult>, invalidatePaths: string[]) {
    const { token } = useAuth();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (variables: TVariables) => sendMethod(variables, token!),
        onSuccess: () => Promise.all(invalidatePaths.map((path) => queryClient.invalidateQueries({ queryKey: ["authorized", path] })))
    });
}