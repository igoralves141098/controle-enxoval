export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  householdId: string | null;
  updatedAt: number;
}

export interface Household {
  id: string;
  name: string;
  inviteCode: string;
  memberUids: string[];
  createdBy: string;
  createdAt: number;
}

export interface Environment {
  id: string;
  name: string;
  order: number;
  icon?: string;
  color?: string;
  createdAt: number;
}

export interface Subcategory {
  id: string;
  environmentId: string;
  name: string;
  order: number;
  color?: string;
  createdAt: number;
}

export interface EnxovalItem {
  id: string;
  environmentId: string;
  subcategoryId: string;
  name: string;
  priceInCents: number;
  isPurchased: boolean;
  imageUrl: string | null;
  purchaseUrl?: string;
  notes?: string;
  purchasedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface CreateEnvironmentInput {
  name: string;
  order: number;
  icon?: string;
  color?: string;
}

export interface UpdateEnvironmentInput {
  name?: string;
  order?: number;
  icon?: string;
  color?: string;
}

export interface CreateSubcategoryInput {
  environmentId: string;
  name: string;
  order: number;
  color?: string;
}

export interface UpdateSubcategoryInput {
  environmentId?: string;
  name?: string;
  order?: number;
  color?: string;
}

export interface CreateItemInput {
  environmentId: string;
  subcategoryId: string;
  name: string;
  priceInCents: number;
  isPurchased: boolean;
  imageUrl: string | null;
  purchaseUrl?: string;
  notes?: string;
}

export interface UpdateItemInput {
  environmentId?: string;
  subcategoryId?: string;
  name?: string;
  priceInCents?: number;
  isPurchased?: boolean;
  imageUrl?: string | null;
  purchaseUrl?: string;
  notes?: string;
  purchasedAt?: number | null;
}

export interface FinancialTotals {
  plannedCents: number;
  spentCents: number;
  remainingCents: number;
  totalCount: number;
  purchasedCount: number;
  itemProgressPercent: number;
  budgetProgressPercent: number;
}

export type ItemFilterStatus = 'all' | 'pending' | 'purchased';
