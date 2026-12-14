import { router } from 'expo-router';
import { Alert, Share, Switch, View } from 'react-native';

import { Badge, Bouton, C, Carte, Chargement, Ecran, Ligne, Message, Texte, espace } from '@/components/ui';
import { appelApi, formatF, verifier, type Config, type PartenaireAdmin, type Resultat } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useDonnees } from '@/lib/use-donnees';

export default function AdminPartenaires() {
  const { session } = useSession();
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<PartenaireAdmin[]>('admin/partenaires', { protege: true });
  const config = useDonnees<Config>('config');
  if (chargement && !donnees) return <Chargement />;

  async function appliquer(p: PartenaireAdmin, actif: boolean) {
    try {
      // L'action du site attend le NOUVEL état
      const message = verifier(await appelApi<Resultat>(`admin/partenaires/${p.id}/basculer`, { jeton: session?.jeton, corps: { actif } }));
      Alert.alert(p.nom, message);
      recharger();
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Erreur inconnue');
    }
  }

  function basculer(p: PartenaireAdmin) {
    if (!p.actif) return void appliquer(p, true);
    Alert.alert(`Désactiver ${p.nom} ?`, 'Il ne pourra plus se connecter et ne touchera plus de commission. Ses gains passés restent enregistrés.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Désactiver', style: 'destructive', onPress: () => void appliquer(p, false) },
    ]);
  }

  function envoyerLien(p: PartenaireAdmin) {
    const type = p.active ? 'de nouveau mot de passe' : 'd’invitation';
    Alert.alert(`Lien ${type}`, `Un nouveau lien remplace l’ancien et part par e-mail à ${p.email}.`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Envoyer',
        onPress: async () => {
          try {
            const r = await appelApi<Resultat>(`admin/partenaires/${p.id}/lien`, { jeton: session?.jeton, corps: {} });
            const message = verifier(r);
            const lien = r.success ? r.lien : undefined;
            Alert.alert('Lien créé', `${message}\n\nCe lien est secret : ne le transmettez qu’à ${p.nom}.`, [
              { text: 'OK' },
              ...(lien ? [{ text: 'Partager (WhatsApp…)', onPress: () => void Share.share({ message: `Miss Wê – votre lien personnel : ${lien}` }) }] : []),
            ]);
          } catch (e) {
            Alert.alert('Erreur', e instanceof Error ? e.message : 'Erreur inconnue');
          }
        },
      },
    ]);
  }

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      {erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}
      <Texte faible style={{ fontSize: 13 }}>
        Chaque partenaire actif gagne {formatF(config.donnees?.commissionParVote ?? 150)} par vote confirmé.
      </Texte>
      <Bouton titre="+ Nouveau partenaire" variante="plein" onPress={() => router.push('/admin/partenaire')} />
      {donnees?.length === 0 ? <Message texte="Aucun partenaire commercial." /> : null}
      {donnees?.map((p) => (
        <Carte key={p.id} style={{ gap: espace.s }}>
          <Ligne>
            <View style={{ flex: 1, gap: 2 }}>
              <Texte style={{ fontWeight: '700' }}>{p.nom}</Texte>
              <Texte faible style={{ fontSize: 13 }}>
                {p.email}
              </Texte>
              <Texte faible style={{ fontSize: 13 }}>
                {config.donnees?.operateurs[p.operateurRetrait] ?? p.operateurRetrait} · {p.telephoneRetrait}
              </Texte>
            </View>
            <View style={{ alignItems: 'center', gap: espace.xs }}>
              <Switch value={p.actif} onValueChange={() => basculer(p)} trackColor={{ true: C.or, false: C.carte2 }} thumbColor="#FFFFFF" />
              <Badge statut={p.actif ? 'actif' : 'inactif'} />
            </View>
          </Ligne>
          <Ligne style={{ flexWrap: 'wrap', gap: espace.l }}>
            <Texte faible style={{ fontSize: 13 }}>Gagné {formatF(p.totalGagne)}</Texte>
            <Texte faible style={{ fontSize: 13 }}>En validation {formatF(p.enValidation)}</Texte>
            <Texte faible style={{ fontSize: 13 }}>Payé {formatF(p.dejaRetire)}</Texte>
            <Texte style={{ fontSize: 13, color: C.or }}>Dispo {formatF(p.disponible)}</Texte>
          </Ligne>
          {!p.active ? <Texte style={{ color: C.orange, fontSize: 13 }}>N’a pas encore activé son compte.</Texte> : null}
          <Ligne>
            <Bouton titre="Modifier" variante="secondaire" style={{ flex: 1, minHeight: 44 }} onPress={() => router.push({ pathname: '/admin/partenaire', params: { id: p.id } })} />
            <Bouton titre={p.active ? 'Lien mot de passe' : 'Renvoyer l’invitation'} variante="secondaire" style={{ flex: 1, minHeight: 44, paddingHorizontal: espace.s }} onPress={() => envoyerLien(p)} />
          </Ligne>
        </Carte>
      ))}
    </Ecran>
  );
}
