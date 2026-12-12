import React from 'react';
import { SignInButton, SignUpButton, useUser } from '@clerk/react';
import type { Part, User } from '../types/UserParts';
import styles from '../components/parts/my-parts/MyParts.module.css';
import { PartCard } from '../components/parts/my-parts/PartCard';

interface MyPartsProps {
  user: User | null;
  loading: boolean;
  onRemovePart: (userName: string, partId: string) => Promise<boolean>;
  onToggleSale: (userName: string, partId: string, isForSale: boolean) => Promise<boolean>;
  onUpdatePrice: (part: Part, price: number) => Promise<boolean>;
  error: string | null;
}

export const MyParts: React.FC<MyPartsProps> = ({
  user,
  loading,
  onRemovePart,
  onToggleSale,
  onUpdatePrice,
  error,
}) => {
  const { user: clerkUser, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <section className={styles.container}>
        <h1 className={styles.title}>My Parts</h1>
        <p className={styles.emptyMessage} role="status">Checking your account...</p>
      </section>
    );
  }

  if (!clerkUser) {
    return (
      <section className={styles.container}>
        <div className={styles.accessPrompt}>
          <div className={styles.accessIcon} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M7 10V7a5 5 0 0 1 10 0v3"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <rect
                x="4.5"
                y="10"
                width="15"
                height="11"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M12 14v3"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <p className={styles.accessEyebrow}>MEMBER AREA</p>
          <h1 className={styles.accessTitle}>Your parts, all in one place</h1>
          <p className={styles.accessCopy}>
            Sign in to view and manage the parts linked to your account. New to
            Auto Parts X? Create an account to get started.
          </p>
          <div className={styles.accessActions}>
            <SignInButton mode="modal">
              <button type="button" className={styles.accessSignIn}>
                Sign In
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button type="button" className={styles.accessSignUp}>
                Create an Account
              </button>
            </SignUpButton>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.container}>
      <h1 className={styles.title}>My Parts</h1>

      {error && <p className={styles.emptyMessage} role="alert">{error}</p>}

      {loading && <p className={styles.emptyMessage}>Loading your parts...</p>}

      {!loading && !user && !error && (
        <p className={styles.emptyMessage}>Your parts could not be loaded.</p>
      )}

      {!loading && user && (
        <>
          <p className={styles.owner}>Owner: {user.userName}</p>

          {user.partsOwned.length === 0 ? (
            <p className={styles.emptyMessage}>No parts available.</p>
          ) : (
            <div className={styles.grid}>
              {user.partsOwned.map((part) => (
                <PartCard
                  key={part.partId}
                  part={part}
                  userName={user.userName}
                  onRemoveClick={onRemovePart}
                  onToggleSale={onToggleSale}
                  onUpdatePrice={onUpdatePrice}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
};
