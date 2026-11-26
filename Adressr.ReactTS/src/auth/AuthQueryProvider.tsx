import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { ApiError } from "../client";
import { useAuth } from "./AuthContext";

export function AuthQueryProvider({ children }: {children: ReactNode}){
    const { token, signOut } = useAuth();

    const [queryClient] = useState(() => 
        {
            const handleUnauthorized = (error: Error) => {
                if(error instanceof ApiError && error.status === 401){
                    // Probably want to handle this differently and not just sign 'em out.
                    // Placeholder for now before deciding what to do with this troublemaker.
                    signOut();
                }
            };
            return new QueryClient({
                queryCache: new QueryCache({ onError: handleUnauthorized }),
                mutationCache: new MutationCache({ onError: handleUnauthorized }),
                defaultOptions: {
                    queries: {
                        retry: (failureCount, error) =>
                            failureCount < 2 && !(error instanceof ApiError && error.status < 500)
                    }
                }
            })
        }
    );

    useEffect(() => {
        if(token === null){
            queryClient.clear();
        }
    }, [token, queryClient]);

    return(
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
}