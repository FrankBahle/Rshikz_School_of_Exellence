
import { FirebaseError } from 'firebase/app';
import type { User } from 'firebase/auth';

import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';

import { db } from '../config/firestore';
import { getProgrammeById } from '../data/programmes';
import { getUserProfile } from './userService';

import type {
  ApplicationDocument,
  ApplicationFormData,
  StudentApplication,
} from '../types/application';

const ACADEMIC_YEAR = 2027 as const;
const APPLICATIONS_COLLECTION = 'applications';

// Build a consistent application ID.
export function getApplicationId(
  userId: string,
  programmeId: string
): string {
  return `${userId}_${ACADEMIC_YEAR}_${programmeId}`;
}

// Submit a new student application.
export async function submitApplication(
  user: User,
  formData: ApplicationFormData
): Promise<string> {
  const email = user.email;

  if (!user.emailVerified || !email) {
    throw new Error(
      'Please verify your email address before applying.'
    );
  }

  const programme = getProgrammeById(formData.programmeId);

  if (!programme) {
    throw new Error('Please select a valid programme.');
  }

  const phoneNumber = formData.phoneNumber
    .trim()
    .replace(/[ ()-]/g, '');

  const additionalMessage = formData.additionalMessage.trim();

  if (!/^\+?[0-9]{7,15}$/.test(phoneNumber)) {
    throw new Error('Please enter a valid contact number.');
  }

  if (additionalMessage.length > 1000) {
    throw new Error(
      'Your additional message must not exceed 1000 characters.'
    );
  }

  if (!formData.declarationAccepted) {
    throw new Error(
      'Please accept the application declaration.'
    );
  }

  // Retrieve the applicant's existing Firestore profile.
  const profile = await getUserProfile(user.uid);

  if (!profile) {
    throw new Error(
      'Please complete your personal profile before applying.'
    );
  }

  if (
    profile.uid !== user.uid ||
    profile.email !== email ||
    !profile.fullName.trim()
  ) {
    throw new Error(
      'Your profile information could not be verified.'
    );
  }

  const applicationId = getApplicationId(
    user.uid,
    programme.id
  );

  const applicationRef = doc(
    db,
    APPLICATIONS_COLLECTION,
    applicationId
  );

  try {
    await setDoc(applicationRef, {
      userId: user.uid,
      programmeId: programme.id,
      academicYear: ACADEMIC_YEAR,
      fullName: profile.fullName,
      email,
      phoneNumber,
      additionalMessage,
      declarationAccepted: true,
      status: 'submitted',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    // Once the create-only security rules are active,
    // an attempt to overwrite an existing application
    // will be rejected.
    if (
      error instanceof FirebaseError &&
      error.code === 'permission-denied'
    ) {
      const existingApplication = await getDocFromServer(
        applicationRef
      ).catch(() => null);

      if (existingApplication?.exists()) {
        throw new Error(
          'You have already submitted an application for this programme.',
          { cause: error }
        );
      }
    }

    throw error;
  }

  return applicationId;
}

// Retrieve applications belonging to the current applicant.
export async function getUserApplications(
  user: User
): Promise<StudentApplication[]> {
  if (!user.emailVerified || !user.email) {
    throw new Error(
      'Please verify your email address first.'
    );
  }

  const applicationsRef = collection(
    db,
    APPLICATIONS_COLLECTION
  );

  const applicationsQuery = query(
    applicationsRef,
    where('userId', '==', user.uid)
  );

  const snapshot = await getDocsFromServer(
    applicationsQuery
  );

  const applications: StudentApplication[] = snapshot.docs.map(
    (document) => ({
      ...(document.data() as ApplicationDocument),
      id: document.id,
    })
  );

  // Display the newest applications first.
  return applications.sort(
    (first, second) =>
      second.createdAt.toMillis() -
      first.createdAt.toMillis()
  );
}
