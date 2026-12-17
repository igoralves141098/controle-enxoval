import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase';
import type { Household, UserProfile } from '@/types/enxoval';

const USERS_COLLECTION = 'users';
const HOUSEHOLDS_COLLECTION = 'households';
const INVITE_CODES_COLLECTION = 'inviteCodes';
const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function requireDb(): Firestore {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error('Cloud Firestore não está configurado.');
  }
  return db;
}

function toMillis(value: unknown, fallback = Date.now()): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (
    value &&
    typeof value === 'object' &&
    'toMillis' in value &&
    typeof (value as { toMillis: unknown }).toMillis === 'function'
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return fallback;
}

export function generateInviteCode(): string {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    const idx = Math.floor(Math.random() * INVITE_ALPHABET.length);
    code += INVITE_ALPHABET[idx];
  }
  return code;
}

export function mapUserProfileDoc(uid: string, data: DocumentData): UserProfile {
  return {
    uid,
    email: typeof data.email === 'string' ? data.email : '',
    displayName: typeof data.displayName === 'string' ? data.displayName : '',
    householdId:
      typeof data.householdId === 'string' && data.householdId.trim().length > 0
        ? data.householdId
        : null,
    updatedAt: toMillis(data.updatedAt),
  };
}

export function mapHouseholdDoc(id: string, data: DocumentData): Household {
  return {
    id,
    name: typeof data.name === 'string' ? data.name : '',
    inviteCode: typeof data.inviteCode === 'string' ? data.inviteCode : '',
    memberUids: Array.isArray(data.memberUids)
      ? data.memberUids.filter((uid): uid is string => typeof uid === 'string')
      : [],
    createdBy: typeof data.createdBy === 'string' ? data.createdBy : '',
    createdAt: toMillis(data.createdAt),
  };
}

export async function upsertUserProfile(user: {
  uid: string;
  email: string | null;
  displayName: string | null;
}): Promise<void> {
  const db = requireDb();
  const userRef = doc(db, USERS_COLLECTION, user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email ?? '',
      displayName: user.displayName ?? '',
      householdId: null,
      updatedAt: serverTimestamp(),
    });
    return;
  }

  await setDoc(
    userRef,
    {
      uid: user.uid,
      email: user.email ?? '',
      displayName: user.displayName ?? '',
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function createHouseholdForUser(
  user: { uid: string; email: string | null; displayName: string | null },
  householdName: string
): Promise<{ householdId: string; inviteCode: string }> {
  const db = requireDb();

  let uniqueCode = '';
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateInviteCode();
    const existingCode = await getDoc(doc(db, INVITE_CODES_COLLECTION, candidate));
    if (!existingCode.exists()) {
      uniqueCode = candidate;
      break;
    }
  }

  if (!uniqueCode) {
    throw new Error('Não foi possível gerar um código de convite único. Tente novamente.');
  }

  const householdRef = doc(collection(db, HOUSEHOLDS_COLLECTION));
  const inviteRef = doc(db, INVITE_CODES_COLLECTION, uniqueCode);
  const userRef = doc(db, USERS_COLLECTION, user.uid);

  const batch = writeBatch(db);

  batch.set(householdRef, {
    name: householdName.trim(),
    inviteCode: uniqueCode,
    memberUids: [user.uid],
    createdBy: user.uid,
    createdAt: serverTimestamp(),
  });

  batch.set(inviteRef, {
    householdId: householdRef.id,
    createdBy: user.uid,
    createdAt: serverTimestamp(),
  });

  batch.set(
    userRef,
    {
      uid: user.uid,
      email: user.email ?? '',
      displayName: user.displayName ?? '',
      householdId: householdRef.id,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  await batch.commit();
  return { householdId: householdRef.id, inviteCode: uniqueCode };
}

export async function joinHouseholdByCode(
  user: { uid: string; email: string | null; displayName: string | null },
  rawCode: string
): Promise<{ householdId: string }> {
  const db = requireDb();
  const normalizedCode = rawCode.trim().toUpperCase();

  if (!/^[A-Z0-9]{6}$/.test(normalizedCode)) {
    throw new Error('O código de convite deve ter 6 letras ou números.');
  }

  const inviteSnap = await getDoc(doc(db, INVITE_CODES_COLLECTION, normalizedCode));
  if (!inviteSnap.exists()) {
    throw new Error('Código de convite não encontrado. Confira com o seu parceiro(a).');
  }

  const householdId = inviteSnap.data().householdId;
  if (typeof householdId !== 'string' || !householdId) {
    throw new Error('Código de convite inválido.');
  }

  const householdRef = doc(db, HOUSEHOLDS_COLLECTION, householdId);
  await updateDoc(householdRef, {
    memberUids: arrayUnion(user.uid),
  });

  await setDoc(
    doc(db, USERS_COLLECTION, user.uid),
    {
      uid: user.uid,
      email: user.email ?? '',
      displayName: user.displayName ?? '',
      householdId,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  return { householdId };
}
