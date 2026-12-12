import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { useAuth } from "@clerk/react";
import { useFavourites } from "../hooks/useFavourites";

type FavouritesContextType = ReturnType<typeof useFavourites>;

const FavouritesContext = createContext<
    FavouritesContextType | undefined
>(undefined);

// Provide a new context for each user session.
export function FavouritesProvider({
    children
}: {
    children: ReactNode;
}) {
    const { sessionId } = useAuth();

    return (
        <FavouritesSessionProvider key={sessionId ?? "guest"}>
            {children}
        </FavouritesSessionProvider>
    );
}

function FavouritesSessionProvider({
    children
}: {
    children: ReactNode;
}) {
    const favourites = useFavourites();

    return (
        <FavouritesContext.Provider value={favourites}>
            {children}
        </FavouritesContext.Provider>
    );
}

export function useFavouritesContext() {
    const context = useContext(FavouritesContext);

    if (!context) {
        throw new Error(
            "useFavouritesContext must be used inside FavouritesProvider"
        );
    }

    return context;
}