import Ionicons from '@expo/vector-icons/Ionicons';
import * as Updates from 'expo-updates';
import { useEffect, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, F, espace } from '@/components/ui';

/**
 * Mises à jour à distance (EAS Update) : quand une nouvelle version est publiée,
 * l'appli la télécharge toute seule (au démarrage et à chaque retour dans l'appli),
 * puis propose de redémarrer pour l'appliquer. Sans redémarrage, elle s'applique
 * à la prochaine ouverture.
 */
export function BandeauMiseAJour() {
  const { isUpdatePending } = Updates.useUpdates();
  const [masque, setMasque] = useState(false);
  const { bottom } = useSafeAreaInsets();

  useEffect(() => {
    if (!Updates.isEnabled) return; // Expo Go, mode développement
    let enCours = false;
    async function verifier() {
      if (enCours) return;
      enCours = true;
      try {
        const r = await Updates.checkForUpdateAsync();
        if (r.isAvailable) await Updates.fetchUpdateAsync();
      } catch {
        // Pas de réseau : on réessaiera au prochain retour dans l'appli
      } finally {
        enCours = false;
      }
    }
    const abonnement = AppState.addEventListener('change', (etat) => {
      if (etat === 'active') void verifier();
    });
    return () => abonnement.remove();
  }, []);

  if (!isUpdatePending || masque) return null;
  return (
    <View
      style={{
        position: 'absolute',
        left: espace.m,
        right: espace.m,
        bottom: bottom + 70,
        zIndex: 1000,
        flexDirection: 'row',
        alignItems: 'center',
        gap: espace.m,
        padding: espace.m,
        borderRadius: 14,
        backgroundColor: C.fondFonce,
        borderWidth: 1,
        borderColor: C.or,
      }}>
      <Ionicons name="sparkles" size={20} color={C.or} />
      <Text style={{ flex: 1, color: C.texte, fontFamily: F.texteMoyen, fontSize: 14 }}>Nouvelle version prête.</Text>
      <Pressable onPress={() => void Updates.reloadAsync()} accessibilityRole="button" style={({ pressed }) => ({ backgroundColor: C.or, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, opacity: pressed ? 0.8 : 1 })}>
        <Text style={{ color: '#000', fontFamily: F.texteGras, fontSize: 13 }}>Redémarrer</Text>
      </Pressable>
      <Pressable onPress={() => setMasque(true)} accessibilityLabel="Plus tard" hitSlop={10}>
        <Ionicons name="close" size={20} color={C.texte3} />
      </Pressable>
    </View>
  );
}

/** « Version 1.0.0 · mise à jour du 16/12/2026 » (date affichée seulement après une mise à jour à distance). */
export function texteVersion(version: string | undefined) {
  const base = `Version ${version ?? '—'}`;
  if (!Updates.isEnabled || Updates.isEmbeddedLaunch || !Updates.createdAt) return base;
  return `${base} · mise à jour du ${Updates.createdAt.toLocaleDateString('fr-FR')}`;
}
