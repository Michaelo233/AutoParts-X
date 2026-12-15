import { NavLink } from "react-router";
import {
    Show,
    SignInButton,
    SignUpButton,
    UserButton,
} from "@clerk/react";
import styles from './Nav.module.css';

export function Nav() {
    return(
        <nav className={styles.headerContainer}>
            <h1 className={styles.headerText}>
                Auto parts X
            </h1>
            <div className={styles.navLinks}>
                {/* Create an <a> tag that routes to the provided string value */}
                <NavLink to="/Home" end>
                    Home
                </NavLink>
                <NavLink to="/sell-services">
                   Sell Services 
                </NavLink>
                <NavLink to="/myParts">
                    My Parts
                </NavLink>
        
                <NavLink to="/add-auto-part">
                Add Auto Part
                </NavLink>
            </div>
            <div className={styles.loginLink}>
                <Show when="signed-out">
                    <SignInButton mode="modal">
                        <button type="button">Log In</button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                        <button type="button">Sign Up</button>
                    </SignUpButton>
                </Show>
                <Show when="signed-in">
                    <UserButton />
                </Show>
            </div>
        </nav>
    );
}