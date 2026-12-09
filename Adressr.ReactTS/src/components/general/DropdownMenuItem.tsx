import { type ReactNode } from "react";
import { Link } from "react-router";
import { useDropdownMenu } from "./DropdownMenu";

type DropdownMenuItemProps =
    | {
        type: "link";
        destination: string;
        children: ReactNode;
    }
    | {
        type: "button";
        onClick: () => void;
        children: ReactNode;
    };


export function DropdownMenuItem(props: DropdownMenuItemProps) {
    const { close } = useDropdownMenu();

    return(
        <li className="dropdown__content-item">
            {props.type === "link" ? (
                <Link className="dropdown__content-link" to={props.destination} onClick={close}>
                    {props.children}
                </Link>
            ) : (
                <button type="button" className="dropdown__content-button" onClick={() => {
                    props.onClick();
                    close();
                }}>
                    {props.children}
                </button>
            )}
        </li>
    );
}