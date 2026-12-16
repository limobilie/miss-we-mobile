import { Redirect, Stack } from 'expo-router';
import { useEffect } from 'react';

import { Chargement, ENTETE } from '@/components/ui';
import { activerNotifications, notificationsEnregistrees } from '@/lib/notifications';
import { useSession } from '@/lib/session';

/** Administration : réservée à une session « admin » (le serveur vérifie aussi). */
export default function AdminLayout() {
  const { session, chargement } = useSession();
  const jeton = session?.role === 'admin' ? session.jeton : null;

  // Première ouverture de l'espace admin sur ce téléphone : on propose les notifications
  useEffect(() => {
    if (!jeton) return;
    notificationsEnregistrees()
      .then((deja) => (deja ? null : activerNotifications(jeton)))
      .catch(() => {});
  }, [jeton]);

  if (chargement) return <Chargement />;
  if (session?.role !== 'admin') return <Redirect href="/" />;
  return (
    <Stack screenOptions={ENTETE}>
      <Stack.Screen name="index" options={{ title: 'Administration' }} />
      <Stack.Screen name="votes" options={{ title: 'Votes' }} />
      <Stack.Screen name="candidates" options={{ title: 'Candidates' }} />
      <Stack.Screen name="retraits" options={{ title: 'Retraits' }} />
      <Stack.Screen name="partenaires" options={{ title: 'Partenaires commerciaux' }} />
      <Stack.Screen name="profil" options={{ title: 'Mon compte' }} />
      <Stack.Screen name="statistiques" options={{ title: 'Statistiques' }} />
      <Stack.Screen name="candidate" options={{ title: 'Candidate' }} />
      <Stack.Screen name="inscriptions" options={{ title: 'Dossiers de candidature' }} />
      <Stack.Screen name="inscription" options={{ title: 'Dossier' }} />
      <Stack.Screen name="partenaire" options={{ title: 'Partenaire commercial' }} />
      <Stack.Screen name="agenda" options={{ title: 'Agenda' }} />
      <Stack.Screen name="evenement" options={{ title: 'Événement' }} />
      <Stack.Screen name="sponsors" options={{ title: 'Partenaires (sponsors)' }} />
      <Stack.Screen name="sponsor" options={{ title: 'Partenaire' }} />
      <Stack.Screen name="medias" options={{ title: 'Médias du site' }} />
      <Stack.Screen name="contenus" options={{ title: 'Contenus des pages' }} />
      <Stack.Screen name="contenu" options={{ title: 'Contenu' }} />
    </Stack>
  );
}
