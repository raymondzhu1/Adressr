import { createBrowserRouter } from "react-router";
import { Login } from "./views/auth/Login";
import { Register } from "./views/auth/Register";
import { HomePage } from "./views/home/HomePage";
import { AppLayout } from "./AppLayout";
import { RequireAuth } from "./auth/RequireAuth";
import { ExperienceManager } from "./views/experience/ExperienceManager";
import { AddExperiencePage } from "./views/experience/AddExperiencePage";
import { ProfilePage } from "./views/profile/ProfilePage";
import { Settings } from "./views/settings/Settings";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <AppLayout />,
        //errorElement: Fill error handling stuff here.
        children: [
            { index: true, element: <HomePage />},
            { path: "login", element: <Login />},
            { path: "register", element: <Register />},
            { path: "profile/:username", element: <ProfilePage />},
            {
                element: <RequireAuth />,
                children: [
                    { path: "experiencemanager", element: <ExperienceManager />},
                    { path: "experiencemanager/add", element: <AddExperiencePage />},
                    { path: "setting", element: <Settings />}
                ]
            }
        ]
    }
]);