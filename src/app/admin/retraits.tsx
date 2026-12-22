import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Badge, Bouton, C, Carte, Champ, Chargement, Ecran, Ligne, Message, SousTitre, Texte, espace } from '@/components/ui';
import { appelApi, formatDate, formatF, verifier, type Config, type Resultat, type RetraitAdmin } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useMarquerVu } from '@/lib/pastilles';
import { useDonnees } from '@/lib/use-donnees';

function DemandeEnAttente({ r, operateurs, onFait }: { r: RetraitAdmin; operateurs: Record<string, string>; onFait: () => void }) {
  const { session } = useSession();
  const [reference, setReference] = useState('');
  const [motif, setMotif] = useState('');
  const [mode, setMode] = useState<'payer' | 'refuser' | null>(null);
  const [envoi, setEnvoi] = useState(false);

  async function valider() {
    if (mode === 'payer' && !reference.trim()) return Alert.alert('Référence manquante', 'Indiquez la référence du transfert Mobile Money.');
    if (mode === 'refuser' && !motif.trim()) return Alert.alert('Motif manquant', 'Indiquez pourquoi la demande est refusée.');
    setEnvoi(true);
    try {
      const corps = mode === 'payer' ? { reference: reference.trim() } : { motif: motif.trim() };
      const message = verifier(await appelApi<Resultat>(`admin/retraits/${r.id}/${mode}`, { jeton: session?.jeton, corps }));
      Alert.alert('C’est fait', message);
      onFait();
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Carte style={{ gap: espace.s, borderColor: C.orange }}>
      <Ligne>
        <Texte style={{ flex: 1, fontWeight: '800', fontSize: 20, fontVariant: ['tabular-nums'] }}>{formatF(r.montant)}</Texte>
        <Badge statut={r.statut} />
      </Ligne>
      <Texte style={{ fontWeight: '700' }}>{r.partenaire}</Texte>
      <Texte faible style={{ fontSize: 14 }} >
        À verser sur {operateurs[r.operateur] ?? r.operateur} : {r.telephone}
      </Texte>
      <Texte faible style={{ fontSize: 12 }}>
        Demandé le {formatDate(r.createdAt, true)}
        {r.soldeTotalGagne !== null ? ` · gagné au total ${formatF(r.soldeTotalGagne)}` : ''}
      </Texte>

      {mode === 'payer' ? (
        <Champ libelle="Référence du transfert" value={reference} onChangeText={setReference} autoCapitalize="characters" autoCorrect={false} />
      ) : null}
      {mode === 'refuser' ? <Champ libelle="Motif du refus" value={motif} onChangeText={setMotif} multiline /> : null}

      {mode ? (
        <Ligne>
          <Bouton titre="Retour" variante="secondaire" style={{ flex: 1 }} onPress={() => setMode(null)} />
          <Bouton
            titre={mode === 'payer' ? 'Marquer payé' : 'Refuser'}
            variante={mode === 'payer' ? 'principal' : 'danger'}
            style={{ flex: 1 }}
            chargement={envoi}
            onPress={valider}
          />
        </Ligne>
      ) : (
        <Ligne>
          <Bouton titre="Payé" style={{ flex: 1 }} onPress={() => setMode('payer')} />
          <Bouton titre="Refuser" variante="danger" style={{ flex: 1 }} onPress={() => setMode('refuser')} />
        </Ligne>
      )}
    </Carte>
  );
}

export default function AdminRetraits() {
  useMarquerVu('retraits');
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<RetraitAdmin[]>('admin/retraits', { protege: true });
  const config = useDonnees<Config>('config');
  if (chargement && !donnees) return <Chargement />;
  const operateurs = config.donnees?.operateurs ?? {};
  const enAttente = (donnees ?? []).filter((r) => r.statut === 'en_attente');
  const traites = (donnees ?? []).filter((r) => r.statut !== 'en_attente');

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      {erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}
      <SousTitre>À traiter ({enAttente.length})</SousTitre>
      <Texte faible style={{ fontSize: 13 }}>
        Faites d’abord le transfert Mobile Money, puis notez sa référence ici. Le partenaire est prévenu par e-mail.
      </Texte>
      {enAttente.length === 0 ? <Message texte="Aucune demande en attente." /> : null}
      {enAttente.map((r) => (
        <DemandeEnAttente key={r.id} r={r} operateurs={operateurs} onFait={recharger} />
      ))}

      {traites.length > 0 ? <SousTitre>Historique</SousTitre> : null}
      {traites.map((r) => (
        <Carte key={r.id} style={{ gap: 4 }}>
          <Ligne>
            <View style={{ flex: 1 }}>
              <Texte style={{ fontWeight: '700' }}>{r.partenaire}</Texte>
              <Texte faible style={{ fontSize: 12 }}>
                {formatDate(r.createdAt)} {r.reference ? `· Réf. ${r.reference}` : ''} {r.traitePar ? `· par ${r.traitePar}` : ''}
              </Texte>
              {r.motif ? <Texte faible style={{ fontSize: 12 }}>Motif : {r.motif}</Texte> : null}
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <Texte style={{ fontVariant: ['tabular-nums'] }}>{formatF(r.montant)}</Texte>
              <Badge statut={r.statut} />
            </View>
          </Ligne>
        </Carte>
      ))}
    </Ecran>
  );
}
