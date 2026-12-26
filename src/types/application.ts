
import type { Timestamp } from 'firebase/firestore';

export type ApplicationStatus =
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'declined';

export interface ApplicationFormData {
  programmeId: string;
  phoneNumber: string;
  additionalMessage: string;
  declarationAccepted: boolean;
}

export interface ApplicationDocument {
  userId: string;
  programmeId: string;
  academicYear: 2027;
  fullName: string;
  email: string;
  phoneNumber: string;
  additionalMessage: string;
  declarationAccepted: boolean;
  status: ApplicationStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface StudentApplication extends ApplicationDocument {
  id: string;
}

export const APPLICATION_STATUS_LABELS: Record<
  ApplicationStatus,
  string
> = {
  submitted: 'Submitted',
  under_review: 'Under review',
  approved: 'Approved',
  declined: 'Declined',
};
