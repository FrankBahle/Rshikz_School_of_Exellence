
import {
  doc,
  getDocFromServer,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';

import type { User } from 'firebase/auth';
import type { UserProfile } from '../types/user';
import { db } from '../config/firestore';

// Retrieve a user's existing profile
export const getUserProfile = async (
  uid: string
): Promise<UserProfile | null> => {
  const profileRef = doc(db, 'users', uid);
  const snapshot = await getDocFromServer(profileRef);

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.data() as UserProfile;
};

// Create or update a student profile
export const saveUserProfile = async (
  user: User,
  fullName: string
): Promise<void> => {
  const name = fullName.trim();

  if (!user.email) {
    throw new Error('A valid email address is required.');
  }

  if (!user.emailVerified) {
    throw new Error('Please verify your email first.');
  }

  if (!name || name.length > 120) {
    throw new Error('Please enter a valid full name.');
  }

  const profileRef = doc(db, 'users', user.uid);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(profileRef);

    if (!snapshot.exists()) {
      transaction.set(profileRef, {
        uid: user.uid,
        fullName: name,
        email: user.email,
        role: 'student',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (snapshot.data().fullName !== name) {
      transaction.update(profileRef, {
        fullName: name,
        updatedAt: serverTimestamp(),
      });
    }
  });
};
