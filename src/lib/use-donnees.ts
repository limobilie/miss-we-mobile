import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { appelApi } from '@/lib/api';
import { useSession } from '@/lib/session';

/**
 * Charge une adresse de l'API et la recharge à chaque retour sur l'écran.
 * `protege` : envoie le jeton de la session (espaces partenaire et admin).
 */
export function useDonnees<T>(chemin: string | null, { protege = false } = {}) {
  const { session } = useSession();
  const jeton = protege ? session?.jeton : undefined;
  const [donnees, setDonnees] = useState<T | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(true);
  const [actualisation, setActualisation] = useState(false);
  const dernier = useRef(0);

  const charger = useCallback(
    async (manuel = false) => {
      if (!chemin || (protege && !jeton)) return;
      const numero = ++dernier.current;
      if (manuel) setActualisation(true);
      try {
        const r = await appelApi<T>(chemin, { jeton });
        if (numero === dernier.current) {
          setDonnees(r);
          setErreur(null);
        }
      } catch (e) {
        if (numero === dernier.current) setErreur(e instanceof Error ? e.message : 'Erreur inconnue');
      } finally {
        if (numero === dernier.current) {
          setChargement(false);
          setActualisation(false);
        }
      }
    },
    [chemin, jeton, protege]
  );

  useFocusEffect(
    useCallback(() => {
      void charger();
    }, [charger])
  );

  return { donnees, erreur, chargement, actualisation, recharger: () => charger(true) };
}
