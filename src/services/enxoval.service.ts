import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type CollectionReference,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase';
import type {
  CreateEnvironmentInput,
  CreateItemInput,
  CreateSubcategoryInput,
  Environment,
  EnxovalItem,
  Subcategory,
  UpdateEnvironmentInput,
  UpdateItemInput,
  UpdateSubcategoryInput,
} from '@/types/enxoval';

const HOUSEHOLDS_COLLECTION = 'households';
const ENVIRONMENTS_SUBCOLLECTION = 'environments';
const SUBCATEGORIES_SUBCOLLECTION = 'subcategories';
const ITEMS_SUBCOLLECTION = 'items';
const MAX_BATCH_OPERATIONS = 450;

function requireDb(): Firestore {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error('Cloud Firestore não está configurado.');
  }
  return db;
}

function getEnvironmentsRef(db: Firestore, householdId: string): CollectionReference {
  return collection(db, HOUSEHOLDS_COLLECTION, householdId, ENVIRONMENTS_SUBCOLLECTION);
}

function getSubcategoriesRef(db: Firestore, householdId: string): CollectionReference {
  return collection(db, HOUSEHOLDS_COLLECTION, householdId, SUBCATEGORIES_SUBCOLLECTION);
}

function getItemsRef(db: Firestore, householdId: string): CollectionReference {
  return collection(db, HOUSEHOLDS_COLLECTION, householdId, ITEMS_SUBCOLLECTION);
}

export function toMillis(value: unknown, fallback = Date.now()): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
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

export function mapEnvironmentDoc(id: string, data: DocumentData): Environment {
  return {
    id,
    name: typeof data.name === 'string' ? data.name : '',
    order: typeof data.order === 'number' ? data.order : 0,
    icon: typeof data.icon === 'string' ? data.icon : undefined,
    color: typeof data.color === 'string' ? data.color : undefined,
    createdAt: toMillis(data.createdAt),
  };
}

export function mapSubcategoryDoc(id: string, data: DocumentData): Subcategory {
  return {
    id,
    environmentId: typeof data.environmentId === 'string' ? data.environmentId : '',
    name: typeof data.name === 'string' ? data.name : '',
    order: typeof data.order === 'number' ? data.order : 0,
    color: typeof data.color === 'string' ? data.color : undefined,
    createdAt: toMillis(data.createdAt),
  };
}

export function mapItemDoc(id: string, data: DocumentData): EnxovalItem {
  return {
    id,
    environmentId: typeof data.environmentId === 'string' ? data.environmentId : '',
    subcategoryId: typeof data.subcategoryId === 'string' ? data.subcategoryId : '',
    name: typeof data.name === 'string' ? data.name : '',
    priceInCents:
      typeof data.priceInCents === 'number' && Number.isFinite(data.priceInCents)
        ? Math.max(0, Math.trunc(data.priceInCents))
        : 0,
    isPurchased: Boolean(data.isPurchased),
    imageUrl: typeof data.imageUrl === 'string' && data.imageUrl ? data.imageUrl : null,
    purchaseUrl: typeof data.purchaseUrl === 'string' && data.purchaseUrl ? data.purchaseUrl : undefined,
    notes: typeof data.notes === 'string' && data.notes ? data.notes : undefined,
    purchasedAt: data.purchasedAt ? toMillis(data.purchasedAt) : null,
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
  };
}

async function commitDeletesInChunks(
  db: Firestore,
  refs: ReturnType<typeof doc>[]
): Promise<void> {
  for (let i = 0; i < refs.length; i += MAX_BATCH_OPERATIONS) {
    const chunk = refs.slice(i, i + MAX_BATCH_OPERATIONS);
    const batch = writeBatch(db);
    for (const refItem of chunk) {
      batch.delete(refItem);
    }
    await batch.commit();
  }
}

// =============================================================================
// Ambientes (Environments)
// =============================================================================

export async function createEnvironment(
  householdId: string,
  input: CreateEnvironmentInput
): Promise<string> {
  const db = requireDb();
  const payload: Record<string, unknown> = {
    name: input.name.trim(),
    order: input.order,
    createdAt: serverTimestamp(),
  };
  if (input.icon) payload.icon = input.icon;
  if (input.color) payload.color = input.color;

  const docRef = await addDoc(getEnvironmentsRef(db, householdId), payload);
  return docRef.id;
}

export async function updateEnvironment(
  householdId: string,
  id: string,
  input: UpdateEnvironmentInput
): Promise<void> {
  const db = requireDb();
  const payload: Record<string, unknown> = {};
  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.order !== undefined) payload.order = input.order;
  if (input.icon !== undefined) payload.icon = input.icon;
  if (input.color !== undefined) payload.color = input.color;

  await updateDoc(
    doc(db, HOUSEHOLDS_COLLECTION, householdId, ENVIRONMENTS_SUBCOLLECTION, id),
    payload
  );
}

export async function reorderEnvironments(
  householdId: string,
  orderedIds: string[]
): Promise<void> {
  const db = requireDb();
  for (let i = 0; i < orderedIds.length; i += MAX_BATCH_OPERATIONS) {
    const chunk = orderedIds.slice(i, i + MAX_BATCH_OPERATIONS);
    const batch = writeBatch(db);
    chunk.forEach((id, index) => {
      batch.update(
        doc(db, HOUSEHOLDS_COLLECTION, householdId, ENVIRONMENTS_SUBCOLLECTION, id),
        { order: i + index }
      );
    });
    await batch.commit();
  }
}

export async function deleteEnvironmentCascade(
  householdId: string,
  environmentId: string
): Promise<void> {
  const db = requireDb();

  const [subcategoriesSnap, itemsSnap] = await Promise.all([
    getDocs(
      query(
        getSubcategoriesRef(db, householdId),
        where('environmentId', '==', environmentId)
      )
    ),
    getDocs(
      query(getItemsRef(db, householdId), where('environmentId', '==', environmentId))
    ),
  ]);

  const refsToDelete = [
    ...itemsSnap.docs.map((d) => d.ref),
    ...subcategoriesSnap.docs.map((d) => d.ref),
    doc(db, HOUSEHOLDS_COLLECTION, householdId, ENVIRONMENTS_SUBCOLLECTION, environmentId),
  ];

  await commitDeletesInChunks(db, refsToDelete);
}

// =============================================================================
// Subclasses (Subcategories)
// =============================================================================

export async function createSubcategory(
  householdId: string,
  input: CreateSubcategoryInput
): Promise<string> {
  const db = requireDb();
  const payload: Record<string, unknown> = {
    environmentId: input.environmentId,
    name: input.name.trim(),
    order: input.order,
    createdAt: serverTimestamp(),
  };
  if (input.color) payload.color = input.color;

  const docRef = await addDoc(getSubcategoriesRef(db, householdId), payload);
  return docRef.id;
}

export async function updateSubcategory(
  householdId: string,
  id: string,
  input: UpdateSubcategoryInput
): Promise<void> {
  const db = requireDb();
  const payload: Record<string, unknown> = {};
  if (input.environmentId !== undefined) payload.environmentId = input.environmentId;
  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.order !== undefined) payload.order = input.order;
  if (input.color !== undefined) payload.color = input.color;

  await updateDoc(
    doc(db, HOUSEHOLDS_COLLECTION, householdId, SUBCATEGORIES_SUBCOLLECTION, id),
    payload
  );
}

export async function reorderSubcategories(
  householdId: string,
  orderedIds: string[]
): Promise<void> {
  const db = requireDb();
  for (let i = 0; i < orderedIds.length; i += MAX_BATCH_OPERATIONS) {
    const chunk = orderedIds.slice(i, i + MAX_BATCH_OPERATIONS);
    const batch = writeBatch(db);
    chunk.forEach((id, index) => {
      batch.update(
        doc(db, HOUSEHOLDS_COLLECTION, householdId, SUBCATEGORIES_SUBCOLLECTION, id),
        { order: i + index }
      );
    });
    await batch.commit();
  }
}

export async function deleteSubcategoryCascade(
  householdId: string,
  subcategoryId: string
): Promise<void> {
  const db = requireDb();

  const itemsSnap = await getDocs(
    query(getItemsRef(db, householdId), where('subcategoryId', '==', subcategoryId))
  );

  const refsToDelete = [
    ...itemsSnap.docs.map((d) => d.ref),
    doc(db, HOUSEHOLDS_COLLECTION, householdId, SUBCATEGORIES_SUBCOLLECTION, subcategoryId),
  ];

  await commitDeletesInChunks(db, refsToDelete);
}

// =============================================================================
// Itens (Items)
// =============================================================================

export async function createItem(
  householdId: string,
  input: CreateItemInput
): Promise<string> {
  const db = requireDb();
  const priceInCents = Math.max(0, Math.trunc(input.priceInCents));

  const payload: Record<string, unknown> = {
    environmentId: input.environmentId,
    subcategoryId: input.subcategoryId,
    name: input.name.trim(),
    priceInCents,
    isPurchased: input.isPurchased,
    imageUrl: input.imageUrl ?? null,
    purchaseUrl: input.purchaseUrl?.trim() || '',
    notes: input.notes?.trim() || '',
    purchasedAt: input.isPurchased ? serverTimestamp() : null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(getItemsRef(db, householdId), payload);
  return docRef.id;
}

export async function updateItem(
  householdId: string,
  id: string,
  input: UpdateItemInput
): Promise<void> {
  const db = requireDb();
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (input.environmentId !== undefined) payload.environmentId = input.environmentId;
  if (input.subcategoryId !== undefined) payload.subcategoryId = input.subcategoryId;
  if (input.name !== undefined) payload.name = input.name.trim();
  if (input.priceInCents !== undefined) {
    payload.priceInCents = Math.max(0, Math.trunc(input.priceInCents));
  }
  if (input.isPurchased !== undefined) {
    payload.isPurchased = input.isPurchased;
    payload.purchasedAt = input.isPurchased ? serverTimestamp() : null;
  }
  if (input.imageUrl !== undefined) payload.imageUrl = input.imageUrl;
  if (input.purchaseUrl !== undefined) payload.purchaseUrl = input.purchaseUrl.trim();
  if (input.notes !== undefined) payload.notes = input.notes.trim();

  await updateDoc(
    doc(db, HOUSEHOLDS_COLLECTION, householdId, ITEMS_SUBCOLLECTION, id),
    payload
  );
}

export async function toggleItemPurchased(
  householdId: string,
  id: string,
  isPurchased: boolean
): Promise<void> {
  const db = requireDb();
  await updateDoc(
    doc(db, HOUSEHOLDS_COLLECTION, householdId, ITEMS_SUBCOLLECTION, id),
    {
      isPurchased,
      purchasedAt: isPurchased ? serverTimestamp() : null,
      updatedAt: serverTimestamp(),
    }
  );
}

export async function deleteItem(householdId: string, itemId: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, HOUSEHOLDS_COLLECTION, householdId, ITEMS_SUBCOLLECTION, itemId));
}

// =============================================================================
// Seed Inicial Inteligente (8 Ambientes Padrão com Cores & Ícones Harmônicos)
// =============================================================================

interface SeedEnvironmentTemplate {
  name: string;
  icon: string;
  color: string;
  subcategories: string[];
}

const DEFAULT_SEED_TEMPLATE: SeedEnvironmentTemplate[] = [
  {
    name: 'Quarto Casal',
    icon: 'bed-double',
    color: 'sage',
    subcategories: ['Móveis', 'Cama/Mesa/Banho', 'Decoração', 'Eletrodomésticos'],
  },
  {
    name: 'Quarto de Hóspedes',
    icon: 'bed-single',
    color: 'lavender',
    subcategories: ['Móveis', 'Cama/Mesa/Banho', 'Decoração'],
  },
  {
    name: '3º Quarto',
    icon: 'lamp',
    color: 'sky',
    subcategories: ['Móveis', 'Escritório / Organização', 'Decoração'],
  },
  {
    name: 'Cozinha',
    icon: 'chef-hat',
    color: 'terracotta',
    subcategories: ['Eletrodomésticos', 'Eletroportáteis', 'Utensílios', 'Móveis'],
  },
  {
    name: 'Sala de Jantar',
    icon: 'utensils',
    color: 'mustard',
    subcategories: ['Móveis', 'Mesa Posta / Aparelhos', 'Decoração'],
  },
  {
    name: 'Sala de Estar',
    icon: 'sofa',
    color: 'rose',
    subcategories: ['Móveis', 'Eletrônicos', 'Decoração'],
  },
  {
    name: 'Área de Serviço',
    icon: 'washing-machine',
    color: 'slate',
    subcategories: ['Eletrodomésticos', 'Utensílios de Limpeza', 'Organização'],
  },
  {
    name: 'Banheiros',
    icon: 'bath',
    color: 'eucalyptus',
    subcategories: ['Cama/Mesa/Banho', 'Acessórios & Metais', 'Organização'],
  },
];

export async function seedDefaultEnxoval(
  householdId: string
): Promise<{ created: boolean }> {
  const db = requireDb();

  const existing = await getDocs(query(getEnvironmentsRef(db, householdId), limit(1)));
  if (!existing.empty) {
    return { created: false };
  }

  const batch = writeBatch(db);
  const envsCol = getEnvironmentsRef(db, householdId);
  const subsCol = getSubcategoriesRef(db, householdId);

  DEFAULT_SEED_TEMPLATE.forEach((envTemplate, envIndex) => {
    const envRef = doc(envsCol);
    batch.set(envRef, {
      name: envTemplate.name,
      icon: envTemplate.icon,
      color: envTemplate.color,
      order: envIndex,
      createdAt: serverTimestamp(),
    });

    envTemplate.subcategories.forEach((subName, subIndex) => {
      const subRef = doc(subsCol);
      batch.set(subRef, {
        environmentId: envRef.id,
        name: subName,
        color: envTemplate.color,
        order: subIndex,
        createdAt: serverTimestamp(),
      });
    });
  });

  await batch.commit();
  return { created: true };
}
