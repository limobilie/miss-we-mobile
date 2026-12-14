import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Badge, Bouton, C, Carte, Champ, Chargement, Chiffre, Ecran, Ligne, Message, SousTitre, Texte, Titre, espace } from '@/components/ui';
import { appelApi, formatDate, formatF, verifier, type Config, type Resultat, type TableauPartenaire } from '@/lib/api';
import { LigneDeGain } from '@/components/ligne-gain';
import { useSession } from '@/lib/session';
import { useDonnees } from '@/lib/use-donnees';

export default function TableauDeBord() {
  const { session } = useSession();
  const { donnees: t, erreur, chargement, actualisation, recharger } = useDonnees<TableauPartenaire>('partenaire/tableau', { protege: true });
  const config = useDonnees<Config>('config');
  const [montant, setMontant] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [retour, setRetour] = useState<{ ok: boolean; texte: string } | null>(null);

  if (chargement && !t) return <Chargement />;
  if (!t) return <Ecran><Message texte={erreur ?? 'Erreur'} erreur onReessayer={recharger} /></Ecran>;

  const minimum = config.donnees?.retraitMinimum ?? 5000;
  const operateur = config.donnees?.operateurs[t.profil.operateurRetrait] ?? t.profil.operateurRetrait;
  const enAttente = t.retraits.some((r) => r.statut === 'en_attente');
  const maxJour = Math.max(1, ...t.parJour.map((j) => j.montant));

  async function demander() {
    setRetour(null);
    const m = Number(montant.replace(/\s/g, ''));
    if (!Number.isInteger(m) || m <= 0) return setRetour({ ok: false, texte: 'Indiquez un montant en francs.' });
    setEnvoi(true);
    try {
      const r = await appelApi<Resultat>('partenaire/retraits', { jeton: session?.jeton, corps: { montant: m } });
      setRetour({ ok: true, texte: verifier(r) });
      setMontant('');
      recharger();
    } catch (e) {
      setRetour({ ok: false, texte: e instanceof Error ? e.message : 'Erreur inconnue' });
    } finally {
      setEnvoi(false);
    }
  }

  function annuler(id: string) {
    Alert.alert('Annuler la demande ?', 'Le montant redevient disponible.', [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui, annuler',
        style: 'destructive',
        onPress: async () => {
          try {
            verifier(await appelApi<Resultat>(`partenaire/retraits/${id}/annuler`, { jeton: session?.jeton, corps: {} }));
            recharger();
          } catch (e) {
            Alert.alert('Erreur', e instanceof Error ? e.message : 'Erreur inconnue');
          }
        },
      },
    ]);
  }

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <View style={{ gap: 2 }}>
        <SousTitre>Bonjour</SousTitre>
        <Titre>{t.profil.nom}</Titre>
      </View>

      <Carte style={{ borderColor: C.or }}>
        <Texte faible style={{ fontSize: 12, textTransform: 'uppercase' }}>
          Solde disponible
        </Texte>
        <Texte style={{ fontSize: 34, fontWeight: '800', color: C.or, fontVariant: ['tabular-nums'] }} >{formatF(t.solde.disponible)}</Texte>
        <Texte faible style={{ fontSize: 13 }}>
          Gagné au total {formatF(t.solde.totalGagne)} · déjà retiré {formatF(t.solde.dejaRetire)}
          {t.solde.enAttente ? ` · en attente ${formatF(t.solde.enAttente)}` : ''}
          {t.solde.enValidation ? ` · en validation ${formatF(t.solde.enValidation)}` : ''}
        </Texte>
      </Carte>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espace.m }}>
        <Chiffre libelle="Votes aujourd’hui" valeur={t.votesDuJour} />
        <Chiffre libelle="Gains aujourd’hui" valeur={formatF(t.gainsDuJour)} couleur={C.vert} />
      </View>

      <Carte>
        <Texte style={{ fontWeight: '700' }}>7 derniers jours</Texte>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: espace.s, height: 110, marginTop: espace.s }}>
          {t.parJour.map((j) => (
            <View key={j.date} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <View style={{ width: '70%', height: Math.max(3, (Math.max(0, j.montant) / maxJour) * 80), backgroundColor: C.or, borderRadius: 4 }} />
              <Texte faible style={{ fontSize: 11 }}>
                {new Date(j.date).toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 3)}
              </Texte>
            </View>
          ))}
        </View>
      </Carte>

      <Carte style={{ gap: espace.m }}>
        <Titre style={{ fontSize: 18 }}>Demander un retrait</Titre>
        <Texte faible style={{ fontSize: 14 }}>
          Versé sur {operateur} au {t.profil.telephoneRetrait}. Minimum {formatF(minimum)}.
        </Texte>
        {enAttente ? (
          <Texte style={{ color: C.orange }}>Une demande est déjà en attente de traitement.</Texte>
        ) : (
          <>
            <Champ libelle="Montant (F CFA)" value={montant} onChangeText={setMontant} keyboardType="number-pad" placeholder={String(minimum)} />
            <Bouton titre="Envoyer la demande" onPress={demander} chargement={envoi} desactive={t.solde.disponible < minimum} />
            {t.solde.disponible < minimum ? <Texte faible style={{ fontSize: 13 }}>Solde insuffisant pour un retrait.</Texte> : null}
            <Texte faible style={{ fontSize: 12 }}>Chaque gain devient retirable 48 h après le vote.</Texte>
          </>
        )}
        {retour ? <Texte style={{ color: retour.ok ? C.vert : C.rouge }}>{retour.texte}</Texte> : null}
      </Carte>

      {t.retraits.length > 0 ? (
        <Carte>
          <Titre style={{ fontSize: 18 }}>Mes retraits</Titre>
          {t.retraits.map((r) => (
            <View key={r.id} style={{ paddingVertical: espace.s, borderBottomWidth: 0.5, borderBottomColor: C.bord, gap: 4 }}>
              <Ligne>
                <Texte style={{ flex: 1, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{formatF(r.montant)}</Texte>
                <Badge statut={r.statut} />
              </Ligne>
              <Texte faible style={{ fontSize: 12 }}>
                Demandé le {formatDate(r.createdAt, true)}
                {r.reference ? ` · Réf. ${r.reference}` : ''}
              </Texte>
              {r.motif ? <Texte faible style={{ fontSize: 12 }}>Motif : {r.motif}</Texte> : null}
              {r.statut === 'en_attente' ? <Bouton titre="Annuler la demande" variante="danger" onPress={() => annuler(r.id)} /> : null}
            </View>
          ))}
        </Carte>
      ) : null}

      <Carte>
        <Ligne>
          <Titre style={{ fontSize: 18, flex: 1 }}>Derniers gains</Titre>
        </Ligne>
        {t.derniers.length === 0 ? <Texte faible>Aucun vote confirmé pour le moment.</Texte> : t.derniers.map((l) => <LigneDeGain key={l.id} l={l} />)}
      </Carte>

      <Bouton titre="Tout l’historique" variante="secondaire" onPress={() => router.push('/partenaire/historique')} />
      <Bouton titre="Mon profil et mot de passe" variante="secondaire" onPress={() => router.push('/partenaire/profil')} />
    </Ecran>
  );
}
