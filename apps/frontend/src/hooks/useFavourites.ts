import { useAuth } from "@clerk/react";
import { useEffect, useState } from "react";
import { favouriteService } from "../services/favouriteService";
import type { FavouriteParts } from "../../../../shared/types/FavoriteParts";

export const useFavourites = () => {

    const { getToken, isSignedIn, isLoaded, userId } = useAuth();

    const [favourites, setFavourites] =
        useState<FavouriteParts[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    // GET - Retrieve the user's favourites
    useEffect(() => {
        let cancelled = false;

        setFavourites([]);
        setError(null);

        const loadFavourites = async () => {

            if (!isLoaded || !isSignedIn) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);

                const token = await getToken();

                if (!token) {
                    throw new Error("Missing session token.");
                }

                const data =
                    await favouriteService.getAllFavourites(token);

                if (!cancelled) {
                    setFavourites(data);
                }

            } catch (error) {

                if (!cancelled) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load favourites."
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadFavourites();

        return () => {
            cancelled = true;
        };

    }, [getToken, isSignedIn, isLoaded, userId]);

    // Check whether a product is already saved
    const isFavourite = (listingId: number): boolean => {

        return Boolean(isSignedIn) && favourites.some(
            favourite => favourite.listingId === listingId
        );
    };

    // POST or DELETE - Add or remove a favourite
    const toggleFavourite = async (
        listingId: number
    ): Promise<void> => {

        if (!isLoaded || !isSignedIn || loading) {
            return;
        }

        try {
            setLoading(true);
            setError(null);

            if (!Number.isSafeInteger(listingId) || listingId <= 0) {
                throw new Error("Invalid listing ID.");
            }

            const token = await getToken();

            if (!token) {
                throw new Error("Missing session token.");
            }

            if (isFavourite(listingId)) {

                // Remove favourite
                await favouriteService.removeFavourite(
                    token,
                    listingId
                );

                setFavourites(previous =>
                    previous.filter(
                        item => item.listingId !== listingId
                    )
                );

            } else {

                // Add favourite
                const favourite =
                    await favouriteService.addFavourite(
                        token,
                        listingId
                    );

                setFavourites(previous => [
                    ...previous,
                    favourite
                ]);
            }

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to update favourites."
            );

        } finally {
            setLoading(false);
        }
    };

    return {
        favourites: isSignedIn ? favourites : [],
        isFavourite,
        toggleFavourite,
        loading,
        error,
        isSignedIn
    };
};