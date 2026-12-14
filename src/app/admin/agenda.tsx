import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Bouton, C, Carte, Chargement, Ecran, F, Message, Texte, TexteFleche, espace } from '@/components/ui';
import { formatDate, type Evenement } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

/** Agenda : même liste que /admin/agenda du site. */
export default function AdminAgenda() {
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<Evenement[]>('admin/evenements', { protege: true });
  if (chargement && !donnees) return <Chargement />;
  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <Bouton titre="+ Ajouter un événement" variante="plein" onPress={() => router.push('/admin/evenement')} />
      {erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}
      {donnees?.length === 0 ? <Message texte="Aucun événement." /> : null}
      {donnees?.map((e) => (
        <Carte key={e.id} onPress={() => router.push({ pathname: '/admin/evenement', params: { id: e.id } })} style={{ gap: 4 }}>
          {e.phase ? <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase' }}>{e.phase}</Text> : null}
          <Texte style={{ fontWeight: '700' }}>{e.titre}</Texte>
          <View style={{ flexDirection: 'row', gap: espace.m, flexWrap: 'wrap' }}>
            <TexteFleche texte={e.dateLabel || formatDate(e.date)} style={{ color: C.texte2, fontFamily: F.texte, fontSize: 13 }} />
            <Texte faible style={{ fontSize: 13 }}>· {e.lieu}</Texte>
          </View>
        </Carte>
      ))}
    </Ecran>
  );
}
