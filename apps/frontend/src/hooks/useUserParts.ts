import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/react';
import type { Part, User } from '../types/UserParts';
import { userPartService } from '../services/userPartService';
import { productService } from '../services/productService';

const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error ? error.message : fallback;

export function useUserParts() {
  const { user: clerkUser, isLoaded: isClerkLoaded } = useUser();
  const { getToken } = useAuth();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isClerkLoaded) return;

    let ignore = false;

    async function loadCurrentUser() {
      setCurrentUser(null);
      setError(null);
      setLoading(true);

      if (!clerkUser) {
        setLoading(false);
        return;
      }

      try {
        const signedInUser = await userPartService.getCurrentUser(getToken);
        if (!ignore) setCurrentUser(signedInUser);
      } catch (loadError) {
        if (!ignore) {
          setError(getErrorMessage(loadError, 'Unable to load your profile.'));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadCurrentUser();

    return () => {
      ignore = true;
    };
  }, [clerkUser, getToken, isClerkLoaded]);

  const handleAddPart = async (newPart: Part): Promise<boolean> => {
    setError(null);

    if (!currentUser) {
      setError('Sign in to manage your parts.');
      return false;
    }

    try {
      const updatedUser = await userPartService.addPartToUser(newPart, getToken);
      setCurrentUser(updatedUser);
      return true;
    } catch (addError) {
      setError(getErrorMessage(addError, 'Unable to add part.'));
      return false;
    }
  };

  const handleRemovePart = async (
    _userName: string,
    partIdToRemove: string
  ): Promise<boolean> => {
    setError(null);

    try {
      const updatedUser = await userPartService.removePartFromUser(
        partIdToRemove,
        getToken
      );
      setCurrentUser(updatedUser);
      return true;
    } catch (removeError) {
      setError(getErrorMessage(removeError, 'Unable to remove part.'));
      return false;
    }
  };

  const handleToggleForSale = async (
    _userName: string,
    partId: string,
    isForSale: boolean
  ): Promise<boolean> => {
    setError(null);

    try {
      const updatedUser = await userPartService.togglePartSaleStatus(
        partId,
        isForSale,
        getToken
      );
      setCurrentUser(updatedUser);
      return true;
    } catch (toggleError) {
      setError(getErrorMessage(toggleError, 'Unable to update sale status.'));
      return false;
    }
  };

  const handleUpdatePrice = async (
    part: Part,
    price: number
  ): Promise<boolean> => {
    setError(null);

    try {
      const updatedPart = await productService.updateProductPrice(
        part,
        price,
        getToken
      );

      if (!updatedPart) {
        setError('Product not found.');
        return false;
      }

      setCurrentUser((current) =>
        current
          ? {
              ...current,
              partsOwned: current.partsOwned.map((ownedPart) =>
                ownedPart.id === updatedPart.id ? updatedPart : ownedPart
              ),
            }
          : current
      );
      return true;
    } catch (updateError) {
      setError(getErrorMessage(updateError, 'Unable to update price.'));
      return false;
    }
  };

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
