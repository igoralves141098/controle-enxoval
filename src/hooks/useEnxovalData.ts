'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import {
  mapEnvironmentDoc,
  mapItemDoc,
  mapSubcategoryDoc,
} from '@/services/enxoval.service';
import type { Environment, EnxovalItem, Subcategory } from '@/types/enxoval';

export interface EnxovalDataState {
  environments: Environment[];
  subcategories: Subcategory[];
  items: EnxovalItem[];
  loading: boolean;
  error: string | null;
}

export function useEnxovalData(): EnxovalDataState {
  const { user, householdId, isConfigured } = useAuth();
  const [environments, setEnvironments] = useState<Environment[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [items, setItems] = useState<EnxovalItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConfigured || !user || !householdId) {
      setEnvironments([]);
      setSubcategories([]);
      setItems([]);
      setLoading(false);
      return;
    }

    const db = getFirebaseDb();
    if (!db) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    let envsLoaded = false;
    let subsLoaded = false;
    let itemsLoaded = false;

    const markReadyIfAllLoaded = () => {
      if (envsLoaded && subsLoaded && itemsLoaded) {
        setLoading(false);
      }
    };

    const handleSnapshotError = (err: Error) => {
      console.error('Erro na sincronização Firestore:', err);
      setError(
        'Não foi possível carregar os dados do enxoval. Verifique as regras do Firestore e sua conexão.'
      );
      setLoading(false);
    };

    const unsubEnvs = onSnapshot(
      query(collection(db, 'households', householdId, 'environments'), orderBy('order', 'asc')),
      (snapshot) => {
        setEnvironments(snapshot.docs.map((d) => mapEnvironmentDoc(d.id, d.data())));
        envsLoaded = true;
        markReadyIfAllLoaded();
      },
      handleSnapshotError
    );

    const unsubSubs = onSnapshot(
      query(collection(db, 'households', householdId, 'subcategories'), orderBy('order', 'asc')),
      (snapshot) => {
        setSubcategories(snapshot.docs.map((d) => mapSubcategoryDoc(d.id, d.data())));
        subsLoaded = true;
        markReadyIfAllLoaded();
      },
      handleSnapshotError
    );

    const unsubItems = onSnapshot(
      query(collection(db, 'households', householdId, 'items'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setItems(snapshot.docs.map((d) => mapItemDoc(d.id, d.data())));
        itemsLoaded = true;
        markReadyIfAllLoaded();
      },
      handleSnapshotError
    );

    return () => {
      unsubEnvs();
      unsubSubs();
      unsubItems();
    };
  }, [isConfigured, user, householdId]);

  return {
    environments,
    subcategories,
    items,
    loading,
    error,
  };
}
