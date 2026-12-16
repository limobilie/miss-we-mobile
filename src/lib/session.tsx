import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { appelApi, quandSessionExpire, type Role } from '@/lib/api';
import { desactiverNotifications } from '@/lib/notifications';

/**
 * Session de l'admin ou du partenaire connecté.
 * Le jeton est rangé dans le coffre sécurisé du téléphone (Keychain sur iPhone,
 * Keystore sur Android), jamais en clair. Le mot de passe, lui, n'est jamais gardé.
 */
type Session = { jeton: string; role: Role; email: string; expireLe: string };

type ContexteSession = {
  session: Session | null;
  chargement: boolean;
  connecter: (email: string, motDePasse: string, type: Role) => Promise<Role>;
  deconnecter: () => Promise<void>;
};

const CLE = 'misswe.session';
const Contexte = createContext<ContexteSession | null>(null);

// Sur le web (aperçu dans le navigateur), le coffre n'existe pas : session en mémoire seulement
const coffre = {
  lire: () => (Platform.OS === 'web' ? Promise.resolve(null) : SecureStore.getItemAsync(CLE)),
  ecrire: (v: string) => (Platform.OS === 'web' ? Promise.resolve() : SecureStore.setItemAsync(CLE, v)),
  effacer: () => (Platform.OS === 'web' ? Promise.resolve() : SecureStore.deleteItemAsync(CLE)),
};

export function FournisseurSession({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    coffre
      .lire()
      .then((brut) => {
        if (!brut) return;
        const s = JSON.parse(brut) as Session;
        if (new Date(s.expireLe).getTime() > Date.now()) setSession(s);
        else coffre.effacer();
      })
      .catch(() => {})
      .finally(() => setChargement(false));
  }, []);

  const deconnecter = useCallback(async () => {
    const avant = await coffre.lire().catch(() => null);
    setSession(null);
    await coffre.effacer().catch(() => {});
    // Un admin qui se déconnecte ne reçoit plus les notifications sur ce téléphone
    try {
      const s = avant ? (JSON.parse(avant) as Session) : null;
      if (s?.role === 'admin') await desactiverNotifications(s.jeton);
    } catch {
      // session illisible : rien à désactiver
    }
  }, []);

  // Jeton refusé par le serveur (expiré, mot de passe changé, compte désactivé) : on déconnecte
  useEffect(() => {
    quandSessionExpire(() => void deconnecter());
    return () => quandSessionExpire(null);
  }, [deconnecter]);

  const connecter = useCallback(async (email: string, motDePasse: string, type: Role) => {
    const r = await appelApi<{ jeton: string; expireLe: string; role: Role; email: string }>('connexion', {
      corps: { email: email.trim().toLowerCase(), password: motDePasse, type },
    });
    const s: Session = { jeton: r.jeton, role: r.role, email: r.email, expireLe: r.expireLe };
    await coffre.ecrire(JSON.stringify(s)).catch(() => {});
    setSession(s);
    return r.role;
  }, []);

  const valeur = useMemo(() => ({ session, chargement, connecter, deconnecter }), [session, chargement, connecter, deconnecter]);
  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useSession() {
  const c = useContext(Contexte);
  if (!c) throw new Error('useSession doit être utilisé dans FournisseurSession');
  return c;
}
