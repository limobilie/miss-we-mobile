import { Redirect, Stack } from 'expo-router';

import { Chargement, ENTETE } from '@/components/ui';
import { useSession } from '@/lib/session';

/** Espace partenaire : réservé à une session « partenaire » (le serveur vérifie aussi). */
export default function PartenaireLayout() {
  const { session, chargement } = useSession();
  if (chargement) return <Chargement />;
  if (session?.role !== 'partenaire') return <Redirect href="/menu" />;
  return (
    <Stack screenOptions={ENTETE}>
      <Stack.Screen name="index" options={{ title: 'Mon espace' }} />
      <Stack.Screen name="historique" options={{ title: 'Historique des gains' }} />
      <Stack.Screen name="profil" options={{ title: 'Mon profil' }} />
    </Stack>
  );
}
