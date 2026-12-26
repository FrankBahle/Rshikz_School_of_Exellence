import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import { before, beforeEach, after, test } from 'node:test';

import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing';

import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

// ==========================================
// TEST CONFIGURATION
// ==========================================

const PROJECT_ID = 'demo-rshikz';

const STUDENT_ONE = {
  uid: 'applicant-one',
  email: 'applicant.one@example.test',
  fullName: 'Test Applicant One',
};

const STUDENT_TWO = {
  uid: 'applicant-two',
  email: 'applicant.two@example.test',
  fullName: 'Test Applicant Two',
};

const STUDENT_THREE = {
  uid: 'applicant-three',
  email: 'applicant.three@example.test',
  fullName: 'Test Applicant Three',
};

const PROGRAMME_ID = 'full-time-phase-1';

let testEnv;

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function authenticatedDb(student, verified = true) {
  return testEnv
    .authenticatedContext(student.uid, {
      email: student.email,
      email_verified: verified,
    })
    .firestore();
}

function unauthenticatedDb() {
  return testEnv.unauthenticatedContext().firestore();
}

function applicationId(student, programmeId = PROGRAMME_ID) {
  return `${student.uid}_2027_${programmeId}`;
}

function profileRef(db, student) {
  return doc(db, 'users', student.uid);
}

function applicationRef(
  db,
  student,
  programmeId = PROGRAMME_ID,
) {
  return doc(
    db,
    'applications',
    applicationId(student, programmeId),
  );
}

function profileData(student) {
  return {
    uid: student.uid,
    fullName: student.fullName,
    email: student.email,
    role: 'student',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

function applicationData(student, overrides = {}) {
  return {
    userId: student.uid,
    programmeId: PROGRAMME_ID,
    academicYear: 2027,
    fullName: student.fullName,
    email: student.email,
    phoneNumber: '0712345678',
    additionalMessage: '',
    declarationAccepted: true,
    status: 'submitted',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

async function createValidApplication(student) {
  const db = authenticatedDb(student);

  await assertSucceeds(
    setDoc(
      applicationRef(db, student),
      applicationData(student),
    ),
  );
}

// ==========================================
// TEST ENVIRONMENT SETUP
// ==========================================

before(async () => {
  const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;

  if (
    emulatorHost !== '127.0.0.1:8080' &&
    emulatorHost !== 'localhost:8080'
  ) {
    throw new Error(
      'Tests must run against the local Firestore Emulator.',
    );
  }

  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      host: '127.0.0.1',
      port: 8080,
      rules: readFileSync(
        new URL('../firestore.rules', import.meta.url),
        'utf8',
      ),
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();

  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    const timestamp = Timestamp.fromMillis(1700000000000);

    for (const student of [STUDENT_ONE, STUDENT_TWO]) {
      await setDoc(profileRef(db, student), {
        uid: student.uid,
        fullName: student.fullName,
        email: student.email,
        role: 'student',
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    }
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

// ==========================================
// APPLICATION SECURITY TESTS
// ==========================================

test('01 - Verified applicant can submit a valid application', async () => {
  await createValidApplication(STUDENT_ONE);
});

test('02 - Unverified applicant cannot submit an application', async () => {
  const db = authenticatedDb(STUDENT_ONE, false);

  await assertFails(
    setDoc(
      applicationRef(db, STUDENT_ONE),
      applicationData(STUDENT_ONE),
    ),
  );
});

test('03 - Unauthenticated visitor cannot submit an application', async () => {
  const db = unauthenticatedDb();

  await assertFails(
    setDoc(
      applicationRef(db, STUDENT_ONE),
      applicationData(STUDENT_ONE),
    ),
  );
});

test('04 - Invalid programme is rejected', async () => {
  const db = authenticatedDb(STUDENT_ONE);

  await assertFails(
    setDoc(
      applicationRef(db, STUDENT_ONE, 'invalid-programme'),
      applicationData(STUDENT_ONE, {
        programmeId: 'invalid-programme',
      }),
    ),
  );
});

test('05 - Duplicate application is rejected', async () => {
  await createValidApplication(STUDENT_ONE);

  const db = authenticatedDb(STUDENT_ONE);
  const reference = applicationRef(db, STUDENT_ONE);

  await assertFails(
    setDoc(
      reference,
      applicationData(STUDENT_ONE),
    ),
  );

  const snapshot = await assertSucceeds(
    getDocFromServer(reference),
  );

  assert.equal(snapshot.data().status, 'submitted');
});

test('06 - Applicant can read their own application', async () => {
  await createValidApplication(STUDENT_ONE);

  const db = authenticatedDb(STUDENT_ONE);

  const snapshot = await assertSucceeds(
    getDocFromServer(applicationRef(db, STUDENT_ONE)),
  );

  assert.equal(snapshot.exists(), true);
  assert.equal(snapshot.data().userId, STUDENT_ONE.uid);
  assert.equal(snapshot.data().status, 'submitted');
});

test('07 - Applicant cannot read another application', async () => {
  await createValidApplication(STUDENT_ONE);

  const db = authenticatedDb(STUDENT_TWO);

  await assertFails(
    getDocFromServer(applicationRef(db, STUDENT_ONE)),
  );
});

test('08 - Applicant cannot approve their own application', async () => {
  await createValidApplication(STUDENT_ONE);

  const db = authenticatedDb(STUDENT_ONE);

  await assertFails(
    updateDoc(applicationRef(db, STUDENT_ONE), {
      status: 'approved',
      updatedAt: serverTimestamp(),
    }),
  );
});

test('09 - Applicant cannot delete their own application', async () => {
  await createValidApplication(STUDENT_ONE);

  const db = authenticatedDb(STUDENT_ONE);

  await assertFails(
    deleteDoc(applicationRef(db, STUDENT_ONE)),
  );
});

test('10 - Applicant cannot impersonate another student', async () => {
  const db = authenticatedDb(STUDENT_ONE);

  await assertFails(
    setDoc(
      applicationRef(db, STUDENT_ONE),
      applicationData(STUDENT_ONE, {
        userId: STUDENT_TWO.uid,
      }),
    ),
  );
});

test('11 - Applicant without a profile cannot apply', async () => {
  const db = authenticatedDb(STUDENT_THREE);

  await assertFails(
    setDoc(
      applicationRef(db, STUDENT_THREE),
      applicationData(STUDENT_THREE),
    ),
  );
});

test('12 - Applicant can list their own applications', async () => {
  await createValidApplication(STUDENT_ONE);
  await createValidApplication(STUDENT_TWO);

  const db = authenticatedDb(STUDENT_ONE);

  const applicationsQuery = query(
    collection(db, 'applications'),
    where('userId', '==', STUDENT_ONE.uid),
  );

  const snapshot = await assertSucceeds(
    getDocsFromServer(applicationsQuery),
  );

  assert.equal(snapshot.size, 1);
  assert.equal(
    snapshot.docs[0].data().userId,
    STUDENT_ONE.uid,
  );
});

test('13 - Applicant cannot list all applications', async () => {
  await createValidApplication(STUDENT_ONE);
  await createValidApplication(STUDENT_TWO);

  const db = authenticatedDb(STUDENT_ONE);

  await assertFails(
    getDocsFromServer(collection(db, 'applications')),
  );
});

test('14 - Applicant cannot query another student applications', async () => {
  await createValidApplication(STUDENT_TWO);

  const db = authenticatedDb(STUDENT_ONE);

  const applicationsQuery = query(
    collection(db, 'applications'),
    where('userId', '==', STUDENT_TWO.uid),
  );

  await assertFails(
    getDocsFromServer(applicationsQuery),
  );
});

test('15 - Unverified applicant cannot read their application', async () => {
  await createValidApplication(STUDENT_ONE);

  const db = authenticatedDb(STUDENT_ONE, false);

  await assertFails(
    getDocFromServer(applicationRef(db, STUDENT_ONE)),
  );
});

test('16 - Unauthenticated visitor cannot read applications', async () => {
  await createValidApplication(STUDENT_ONE);

  const db = unauthenticatedDb();

  await assertFails(
    getDocFromServer(applicationRef(db, STUDENT_ONE)),
  );
});

// ==========================================
// APPLICATION DATA VALIDATION TESTS
// ==========================================

const invalidApplications = [
  {
    name: '17 - Invalid phone number is rejected',
    overrides: {
      phoneNumber: 'invalid-phone',
    },
  },
  {
    name: '18 - Incorrect academic year is rejected',
    overrides: {
      academicYear: 2028,
    },
  },
  {
    name: '19 - Unaccepted declaration is rejected',
    overrides: {
      declarationAccepted: false,
    },
  },
  {
    name: '20 - Forged approval status is rejected',
    overrides: {
      status: 'approved',
    },
  },
  {
    name: '21 - Forged applicant name is rejected',
    overrides: {
      fullName: 'Different Applicant',
    },
  },
  {
    name: '22 - Forged email address is rejected',
    overrides: {
      email: STUDENT_TWO.email,
    },
  },
  {
    name: '23 - Additional unauthorised fields are rejected',
    overrides: {
      role: 'admin',
    },
  },
  {
    name: '24 - Oversized additional message is rejected',
    overrides: {
      additionalMessage: 'a'.repeat(1001),
    },
  },
  {
    name: '25 - Forged creation timestamp is rejected',
    overrides: {
      createdAt: Timestamp.fromMillis(1700000000000),
    },
  },
];

for (const scenario of invalidApplications) {
  test(scenario.name, async () => {
    const db = authenticatedDb(STUDENT_ONE);

    await assertFails(
      setDoc(
        applicationRef(db, STUDENT_ONE),
        applicationData(STUDENT_ONE, scenario.overrides),
      ),
    );
  });
}

test('26 - Incorrect application document ID is rejected', async () => {
  const db = authenticatedDb(STUDENT_ONE);

  await assertFails(
    setDoc(
      doc(db, 'applications', 'incorrect-document-id'),
      applicationData(STUDENT_ONE),
    ),
  );
});

// ==========================================
// USER PROFILE REGRESSION TESTS
// ==========================================

test('27 - Verified student can create their own profile', async () => {
  const db = authenticatedDb(STUDENT_THREE);

  await assertSucceeds(
    setDoc(
      profileRef(db, STUDENT_THREE),
      profileData(STUDENT_THREE),
    ),
  );
});

test('28 - Verified student can read their own profile', async () => {
  const db = authenticatedDb(STUDENT_ONE);

  const snapshot = await assertSucceeds(
    getDocFromServer(profileRef(db, STUDENT_ONE)),
  );

  assert.equal(snapshot.exists(), true);
  assert.equal(snapshot.data().role, 'student');
});

test('29 - Verified student can update their full name', async () => {
  const db = authenticatedDb(STUDENT_ONE);

  await assertSucceeds(
    updateDoc(profileRef(db, STUDENT_ONE), {
      fullName: 'Updated Student Name',
      updatedAt: serverTimestamp(),
    }),
  );
});

test('30 - Student cannot change their role to admin', async () => {
  const db = authenticatedDb(STUDENT_ONE);

  await assertFails(
    updateDoc(profileRef(db, STUDENT_ONE), {
      role: 'admin',
      updatedAt: serverTimestamp(),
    }),
  );
});

test('31 - Student cannot change their stored email', async () => {
  const db = authenticatedDb(STUDENT_ONE);

  await assertFails(
    updateDoc(profileRef(db, STUDENT_ONE), {
      email: STUDENT_TWO.email,
      updatedAt: serverTimestamp(),
    }),
  );
});

test('32 - Student cannot read another student profile', async () => {
  const db = authenticatedDb(STUDENT_TWO);

  await assertFails(
    getDocFromServer(profileRef(db, STUDENT_ONE)),
  );
});

test('33 - Unverified student cannot read their own profile', async () => {
  const db = authenticatedDb(STUDENT_ONE, false);

  await assertFails(
    getDocFromServer(profileRef(db, STUDENT_ONE)),
  );
});

test('34 - Unauthenticated visitor cannot read a profile', async () => {
  const db = unauthenticatedDb();

  await assertFails(
    getDocFromServer(profileRef(db, STUDENT_ONE)),
  );
});

test('35 - Student cannot list all user profiles', async () => {
  const db = authenticatedDb(STUDENT_ONE);

  await assertFails(
    getDocsFromServer(collection(db, 'users')),
  );
});

test('36 - Student cannot delete their own profile', async () => {
  const db = authenticatedDb(STUDENT_ONE);

  await assertFails(
    deleteDoc(profileRef(db, STUDENT_ONE)),
  );
});

test('37 - Unverified student cannot create a profile', async () => {
  const db = authenticatedDb(STUDENT_THREE, false);

  await assertFails(
    setDoc(
      profileRef(db, STUDENT_THREE),
      profileData(STUDENT_THREE),
    ),
  );
});

// ==========================================
// DEFAULT SECURITY TEST
// ==========================================

test('38 - Unauthorised collections are inaccessible', async () => {
  const db = authenticatedDb(STUDENT_ONE);

  await assertFails(
    setDoc(doc(db, 'admin', 'settings'), {
      enabled: true,
    }),
  );
});
