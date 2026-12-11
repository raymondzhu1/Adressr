import { useNavigate } from "react-router";
import { DropdownMenu } from "../general/DropdownMenu";
import { DropdownMenuItem } from "../general/DropdownMenuItem";
import { useAuth } from "../../auth/AuthContext";

export function UserWidgetHeader() {
    const { username, isAuthenticated, signOut } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        signOut();
        navigate("/", {replace: true});
    };

    const handleLogin = () => {
        navigate("/login");
    }

    return(
        <div className="site-header__action">
            <DropdownMenu menuName={username ? username : "Guest"}>
                {isAuthenticated ? (
                    <>
                        {username && (
                            <DropdownMenuItem type="link" destination={`/profile/${username}`}>
                                Profile
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuItem type="link" destination="/experiencemanager">
                            Experience Manager
                        </DropdownMenuItem>
                        <DropdownMenuItem type="link" destination="/setting">
                            Settings
                        </DropdownMenuItem>
                        <DropdownMenuItem type="button" onClick={handleLogout}>
                            Logout
                        </DropdownMenuItem>
                    </>
                ) : (
                    <DropdownMenuItem type="button" onClick={handleLogin}>
                        Login
                    </DropdownMenuItem>
                )}
            </DropdownMenu>
        </div>
    );
}