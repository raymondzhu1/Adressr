import { Link } from "react-router";
import { SearchBox } from "./components/SearchBox";
import { UserWidgetHeader } from "./components/user/UserWidgetHeader";

export function AdressrHeader() {
    return(
        <header className="site-header">
            <div className="site-header__inner">
                <Link to="/" className="site-header__brand">Adressr</Link>
                
                <div className="site-header__search">
                    <SearchBox />
                </div>

                <UserWidgetHeader />
            </div>
        </header>
    );
}