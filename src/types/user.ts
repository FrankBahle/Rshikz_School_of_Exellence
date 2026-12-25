import type { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  role: 'student';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}