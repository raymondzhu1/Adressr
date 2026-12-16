import { useState, useEffect } from "react";
import { useAuthorizedMutation, useAuthorizedGet } from "../../auth/useAuthorizedGet";
import type { PreferenceDTO, PreferenceRequest } from "../../types/User/user.types";
import { FormToggle } from "../../components/FormToggle";
import { patch } from "../../client";
import { ApiError } from "../../client";

export function PreferencePanel() {
    const preferenceQuery = useAuthorizedGet<PreferenceDTO>("/api/user/preference");

    const [darkMode, setDarkMode] = useState(preferenceQuery.data?.darkMode ?? false);
    const [privateProfile, setPrivateProfile] = useState(preferenceQuery.data?.profilePrivate ?? false);
    const [error, setError] = useState<string | null>(null);

    const PREFERENCE_PATH = import.meta.env.VITE_PREFERENCE_PATH;

    const updatePreference = (variables: {preferenceRequest: PreferenceRequest}, token: string) => patch(`${PREFERENCE_PATH}`, variables.preferenceRequest, token);
    const updatePreferenceMutation = useAuthorizedMutation(updatePreference, [`${PREFERENCE_PATH}`]);

    useEffect(() => {
        if(!preferenceQuery.data){
            return;
        }

        setDarkMode(preferenceQuery.data.darkMode);
        setPrivateProfile(preferenceQuery.data.profilePrivate);
    }, [preferenceQuery.data]);

    if(preferenceQuery.isLoading) {
        return(
            <div>
                <p>Loading preferences...</p>
            </div>
        );
    }

    if(preferenceQuery.isError) {
        return(
            <div className="manager__status">
                <p>Something went wrong. Oops. Teehee.</p>
                <button type="button" className="button button--fit" onClick={() => preferenceQuery.refetch()}>Reload</button>
            </div>
        );
    }

    if(!preferenceQuery.data) {
        return(
            <p className="manager__empty">Something went wrong. Contact support about no preference loaded.</p>
        );
    }

    async function handleDarkModeChange(toggleStatus: boolean) {
        try {
            await updatePreferenceMutation.mutateAsync({ preferenceRequest: { darkMode: toggleStatus } });
            setDarkMode(toggleStatus);
        }
        catch(err) {
            if(err instanceof ApiError) {
                const first = Object.values(err.problem?.errors ?? {})[0]?.[0];
                setError(first ?? err.message);
            }
        }
    }

    async function handlePrivateProfileChange(toggleStatus: boolean) {
        try {
            await updatePreferenceMutation.mutateAsync({ preferenceRequest: { profilePrivate: toggleStatus } });
            setPrivateProfile(toggleStatus);
        }
        catch(err) {
            if(err instanceof ApiError) {
                const first = Object.values(err.problem?.errors ?? {})[0]?.[0];
                setError(first ?? err.message);
            }
        }
    }

    return(
        <div className="setting__details">
            <h2 className="setting__name">User Preferences</h2>
            {error && <p className="manager__error" role="alert">{error}</p>}
            <div className="toggle-area">
                <FormToggle id="darkmode-toggle" label="Dark Mode" toggleState={darkMode} onChange={handleDarkModeChange} disabled={updatePreferenceMutation.isPending} />
                <FormToggle id="privateprofile-toggle" label="Private Profile" toggleState={privateProfile} onChange={handlePrivateProfileChange} disabled={updatePreferenceMutation.isPending} />
            </div>
        </div>
    );
}