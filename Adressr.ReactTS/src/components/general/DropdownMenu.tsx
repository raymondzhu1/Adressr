import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import "./Dropdown.css"

interface DropdownMenuProps{
    menuName: ReactNode;
    children: ReactNode;
}

interface DropdownMenuContextValue {
    close: () => void;
}

const DropdownMenuContext = createContext<DropdownMenuContextValue | null>(null);

export function DropdownMenu({ menuName, children }: DropdownMenuProps) {
    const [isOpen, setIsOpen] = useState(false);

    const dropdownRef = useRef<HTMLDivElement>(null);

    const toggleDropdown = () => { setIsOpen(current => !current) };
    const closeDropdown = () => {
        setIsOpen(false);
    }

    useEffect(() => {
        if(!isOpen) {
            return;
        }

        const handleClickOutsideMenu = (event: MouseEvent) => {
            if(dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                closeDropdown();
            }
        };

        document.addEventListener("mousedown", handleClickOutsideMenu);

        return () => {
            document.removeEventListener("mousedown", handleClickOutsideMenu);
        };
    }, [isOpen]);

    return(
        <DropdownMenuContext.Provider value={{ close: closeDropdown }}>
            <div ref={dropdownRef} className="dropdown">
                <button type="button" className="button dropdown__button" onClick={toggleDropdown}>
                    {menuName}
                </button>

                {isOpen && (
                    <ul className="dropdown__content">
                        {children}
                    </ul>
                )}
            </div>
        </DropdownMenuContext.Provider>
    );
}

export function useDropdownMenu() {
    const context = useContext(DropdownMenuContext);
    if(!context) {
        throw new Error("useDropdownMenu must be used within a Dropdown element.");
    }
    return context;
}