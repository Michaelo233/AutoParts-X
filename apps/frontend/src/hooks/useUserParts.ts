import { useEffect, useState } from 'react';
import { useUser } from '@clerk/react';
import type { Part, User } from '../types/UserParts';
import { userPartService } from '../services/userPartService';
import { userPartRepository } from '../repositories/userPartRepository';
import { productService } from '../services/productService';

// Utility function to extract error messages from unknown error types
/* This function checks if the error is an instance of the Error class
 and returns its message. If not, it returns a fallback message provided 
 as an argument.*/
const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error ? error.message : fallback;

// Custom React hook to manage user parts state and actions
/* This hook encapsulates the logic for fetching users, managing the current
 user, and handling part-related actions such as adding, removing, and toggling
 sale status. It also manages loading and error states. */
export function useUserParts() {
  const { user: clerkUser, isLoaded: isClerkLoaded } = useUser();
  const clerkUserName =
    clerkUser?.fullName?.trim() || clerkUser?.username?.trim() || '';
  const normalizedClerkUserName = clerkUserName.toLowerCase();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isClerkLoaded) return;

    let ignore = false;
    const syncCurrentUser = (nextUsers: User[]) => {
      const matchingUsers = nextUsers.filter(
        (user) => user.userName.trim().toLowerCase() === normalizedClerkUserName
      );

      if (matchingUsers.length > 1) {
        setCurrentUser(null);
        setError('Multiple users have this name. Use a unique name for your Clerk account.');
        return;
      }

      setCurrentUser(matchingUsers[0] ?? null);
      if (matchingUsers.length === 1) {
        setError(null);
      }
    };

    async function loadUsers() {
      setCurrentUser(null);
      setError(null);
      setLoading(true);

      if (!clerkUser) {
        setLoading(false);
        return;
      }

      if (!clerkUserName) {
        setError('Your Clerk account needs a unique name to view your parts.');
        setLoading(false);
        return;
      }

      try {
        const loadedUsers = await userPartService.getAllUsers();
        if (ignore) return;

        const matchingUsers = loadedUsers.filter(
          (user) => user.userName.trim().toLowerCase() === normalizedClerkUserName
        );

        if (matchingUsers.length > 1) {
          setError('Multiple users have this name. Use a unique name for your Clerk account.');
          return;
        }

        const signedInUser =
          matchingUsers[0] ??
          (await userPartService.addUserIfMissing(clerkUserName));
        if (ignore) return;
        setCurrentUser(signedInUser);
      } catch (loadError) {
        if (!ignore) {
          setError(getErrorMessage(loadError, 'Unable to load users.'));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadUsers();

    const unsubscribe =
      clerkUser && clerkUserName
        ? userPartRepository.subscribe(() => {
            if (ignore) return;
            syncCurrentUser(userPartRepository.getUsers());
          })
        : () => undefined;

    return () => {
      ignore = true;
      unsubscribe();
    };
  }, [clerkUser, clerkUserName, isClerkLoaded, normalizedClerkUserName]);

  // Function to refresh the list of users and update the current user state
  /* This function fetches the latest list of users from the userPartService
  and updates the state accordingly. It also allows for selecting a specific
  updated user as the current user if needed. */
  const refreshUsers = async (
    updatedUser: User,
    selectUpdatedUser = false
  ): Promise<void> => {
    await userPartService.getAllUsers();

    setCurrentUser((current) =>
      selectUpdatedUser || updatedUser.userId === current?.userId
        ? updatedUser
        : current
    );
  };

  // Function to handle adding a new part to the current user
  /* This function attempts to add a new part to the current user's partsOwned list.
  It calls the userPartService to perform the addition and refreshes the users state
  upon success. It also handles errors and updates the error state accordingly. */
  const handleAddPart = async (newPart: Part): Promise<boolean> => {
    setError(null);

    if (!currentUser) {
      setError('Sign in to manage your parts.');
      return false;
    }

    try {
      const updatedUser = await userPartService.addPartToUser(
        newPart.userName ?? currentUser.userName,
        newPart
      );

      await refreshUsers(updatedUser, true);
      return true;
    } catch (addError) {
      setError(getErrorMessage(addError, 'Unable to add part.'));
      return false;
    }
  };

  // Function to handle removing a part from the current user
  /* This function attempts to remove a part from the current user's partsOwned list.
  It calls the userPartService to perform the removal and refreshes the users state
  upon success. It also handles errors and updates the error state accordingly. */
  const handleRemovePart = async (
    userName: string,
    partIdToRemove: string
  ): Promise<boolean> => {
    setError(null);

    try {
      const updatedUser = await userPartService.removePartFromUser(
        userName,
        partIdToRemove
      );

      await refreshUsers(updatedUser);
      return true;
    } catch (removeError) {
      setError(getErrorMessage(removeError, 'Unable to remove part.'));
      return false;
    }
  };

  // Function to handle toggling the sale status of a part for the current user
  /* This function attempts to toggle the sale status of a part for the current user.
  It calls the userPartService to perform the toggle and refreshes the users state
  upon success. It also handles errors and updates the error state accordingly. */
  const handleToggleForSale = async (
    userName: string,
    partId: string,
    isForSale: boolean
  ): Promise<boolean> => {
    setError(null);

    try {
      const updatedUser = await userPartService.togglePartSaleStatus(
        userName,
        partId,
        isForSale
      );

      await refreshUsers(updatedUser);
      return true;
    } catch (toggleError) {
      setError(
        getErrorMessage(toggleError, 'Unable to update sale status.')
      );
      return false;
    }
  };

  // Sprint 4: Update product price through the backend API
  const handleUpdatePrice = async (
    part: Part,
    price: number
  ): Promise<boolean> => {
    setError(null);

    try {
      const updatedPart = await productService.updateProductPrice(
        part,
        price
      );

      if (!updatedPart) {
        setError('Product not found.');
        return false;
      }

      const updatedUsers = await userPartService.getAllUsers();

      const matchingUsers = updatedUsers.filter(
        (user) => user.userName.trim().toLowerCase() === normalizedClerkUserName
      );
      if (matchingUsers.length > 1) {
        setCurrentUser(null);
        setError('Multiple users have this name. Use a unique name for your Clerk account.');
        return false;
      }
      setCurrentUser(matchingUsers[0] ?? null);

      return true;
    } catch (updateError) {
      setError(
        getErrorMessage(updateError, 'Unable to update price.')
      );
      return false;
    }
  };

  // Return the state and action handlers from the hook
  return {
    currentUser,
    loading,
    error,
    handleAddPart,
    handleRemovePart,
    handleToggleForSale,
    handleUpdatePrice,
  };
}