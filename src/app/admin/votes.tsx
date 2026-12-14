import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Badge, Bouton, C, Carte, Chargement, Choix, Ecran, Ligne, Message, Texte, espace } from '@/components/ui';
import { appelApi, formatDate, formatF, verifier, type VoteAdmin } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useDonnees } from '@/lib/use-donnees';

type Statut = 'pending' | 'success' | 'failed' | '';

export default function AdminVotes() {
  const { session } = useSession();
  const [filtre, setFiltre] = useState<Statut>('pending');
  const [page, setPage] = useState(1);
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<{ votes: VoteAdmin[]; total: number; pages: number }>(
    `admin/votes?page=${page}${filtre ? `&statut=${filtre}` : ''}`,
    { protege: true }
  );

  const [export_, setExport] = useState(false);

  /** Export CSV : même fichier que le bouton « Exporter » du site, partagé depuis le téléphone. */
  async function exporter() {
    setExport(true);
    try {
      const { csv } = await appelApi<{ csv: string }>('admin/votes-export', { jeton: session?.jeton });
      const fichier = new File(Paths.cache, `votes-miss-we-${new Date().toISOString().slice(0, 10)}.csv`);
      if (fichier.exists) fichier.delete();
      fichier.create();
      await fichier.write('\uFEFF' + csv); // BOM : accents corrects dans Excel
      await Sharing.shareAsync(fichier.uri, { mimeType: 'text/csv', dialogTitle: 'Exporter les votes', UTI: 'public.comma-separated-values-text' });
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Export impossible.');
    } finally {
      setExport(false);
    }
  }

  function changer(v: VoteAdmin, statut: 'success' | 'failed' | 'pending') {
    const libelle = statut === 'success' ? 'confirmer' : statut === 'failed' ? 'marquer comme échoué' : 'remettre en attente';
    Alert.alert(
      `${libelle[0].toUpperCase()}${libelle.slice(1)} ce vote ?`,
      `${formatF(v.montant)} · ${v.nombreVotes} voix pour ${v.candidate.prenom} ${v.candidate.nom}.\nRéf. ${v.transactionId}\n\nVérifiez d’abord le relevé de l’opérateur : un vote confirmé crée les commissions des partenaires.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Oui',
          style: statut === 'success' ? 'default' : 'destructive',
          onPress: async () => {
            try {
              verifier(await appelApi<{ success: boolean; error?: string }>(`admin/votes/${v.id}/statut`, { jeton: session?.jeton, corps: { statut } }));
              recharger();
            } catch (e) {
              Alert.alert('Erreur', e instanceof Error ? e.message : 'Erreur inconnue');
            }
          },
        },
      ]
    );
  }

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <Bouton titre="Exporter en CSV (Excel)" variante="secondaire" onPress={exporter} chargement={export_} />
      <Choix<Statut>
        options={[
          { valeur: 'pending', libelle: 'En attente' },
          { valeur: 'success', libelle: 'Confirmés' },
          { valeur: 'failed', libelle: 'Échoués' },
          { valeur: '', libelle: 'Tous' },
        ]}
        valeur={filtre}
        onChange={(v) => {
          setFiltre(v);
          setPage(1);
        }}
      />
      {chargement && !donnees ? <Chargement /> : null}
      {erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}
      {donnees ? (
        <>
          <Texte faible>{donnees.total} paiement(s)</Texte>
          {donnees.votes.length === 0 ? <Message texte="Aucun vote." /> : null}
          {donnees.votes.map((v) => (
            <Carte key={v.id} style={{ gap: espace.s }}>
              <Ligne>
                <View style={{ flex: 1 }}>
                  <Texte style={{ fontWeight: '700' }}>
                    {v.candidate.prenom} {v.candidate.nom}
                  </Texte>
                  <Texte faible style={{ fontSize: 13 }}>
                    {formatF(v.montant)} · {v.nombreVotes} voix · {v.telephone}
                  </Texte>
                </View>
                <Badge statut={v.statut} />
              </Ligne>
              <Texte faible style={{ fontSize: 12 }} >
                {formatDate(v.createdAt, true)} · {v.transactionId}
              </Texte>
              <Ligne>
                {v.statut !== 'success' ? <Bouton titre="Confirmer" style={{ flex: 1, minHeight: 40 }} onPress={() => changer(v, 'success')} /> : null}
                {v.statut !== 'failed' ? <Bouton titre="Échec" variante="danger" style={{ flex: 1, minHeight: 40 }} onPress={() => changer(v, 'failed')} /> : null}
                {v.statut !== 'pending' ? <Bouton titre="En attente" variante="secondaire" style={{ flex: 1, minHeight: 40 }} onPress={() => changer(v, 'pending')} /> : null}
              </Ligne>
            </Carte>
          ))}
          {donnees.pages > 1 ? (
            <Ligne>
              <Bouton titre="‹" variante="secondaire" style={{ flex: 1 }} desactive={page <= 1} onPress={() => setPage(page - 1)} />
              <Texte faible>
                {page} / {donnees.pages}
              </Texte>
              <Bouton titre="›" variante="secondaire" style={{ flex: 1 }} desactive={page >= donnees.pages} onPress={() => setPage(page + 1)} />
            </Ligne>
          ) : null}
        </>
      ) : null}
      <Texte style={{ color: C.texte3, fontSize: 12 }}>Tirez vers le bas pour actualiser.</Texte>
    </Ecran>
  );
}
