import * as SecureStore from 'expo-secure-store';
import { useFocusEffect } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';

import { appelApi } from '@/lib/api';
import { mettreChiffreIcone, quandNotificationRecue, retirerNotificationsDe, signalerVu, type EcranNotifie } from '@/lib/notifications';
import { useSession } from '@/lib/session';

/**
 * Pastilles rouges « à la Facebook » pour l'admin : un chiffre sur l'icône de l'application
 * et sur les lignes du menu admin (dossiers, votes, retraits). Le chiffre compte ce qui est
 * arrivé depuis la dernière fois que l'admin a OUVERT l'écran : dès qu'il le regarde, la
 * pastille disparaît (et les notifications de ce type quittent le volet du téléphone).
 * La date « vu le » de chaque écran est gardée sur ce téléphone ET envoyée au site, qui met
 * le bon chiffre dans chaque notification (utile sur iPhone, quand l'appli est fermée).
 */

export type TypePastille = 'dossiers' | 'votes' | 'retraits';
type Compteurs = Record<TypePastille, number>;

const TYPES: TypePastille[] = ['dossiers', 'votes', 'retraits'];
const ECRAN: Record<TypePastille, EcranNotifie> = { dossiers: '/admin/inscriptions', votes: '/admin/votes', retraits: '/admin/retraits' };
const CLE = (t: TypePastille) => `misswe-vu-${t}`;
const ZERO: Compteurs = { dossiers: 0, votes: 0, retraits: 0 };

const coffre = {
  lire: (t: TypePastille) => (Platform.OS === 'web' ? Promise.resolve(null) : SecureStore.getItemAsync(CLE(t)).catch(() => null)),
  ecrire: (t: TypePastille, v: string) => (Platform.OS === 'web' ? Promise.resolve() : SecureStore.setItemAsync(CLE(t), v).catch(() => {})),
};

type Valeur = { compteurs: Compteurs; total: number; marquerVu: (t: TypePastille) => void; actualiser: () => void };
const Contexte = createContext<Valeur>({ compteurs: ZERO, total: 0, marquerVu: () => {}, actualiser: () => {} });

export function FournisseurPastilles({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const jeton = session?.role === 'admin' ? session.jeton : null;
  const [lus, setCompteurs] = useState<Compteurs>(ZERO);
  // Plus d'admin connecté (déconnexion) : plus aucune pastille
  const compteurs = jeton ? lus : ZERO;
  /** Écart entre l'horloge du serveur et celle du téléphone (ms). */
  const ecart = useRef(0);
  /** Écrans regardés pendant qu'une lecture était en cours : leur chiffre reste à 0. */
  const vusRecemment = useRef(new Set<TypePastille>());

  const actualiser = useCallback(async () => {
    if (!jeton) return;
    vusRecemment.current.clear();
    const dates = await Promise.all(TYPES.map(async (t) => [t, (await coffre.lire(t)) ?? ''] as const));
    const requete = dates.map(([t, d]) => `${t}=${encodeURIComponent(d)}`).join('&');
    try {
      const r = await appelApi<Compteurs & { maintenant: string }>(`admin/alertes?${requete}`, { jeton });
      const serveur = new Date(r.maintenant).getTime();
      if (!isNaN(serveur)) ecart.current = serveur - Date.now();
      const nouveaux = { ...ZERO };
      for (const t of TYPES) nouveaux[t] = vusRecemment.current.has(t) ? 0 : Number(r[t]) || 0;
      setCompteurs(nouveaux);
    } catch {
      // Pas de réseau : on garde les derniers chiffres
    }
  }, [jeton]);

  const marquerVu = useCallback((t: TypePastille) => {
    vusRecemment.current.add(t);
    const date = new Date(Date.now() + ecart.current).toISOString();
    void coffre.ecrire(t, date);
    // Le site aussi : chiffre exact dans la prochaine notification, même appli fermée
    if (jeton) void signalerVu(jeton, t, date);
    void retirerNotificationsDe(ECRAN[t]);
    setCompteurs((c) => (c[t] ? { ...c, [t]: 0 } : c));
  }, [jeton]);

  // Au démarrage, au retour dans l'application, et à chaque notification reçue appli ouverte
  useEffect(() => {
    if (!jeton) return;
    const premier = setTimeout(() => void actualiser(), 300);
    const etat = AppState.addEventListener('change', (e) => e === 'active' && void actualiser());
    const arret = quandNotificationRecue(() => void actualiser());
    return () => {
      clearTimeout(premier);
      etat.remove();
      arret();
    };
  }, [jeton, actualiser]);

  const total = compteurs.dossiers + compteurs.votes + compteurs.retraits;

  // Le chiffre de l'icône suit toujours le total (0 = plus de pastille)
  useEffect(() => {
    void mettreChiffreIcone(total);
  }, [total]);

  const valeur = useMemo(() => ({ compteurs, total, marquerVu, actualiser: () => void actualiser() }), [compteurs, total, marquerVu, actualiser]);
  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function usePastilles() {
  return useContext(Contexte);
}

/** À placer dans un écran admin : l'ouvrir efface sa pastille. */
export function useMarquerVu(t: TypePastille) {
  const { marquerVu } = usePastilles();
  useFocusEffect(
    useCallback(() => {
      marquerVu(t);
    }, [marquerVu, t])
  );
}
