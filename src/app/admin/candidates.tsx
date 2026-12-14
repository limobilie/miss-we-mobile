import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Switch, View } from 'react-native';

import { Bouton, C, Carte, Champ, Chargement, Ecran, Ligne, Message, Texte, espace } from '@/components/ui';
import { appelApi, urlImage, verifier, type CandidateAdmin, type Resultat } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useDonnees } from '@/lib/use-donnees';

export default function AdminCandidates() {
  const { session } = useSession();
  const [recherche, setRecherche] = useState('');
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<{ candidates: CandidateAdmin[]; total: number }>(
    `admin/candidates?q=${encodeURIComponent(recherche.trim())}`,
    { protege: true }
  );

  async function basculer(c: CandidateAdmin) {
    try {
      verifier(await appelApi<Resultat>(`admin/candidates/${c.id}/basculer`, { jeton: session?.jeton, corps: { isActive: c.isActive } }));
      recharger();
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Erreur inconnue');
    }
  }

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <Bouton titre="+ Ajouter une candidate" variante="plein" onPress={() => router.push('/admin/candidate')} />
      <Champ libelle="Rechercher" value={recherche} onChangeText={setRecherche} placeholder="Nom, village…" autoCorrect={false} />
      {chargement && !donnees ? <Chargement /> : null}
      {erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}
      {donnees?.candidates.length === 0 ? <Message texte="Aucune candidate." /> : null}
      {donnees?.candidates.map((c) => (
        <Carte key={c.id} onPress={() => router.push({ pathname: '/admin/candidate', params: { id: c.id } })}>
          <Ligne>
            <Image source={urlImage(c.photoUrl)} style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.carte2 }} contentFit="cover" />
            <View style={{ flex: 1, gap: 2 }}>
              <Texte style={{ fontWeight: '700' }}>
                {c.prenom} {c.nom}
              </Texte>
              <Texte faible style={{ fontSize: 13 }}>
                Miss {c.villeRepresentee} · {c._count.votes} voix
              </Texte>
            </View>
            <View style={{ alignItems: 'center', gap: espace.xs }}>
              <Switch value={c.isActive} onValueChange={() => basculer(c)} trackColor={{ true: C.or, false: C.carte2 }} thumbColor="#FFFFFF" />
              <Texte faible style={{ fontSize: 11 }}>
                {c.isActive ? 'Visible' : 'Masquée'}
              </Texte>
            </View>
          </Ligne>
        </Carte>
      ))}
    </Ecran>
  );
}
