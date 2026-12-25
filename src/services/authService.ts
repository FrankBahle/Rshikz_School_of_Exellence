
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';

import { auth } from '../config/firebase';

// Register a new user
export const registerUser = (email: string, password: string) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

// Log in an existing user
export const loginUser = (email: string, password: string) => {
  return signInWithEmailAndPassword(auth, email, password);
};

// Log out the current user
export const logoutUser = () => {
  return signOut(auth);
};

// Send password reset email
export const resetPassword = (email: string) => {
  return sendPasswordResetEmail(auth, email);
};

// Send email verification
export const verifyEmail = (user: User) => {
  return sendEmailVerification(user);
};

// Monitor authentication state
export const subscribeToAuth = (
  callback: (user: User | null) => void
) => {
  return onAuthStateChanged(auth, callback);
};
