import { useState } from "react";
import { PreferencePanel } from "./PreferencePanel";
import { AccountPanel } from "./AccountPanel";
import { SettingArea } from "./SettingArea";
import { useAuth } from "../../auth/AuthContext";
import "./Settings.css";

type AvailableMenuItems = | "preferences" | "account";

export function Settings() {
    const { isAuthenticated } = useAuth();

    const [currentMenuItem, setCurrentMenuItem] = useState<AvailableMenuItems>("account");

    return(
        <div className="setting">
            <h1 className="setting__title">Account Settings</h1>
            {isAuthenticated && (
                <div className="setting__content">
                    <aside className="setting__side-menu">
                        <button className={`setting__menu-button ${currentMenuItem === "account" ? "setting__menu-button--selected" : ""}`} onClick={() => setCurrentMenuItem("account")}>
                            Account Details
                        </button>
                        <button className={`setting__menu-button ${currentMenuItem === "preferences" ? "setting__menu-button--selected" : ""}`} onClick={() => setCurrentMenuItem("preferences")}>
                            Preference
                        </button>
                    </aside>
                    <SettingArea>
                        {currentMenuItem === "account" && <AccountPanel />}
                        {currentMenuItem === "preferences" && <PreferencePanel />}
                    </SettingArea>
                </div>
            )}
        </div>
    );
}