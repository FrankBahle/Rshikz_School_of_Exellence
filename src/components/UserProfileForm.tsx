import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';

import {
  getUserProfile,
  saveUserProfile,
} from '../services/userService';

import StudentApplicationForm from './StudentApplicationForm';

interface UserProfileFormProps {
  user: User;
  programmeId?: string | null;
}

export default function UserProfileForm({
  user,
  programmeId,
}: UserProfileFormProps) {
  const [fullName, setFullName] = useState('');
  const [savedFullName, setSavedFullName] = useState('');
  const [profileExists, setProfileExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // ==========================================
  // LOAD EXISTING PROFILE
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    getUserProfile(user.uid)
      .then((profile) => {
        if (cancelled) return;

        if (profile) {
          setFullName(profile.fullName);
          setSavedFullName(profile.fullName);
          setProfileExists(true);
        }
      })
      .catch(() => {
        if (cancelled) return;

        setLoadFailed(true);
        setError(
          'Unable to load your profile. Please try again.',
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user.uid, attempt]);

  // ==========================================
  // SAVE OR UPDATE PROFILE
  // ==========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError('');
    setMessage('');

    const name = fullName.trim();

    if (!name || name.length > 120) {
      setError('Please enter a valid full name.');
      return;
    }

    setSaving(true);

    try {
      await saveUserProfile(user, name);

      setFullName(name);
      setSavedFullName(name);
      setProfileExists(true);

      setMessage(
        'Your profile has been saved successfully.',
      );
    } catch {
      setError(
        'Unable to save your profile. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // LOADING AND ERROR STATES
  // ==========================================

  if (loading) {
    return (
      <p role="status">
        Loading your profile...
      </p>
    );
  }

  if (loadFailed) {
    return (
      <div className="auth-profile">

        <p className="auth-error" role="alert">
          {error}
        </p>

        <button
          type="button"
          className="auth-secondary"
          onClick={() => {
            setLoading(true);
            setLoadFailed(false);
            setError('');
            setAttempt(
              (previous) => previous + 1,
            );
          }}
        >
          Try again
        </button>

      </div>
    );
  }

  // ==========================================
  // PERSONAL PROFILE AND APPLICATIONS
  // ==========================================

  return (
    <>
      <section className="auth-profile">

        <h2>
          {profileExists
            ? 'Personal details.'
            : 'Complete your profile.'}
        </h2>

        <p className="auth-description">
          {profileExists
            ? 'Manage your personal information.'
            : 'Complete your personal details before applying for a programme.'}
        </p>

        <form onSubmit={handleSubmit}>

          <label htmlFor="profile-full-name">
            Full name
          </label>

          <input
            id="profile-full-name"
            type="text"
            autoComplete="name"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(event) =>
              setFullName(event.target.value)
            }
            maxLength={120}
            disabled={saving}
            required
          />

          <label htmlFor="profile-email">
            Verified email address
          </label>

          <input
            id="profile-email"
            type="email"
            value={user.email ?? ''}
            readOnly
          />

          <button
            type="submit"
            className="auth-submit"
            disabled={saving}
          >
            {saving
              ? 'Saving...'
              : profileExists
                ? 'Update profile'
                : 'Save profile'}
          </button>

        </form>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="auth-message" role="status">
            {message}
          </p>
        )}

      </section>

      {/* APPLICATION FORM AND TRACKING */}

      {user.emailVerified &&
        profileExists &&
        savedFullName && (
          <StudentApplicationForm
            key={programmeId ?? 'general-application'}
            user={user}
            fullName={savedFullName}
            programmeId={programmeId}
          />
        )}
    </>
  );
}