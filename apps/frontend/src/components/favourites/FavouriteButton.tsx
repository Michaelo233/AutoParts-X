import { Show, SignInButton } from "@clerk/react";
import styles from "./FavouriteButton.module.css";

interface FavouriteButtonProps {
    isFavourite: boolean;
    loading: boolean;
    onToggle: () => Promise<void>;
}

export function FavouriteButton({
    isFavourite,
    loading,
    onToggle
}: FavouriteButtonProps) {

    return (
        <>
            <Show when="signed-in">
                <button
                    type="button"
                    className={styles.favouriteButton}
                    disabled={loading}
                    aria-pressed={isFavourite}
                    aria-label={
                        isFavourite
                            ? "Remove from favourites"
                            : "Add to favourites"
                    }
                    onClick={() => void onToggle()}
                >
                    {isFavourite ? "★" : "☆"}
                </button>
            </Show>

            <Show when="signed-out">
                <SignInButton mode="modal">
                    <button
                        type="button"
                        className={styles.favouriteButton}
                        aria-label="Sign in to save favourites"
                    >
                        ☆
                    </button>
                </SignInButton>
            </Show>
        </>
    );
}