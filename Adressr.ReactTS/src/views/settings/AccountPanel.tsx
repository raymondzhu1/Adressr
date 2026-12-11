import { useAuthorizedGet } from "../../auth/useAuthorizedGet";
import type { UserDetailsDTO } from "../../types/User/user.types";
import { SettingsDetailEntry } from "../../components/SettingsDetailEntry";

export function AccountPanel() {
    const userDetailQuery = useAuthorizedGet<UserDetailsDTO>("/api/user/userdetails");

    if(userDetailQuery.isLoading) {
        return(
            <div>
                <p>Loading account details...</p>
            </div>
        );
    }

    if(userDetailQuery.isError) {
        return(
            <div className="manager__status">
                <p>Something went wrong. Oops. Teehee.</p>
                <button type="button" className="button button--fit" onClick={() => userDetailQuery.refetch()}>Reload</button>
            </div>
        );
    }

    if(!userDetailQuery.data) {
        return(
            <p className="manager__empty">Something went wrong. Contact support about no account details loaded.</p>
        );
    }

    return(
        <div className="setting__details">
            <h2 className="setting__name">Account Details</h2>
            <div className="user-details">
                <SettingsDetailEntry label="Email Address: " content={userDetailQuery.data.email} />
                <SettingsDetailEntry label="Name: " content={userDetailQuery.data.name} />
                {/* Add Profile Pic Edit stuff here */}
            </div>
        </div>
    );
}