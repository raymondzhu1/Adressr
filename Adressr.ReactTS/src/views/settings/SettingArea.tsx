import type { ReactNode } from "react";

interface SettingAreaProps {
    children: ReactNode;
}

export function SettingArea({ children }: SettingAreaProps) {
    //Area for all setting panels to use.
    return(
        <main className="setting__area">
            {children}
        </main>
    );
}