import { useParams } from "react-router";
import { usePublicGet } from "../../auth/useAuthorizedGet";
import type { ProfileResponse } from "../../types/Profile/profile.types";
import { ExperienceList } from "../../components/ExperienceList";

type UserParams = {
    username: string;
}

export function ProfilePage() {
    const { username } = useParams<UserParams>();

    if(!username) {
        //return 404 here.
        return <span>Nothing here.</span>;
    }
    
    const query = usePublicGet<ProfileResponse>(`/api/user/profile/${encodeURIComponent(username)}`);

    function renderBody() {
        if(!query.data) {
            return <p>Nothing here.</p>;
        }
        return <ExperienceList experiences={query.data.experience} variant="noinputfull" />;
    }

    return(
        <main className="profile">
            {renderBody()}
        </main>
    );
}