import { useCallback, createContext, useContext, useState, type ReactNode, useMemo } from "react";
import { readUsername } from "./token";

const TOKEN_KEY = "adressr_token";

interface AuthContextValue {
    token: string | null;
    username: string | null;
    isAuthenticated: boolean;
    signIn: (token: string) => void;
    signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
    const username = useMemo(() => (token ? readUsername(token) : null), [token]);

    const signIn = useCallback((newToken: string) => {
        localStorage.setItem(TOKEN_KEY, newToken);
        setToken(newToken);
    }, []);

    const signOut = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
    }, []);

    return (
        <AuthContext value={{ token, username, isAuthenticated: token !== null, signIn, signOut }}>
            {children}
        </AuthContext>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if(!context) {
        throw new Error("useAuth must be used inside an AuthProvider");
    }
    return context;
}