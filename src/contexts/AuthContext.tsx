'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  getFirebaseAuth,
  getFirebaseDb,
  getGoogleProvider,
  isFirebaseConfigured,
  missingFirebaseEnvVars,
} from '@/lib/firebase';
import {
  mapHouseholdDoc,
  mapUserProfileDoc,
  upsertUserProfile,
} from '@/services/household.service';
import type { Household, UserProfile } from '@/types/enxoval';

export interface AuthContextValue {
  user: User | null;
  userProfile: UserProfile | null;
  household: Household | null;
  householdId: string | null;
  loading: boolean;
  householdLoading: boolean;
  isConfigured: boolean;
  missingEnvVars: string[];
  authError: string | null;
  clearAuthError: () => void;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (displayName: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapFirebaseAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos. Confira seus dados e tente novamente.';
    case 'auth/invalid-email':
      return 'O e-mail informado não é válido.';
    case 'auth/email-already-in-use':
      return 'Este e-mail já possui cadastro. Use a aba "Entrar".';
    case 'auth/weak-password':
      return 'A senha é muito fraca. Escolha uma senha com pelo menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente.';
    case 'auth/operation-not-allowed':
      return 'Este método de login ainda não foi ativado no console do Firebase.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'O login com Google foi cancelado.';
    case 'auth/popup-blocked':
      return 'O navegador bloqueou o pop-up de login. Permita pop-ups para este site e tente novamente.';
    case 'auth/unauthorized-domain':
      return 'Este domínio ainda não está autorizado no Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Falha de conexão ao autenticar. Verifique sua internet.';
    default:
      return 'Não foi possível concluir a autenticação. Tente novamente.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [profileLoading, setProfileLoading] = useState<boolean>(false);
  const [householdDocLoading, setHouseholdDocLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        setUser(firebaseUser);
        setLoading(false);
      },
      () => {
        setAuthError('Erro ao verificar sessão do usuário.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Sincroniza o perfil do usuário em users/{uid}
  useEffect(() => {
    if (!isFirebaseConfigured || !user) {
      setUserProfile(null);
      setProfileLoading(false);
      return;
    }

    const db = getFirebaseDb();
    if (!db) {
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);
    void upsertUserProfile({
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
    }).catch((err) => {
      console.error('Erro ao inicializar perfil do usuário:', err);
    });

    const unsubProfile = onSnapshot(
      doc(db, 'users', user.uid),
      (snapshot) => {
        if (snapshot.exists()) {
          setUserProfile(mapUserProfileDoc(snapshot.id, snapshot.data()));
        } else {
          setUserProfile(null);
        }
        setProfileLoading(false);
      },
      (err) => {
        console.error('Erro ao escutar perfil do usuário:', err);
        setProfileLoading(false);
      }
    );

    return () => unsubProfile();
  }, [user]);

  const householdId = userProfile?.householdId ?? null;

  // Sincroniza dados do household em households/{householdId}
  useEffect(() => {
    if (!isFirebaseConfigured || !user || !householdId) {
      setHousehold(null);
      setHouseholdDocLoading(false);
      return;
    }

    const db = getFirebaseDb();
    if (!db) {
      setHouseholdDocLoading(false);
      return;
    }

    setHouseholdDocLoading(true);
    const unsubHousehold = onSnapshot(
      doc(db, 'households', householdId),
      (snapshot) => {
        if (snapshot.exists()) {
          setHousehold(mapHouseholdDoc(snapshot.id, snapshot.data()));
        } else {
          setHousehold(null);
        }
        setHouseholdDocLoading(false);
      },
      (err) => {
        console.error('Erro ao escutar espaço do casal:', err);
        setHouseholdDocLoading(false);
      }
    );

    return () => unsubHousehold();
  }, [user, householdId]);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError('Firebase Authentication não está configurado.');
      return;
    }
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
    }
  }, []);

  const signUpWithEmail = useCallback(
    async (displayName: string, email: string, password: string) => {
      const auth = getFirebaseAuth();
      if (!auth) {
        setAuthError('Firebase Authentication não está configurado.');
        return;
      }
      setAuthError(null);
      try {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const trimmedName = displayName.trim();
        if (trimmedName) {
          await updateProfile(credential.user, { displayName: trimmedName });
          await upsertUserProfile({
            uid: credential.user.uid,
            email: credential.user.email,
            displayName: trimmedName,
          });
        }
      } catch (error) {
        setAuthError(mapFirebaseAuthError(error));
      }
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError('Firebase Authentication não está configurado.');
      return;
    }
    setAuthError(null);
    try {
      await signInWithPopup(auth, getGoogleProvider());
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
    }
  }, []);

  const logout = useCallback(async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setAuthError(null);
    await signOut(auth);
  }, []);

  const householdLoading = profileLoading || householdDocLoading;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      userProfile,
      household,
      householdId,
      loading,
      householdLoading,
      isConfigured: isFirebaseConfigured,
      missingEnvVars: missingFirebaseEnvVars,
      authError,
      clearAuthError,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      logout,
    }),
    [
      user,
      userProfile,
      household,
      householdId,
      loading,
      householdLoading,
      authError,
      clearAuthError,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext deve ser usado dentro de <AuthProvider>.');
  }
  return ctx;
}
