import {
  useEffect,
  useState,
  type FormEvent,
} from 'react';

import { FirebaseError } from 'firebase/app';
import type { User } from 'firebase/auth';

import {
  PROGRAMMES,
  getProgrammeById,
} from '../data/programmes';

import {
  submitApplication,
  getUserApplications,
} from '../services/applicationService';

import {
  APPLICATION_STATUS_LABELS,
  type StudentApplication,
} from '../types/application';

import './StudentApplicationForm.css';

interface StudentApplicationFormProps {
  user: User;
  fullName: string;
  programmeId?: string | null;
}

type ApplicationView = 'auto' | 'dashboard' | 'form';

const ACADEMIC_YEAR = 2027;

function formatSubmissionDate(
  application: StudentApplication,
): string {
  return application.createdAt
    .toDate()
    .toLocaleDateString('en-ZA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Africa/Johannesburg',
    });
}

export default function StudentApplicationForm({
  user,
  fullName,
  programmeId,
}: StudentApplicationFormProps) {
  const [view, setView] =
    useState<ApplicationView>('auto');

  const [selectedProgrammeId, setSelectedProgrammeId] =
    useState(
      programmeId && getProgrammeById(programmeId)
        ? programmeId
        : '',
    );

  const [phoneNumber, setPhoneNumber] = useState('');

  const [additionalMessage, setAdditionalMessage] =
    useState('');

  const [declarationAccepted, setDeclarationAccepted] =
    useState(false);

  const [applications, setApplications] =
    useState<StudentApplication[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // ==========================================
  // PROGRAMME AVAILABILITY
  // ==========================================

  const appliedProgrammeIds = new Set(
    applications
      .filter(
        (application) =>
          application.academicYear === ACADEMIC_YEAR,
      )
      .map((application) => application.programmeId),
  );

  const availableProgrammes = PROGRAMMES.filter(
    (programme) =>
      !appliedProgrammeIds.has(programme.id),
  );

  const selectedProgramme = getProgrammeById(
    selectedProgrammeId,
  );

  const alreadyApplied = appliedProgrammeIds.has(
    selectedProgrammeId,
  );

  const requestedProgrammeAvailable =
    programmeId !== null &&
    programmeId !== undefined &&
    availableProgrammes.some(
      (programme) => programme.id === programmeId,
    );

  const showForm =
    view === 'form' ||
    (
      view === 'auto' &&
      (
        applications.length === 0 ||
        requestedProgrammeAvailable
      )
    );

  // ==========================================
  // LOAD EXISTING APPLICATIONS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    getUserApplications(user)
      .then((records) => {
        if (cancelled) return;

        setApplications(records);
        setLoadFailed(false);
      })
      .catch(() => {
        if (cancelled) return;

        setLoadFailed(true);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user, attempt]);

  // ==========================================
  // REFRESH APPLICATIONS
  // ==========================================

  const refreshApplications = () => {
    setLoading(true);
    setLoadFailed(false);
    setError('');

    setAttempt(
      (previous) => previous + 1,
    );
  };

  // ==========================================
  // CLEAR APPLICATION FORM
  // ==========================================

  const resetForm = () => {
    setSelectedProgrammeId('');
    setPhoneNumber('');
    setAdditionalMessage('');
    setDeclarationAccepted(false);
  };

  // ==========================================
  // OPEN NEW APPLICATION
  // ==========================================

  const openNewApplication = () => {
    if (availableProgrammes.length === 0) {
      return;
    }

    resetForm();

    setError('');
    setMessage('');
    setView('form');
  };

  // ==========================================
  // CANCEL APPLICATION
  // ==========================================

  const cancelApplication = () => {
    if (submitting) return;

    resetForm();

    setError('');
    setMessage('');
    setView('dashboard');
  };

  // ==========================================
  // SUBMIT APPLICATION
  // ==========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      submitting ||
      loading ||
      loadFailed
    ) {
      return;
    }

    setError('');
    setMessage('');

    if (!user.emailVerified) {
      setError(
        'Please verify your email address before applying.',
      );
      return;
    }

    if (!selectedProgramme) {
      setError(
        'Please select a programme.',
      );
      return;
    }

    if (alreadyApplied) {
      setError(
        'You have already applied for this programme.',
      );
      return;
    }

    const cleanPhoneNumber = phoneNumber
      .trim()
      .replace(/[ ()-]/g, '');

    if (!/^\+?[0-9]{7,15}$/.test(cleanPhoneNumber)) {
      setError(
        'Please enter a valid contact number.',
      );
      return;
    }

    if (!declarationAccepted) {
      setError(
        'Please accept the declaration before submitting.',
      );
      return;
    }

    setSubmitting(true);

    try {
      await submitApplication(user, {
        programmeId: selectedProgrammeId,
        phoneNumber: cleanPhoneNumber,
        additionalMessage:
          additionalMessage.trim(),
        declarationAccepted,
      });

      resetForm();

      setView('dashboard');

      setMessage(
        'Your application has been submitted successfully. The academy will review your application before requesting payment.',
      );

      // Retrieve the newly submitted application.

      try {
        const updatedApplications =
          await getUserApplications(user);

        setApplications(updatedApplications);

      } catch {
        setLoadFailed(true);

        setMessage(
          'Your application was submitted successfully, but we could not refresh your application list. Please try again.',
        );
      }

    } catch (submissionError) {
      if (
        submissionError instanceof Error &&
        !(submissionError instanceof FirebaseError)
      ) {
        setError(
          submissionError.message,
        );

      } else {
        setError(
          'Unable to confirm your application submission. Refresh your application list before trying again.',
        );

        setLoadFailed(true);
      }

    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <section className="student-application">

        <span className="application-eyebrow">
          2027 ADMISSIONS
        </span>

        <h2>My applications.</h2>

        <p
          className="auth-description"
          role="status"
        >
          Retrieving your applications...
        </p>

      </section>
    );
  }

  // ==========================================
  // LOAD FAILURE STATE
  // ==========================================

  if (loadFailed) {
    return (
      <section className="student-application">

        <h2>My applications.</h2>

        {message && (
          <p
            className="auth-message"
            role="status"
          >
            {message}
          </p>
        )}

        <p
          className="auth-error"
          role="alert"
        >
          {error ||
            'Unable to load your application list. Please try again before submitting an application.'}
        </p>

        <button
          type="button"
          className="auth-secondary"
          onClick={refreshApplications}
          disabled={submitting}
        >
          Try again
        </button>

      </section>
    );
  }

  // ==========================================
  // APPLICATION FORM VIEW
  // ==========================================

  if (showForm && availableProgrammes.length > 0) {
    return (
      <section
        className="student-application"
        aria-labelledby="application-form-heading"
      >

        <button
          type="button"
          className="application-back"
          onClick={cancelApplication}
          disabled={submitting}
        >
          <span aria-hidden="true">
            ←
          </span>

          Back to my applications
        </button>

        <span className="application-eyebrow">
          2027 ADMISSIONS
        </span>

        <h2 id="application-form-heading">
          {applications.length > 0
            ? 'Start a new application.'
            : 'Begin your application.'}
        </h2>

        <p className="auth-description">
          Complete the details below to apply
          for your chosen programme.
        </p>

        <form
          className="application-form"
          onSubmit={handleSubmit}
        >

          {/* FULL NAME */}

          <div className="application-field">

            <label htmlFor="application-name">
              Full name
            </label>

            <input
              id="application-name"
              type="text"
              value={fullName}
              readOnly
            />

          </div>

          {/* VERIFIED EMAIL */}

          <div className="application-field">

            <label htmlFor="application-email">
              Verified email address
            </label>

            <input
              id="application-email"
              type="email"
              value={user.email ?? ''}
              readOnly
            />

          </div>

          {/* ACADEMIC YEAR */}

          <div className="application-field">

            <label htmlFor="application-year">
              Academic year
            </label>

            <input
              id="application-year"
              type="text"
              value={ACADEMIC_YEAR}
              readOnly
            />

          </div>

          {/* PROGRAMME SELECTION */}

          <div className="application-field">

            <label htmlFor="application-programme">
              Select your programme
            </label>

            <select
              id="application-programme"
              value={selectedProgrammeId}
              onChange={(event) => {
                setSelectedProgrammeId(
                  event.target.value,
                );

                setDeclarationAccepted(false);
                setError('');
                setMessage('');
              }}
              disabled={submitting}
              required
            >
              <option value="">
                Choose a programme
              </option>

              {PROGRAMMES.map((programme) => {
                const applied =
                  appliedProgrammeIds.has(
                    programme.id,
                  );

                return (
                  <option
                    key={programme.id}
                    value={programme.id}
                    disabled={applied}
                  >
                    {programme.title}
                    {applied
                      ? ' — Already applied'
                      : ''}
                  </option>
                );
              })}
            </select>

            {appliedProgrammeIds.size > 0 && (
              <p className="application-field-hint">
                Programmes you have already applied
                for are unavailable for selection.
              </p>
            )}

          </div>

          {/* PROGRAMME FEES */}

          {selectedProgramme && (
            <div className="application-fees">

              <span className="application-eyebrow">
                PROGRAMME FEES
              </span>

              <h3>
                {selectedProgramme.title}
              </h3>

              <p className="application-programme-meta">
                {selectedProgramme.meta}
              </p>

              <div className="application-fee-row">

                <span>
                  Monthly tuition
                </span>

                <strong>
                  {selectedProgramme.monthlyFee}
                </strong>

              </div>

              <div className="application-fee-row">

                <span>
                  Registration fee
                </span>

                <strong>
                  {selectedProgramme.registrationFee}
                </strong>

              </div>

              <div className="application-fee-row application-fee-total">

                <span>
                  Total tuition
                </span>

                <strong>
                  {selectedProgramme.totalTuition}
                </strong>

              </div>

              <p className="application-payment-notice">
                Applications are reviewed before
                any payment is requested.
                Payment instructions are issued
                only after approval.
              </p>

            </div>
          )}

          {/* DUPLICATE APPLICATION NOTICE */}

          {alreadyApplied && (
            <p
              className="auth-message"
              role="status"
            >
              You have already applied for this
              programme in the 2027 academic year.
              Please choose another programme.
            </p>
          )}

          {/* CONTACT NUMBER */}

          <div className="application-field">

            <label htmlFor="application-phone">
              Contact number
            </label>

            <input
              id="application-phone"
              type="tel"
              autoComplete="tel"
              placeholder="Enter your phone number"
              value={phoneNumber}
              maxLength={25}
              onChange={(event) =>
                setPhoneNumber(
                  event.target.value,
                )
              }
              disabled={
                submitting || alreadyApplied
              }
              required
            />

          </div>

          {/* ADDITIONAL INFORMATION */}

          <div className="application-field">

            <label htmlFor="application-message">
              Additional information (optional)
            </label>

            <textarea
              id="application-message"
              placeholder="Is there anything else we should know?"
              rows={4}
              maxLength={1000}
              value={additionalMessage}
              onChange={(event) =>
                setAdditionalMessage(
                  event.target.value,
                )
              }
              disabled={
                submitting || alreadyApplied
              }
            />

            <span className="application-character-count">
              {additionalMessage.length}/1000
            </span>

          </div>

          {/* DECLARATION */}

          <label className="application-declaration">

            <input
              type="checkbox"
              checked={declarationAccepted}
              onChange={(event) =>
                setDeclarationAccepted(
                  event.target.checked,
                )
              }
              disabled={
                submitting || alreadyApplied
              }
              required
            />

            <span>
              I confirm that the information
              provided is accurate and understand
              that my application is subject
              to review.
            </span>

          </label>

          {/* VALIDATION ERRORS */}

          {error && (
            <p
              className="auth-error"
              role="alert"
            >
              {error}
            </p>
          )}

          {/* APPLICATION ACTIONS */}

          <div className="application-form-actions">

            <button
              type="submit"
              className="auth-submit"
              disabled={
                submitting ||
                alreadyApplied ||
                !selectedProgramme ||
                !phoneNumber.trim() ||
                !declarationAccepted
              }
            >
              {submitting
                ? 'Submitting application...'
                : alreadyApplied
                  ? 'Already applied'
                  : 'Submit application'}
            </button>

            <button
              type="button"
              className="auth-secondary"
              onClick={cancelApplication}
              disabled={submitting}
            >
              Cancel application
            </button>

          </div>

        </form>
      </section>
    );
  }

  // ==========================================
  // APPLICATION DASHBOARD VIEW
  // ==========================================

  return (
    <section
      className="student-application"
      aria-labelledby="application-dashboard-heading"
    >

      <span className="application-eyebrow">
        2027 ADMISSIONS
      </span>

      <h2 id="application-dashboard-heading">
        My applications.
      </h2>

      <p className="auth-description">
        Manage and track the progress of your
        submitted applications.
      </p>

      {/* SUCCESS MESSAGE */}

      {message && (
        <p
          className="auth-message"
          role="status"
        >
          {message}
        </p>
      )}

      {error && (
        <p
          className="auth-error"
          role="alert"
        >
          {error}
        </p>
      )}

      {/* APPLICATION SUMMARY */}

      <div className="application-dashboard-summary">

        <div>
          <strong>
            {applications.length}
          </strong>

          <span>
            {applications.length === 1
              ? 'Application'
              : 'Applications'}
          </span>
        </div>

        <div>
          <strong>
            {
              applications.filter(
                (application) =>
                  application.status === 'submitted' ||
                  application.status === 'under_review',
              ).length
            }
          </strong>

          <span>
            Pending review
          </span>
        </div>

      </div>

      {/* EMPTY APPLICATION STATE */}

      {applications.length === 0 ? (
        <div className="application-empty">

          <h3>
            Your journey starts here.
          </h3>

          <p>
            You have not submitted any
            applications yet.
          </p>

        </div>
      ) : (

        /* EXISTING APPLICATION RECORDS */

        <div className="application-list">

          {applications.map((application) => {
            const programme =
              getProgrammeById(
                application.programmeId,
              );

            const statusLabel =
              APPLICATION_STATUS_LABELS[
                application.status
              ] ?? 'Unknown status';

            return (
              <article
                key={application.id}
                className="application-record"
              >

                <span className="application-eyebrow">
                  {application.academicYear}
                  {' ADMISSIONS'}
                </span>

                <h3>
                  {programme?.title ??
                    application.programmeId}
                </h3>

                {programme && (
                  <p className="application-record-meta">
                    {programme.meta}
                  </p>
                )}

                <span
                  className={
                    `application-status application-status--${application.status}`
                  }
                >
                  {statusLabel}
                </span>

                <p className="application-date">
                  Submitted on{' '}
                  {formatSubmissionDate(application)}
                </p>

                {/* EXPANDABLE APPLICATION DETAILS */}

                <details className="application-details">

                  <summary>
                    <span>
                      View application details
                    </span>
                  </summary>

                  <dl className="application-detail-list">

                    <div>
                      <dt>
                        Full name
                      </dt>

                      <dd>
                        {application.fullName}
                      </dd>
                    </div>

                    <div>
                      <dt>
                        Email address
                      </dt>

                      <dd>
                        {application.email}
                      </dd>
                    </div>

                    <div>
                      <dt>
                        Contact number
                      </dt>

                      <dd>
                        {application.phoneNumber}
                      </dd>
                    </div>

                    <div>
                      <dt>
                        Academic year
                      </dt>

                      <dd>
                        {application.academicYear}
                      </dd>
                    </div>

                    <div>
                      <dt>
                        Application status
                      </dt>

                      <dd>
                        {statusLabel}
                      </dd>
                    </div>

                    <div>
                      <dt>
                        Additional information
                      </dt>

                      <dd className="application-detail-message">
                        {application.additionalMessage ||
                          'No additional information provided.'}
                      </dd>
                    </div>

                    <div>
                      <dt>
                        Declaration
                      </dt>

                      <dd>
                        {application.declarationAccepted
                          ? 'Accepted'
                          : 'Not accepted'}
                      </dd>
                    </div>

                  </dl>

                </details>

              </article>
            );
          })}

        </div>
      )}

      {/* DASHBOARD ACTIONS */}

      <div className="application-dashboard-actions">

        <button
          type="button"
          className="auth-submit application-add-button"
          onClick={openNewApplication}
          disabled={
            submitting ||
            availableProgrammes.length === 0
          }
        >
          <span
            className="application-add-icon"
            aria-hidden="true"
          >
            +
          </span>

          {applications.length === 0
            ? 'Start an application'
            : 'Add another application'}
        </button>

        {availableProgrammes.length === 0 && (
          <p className="application-field-hint">
            You have already applied for all
            available programmes for the
            2027 academic year.
          </p>
        )}

        <button
          type="button"
          className="auth-secondary application-refresh"
          onClick={refreshApplications}
          disabled={submitting}
        >
          Refresh application status
        </button>

      </div>

    </section>
  );
}