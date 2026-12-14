import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Bouton, C, Carte, Champ, Chargement, Ecran, F, Ligne, Message, Texte, TitreOr, espace } from '@/components/ui';
import { appelApi, urlImage, type Candidate } from '@/lib/api';
import { FORMULES, OPERATEURS } from '@/lib/contenu';
import { useDonnees } from '@/lib/use-donnees';

type Etape = 'montant' | 'paiement' | 'attente' | 'merci';
const xof = (n: number) => `${n.toLocaleString('fr-FR')} XOF`;

/** Fenêtre de vote du site (VoteModal) : montant → numéro Mobile Money → confirmation. */
export default function Voter() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { donnees, erreur, chargement, recharger } = useDonnees<Candidate[]>('candidates');
  const candidate = donnees?.find((c) => c.id === id);

  const [etape, setEtape] = useState<Etape>('montant');
  const [formule, setFormule] = useState(FORMULES[0]);
  const [operateur, setOperateur] = useState(OPERATEURS[0].id);
  const [telephone, setTelephone] = useState('');
  const [transaction, setTransaction] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState('');

  if (chargement && !donnees) return <Chargement />;
  if (!candidate) {
    return (
      <Ecran>
        <Message texte={erreur ?? 'Candidate introuvable.'} erreur onReessayer={recharger} />
      </Ecran>
    );
  }
  const op = OPERATEURS.find((o) => o.id === operateur)!;

  async function payer() {
    setMessage('');
    const tel = telephone.replace(/[\s.-]/g, '');
    if (!/^\d{10}$/.test(tel)) return setMessage('Numéro de téléphone invalide (10 chiffres).');
    setEnvoi(true);
    try {
      const r = await appelApi<{ success: boolean; transactionId?: string; error?: string }>('vote', {
        corps: { candidateId: candidate!.id, telephone: tel, montant: formule.montant, operateur },
      });
      if (!r.success || !r.transactionId) throw new Error(r.error || 'Impossible d’initialiser le paiement.');
      setTransaction(r.transactionId);
      setEtape('attente');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Erreur');
    } finally {
      setEnvoi(false);
    }
  }

  async function confirmer() {
    setMessage('');
    setEnvoi(true);
    try {
      const r = await appelApi<{ success: boolean; error?: string }>('vote/confirmer', { corps: { transactionId: transaction } });
      if (!r.success) throw new Error(r.error || 'La vérification a échoué.');
      setEtape('merci');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Erreur');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Ecran>
      <Stack.Screen options={{ title: `Soutenir ${candidate.prenom}` }} />
      <View style={{ alignItems: 'center', gap: espace.s }}>
        <Image source={{ uri: urlImage(candidate.photoUrl) }} style={{ width: 96, height: 96, borderRadius: 48, borderWidth: 2, borderColor: C.or }} contentFit="cover" />
        <TitreOr style={{ fontSize: 28 }}>Soutenir {candidate.prenom}</TitreOr>
        <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' }}>Miss {candidate.villeRepresentee}</Text>
      </View>

      {etape === 'montant' ? (
        <>
          <Texte centre faible>
            Choisissez le montant de votre soutien.
          </Texte>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espace.m }}>
            {FORMULES.map((f) => {
              const actif = f.montant === formule.montant;
              return (
                <Pressable
                  key={f.montant}
                  onPress={() => setFormule(f)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: actif }}
                  style={{ flexBasis: '47%', flexGrow: 1, padding: espace.l, borderRadius: 12, borderWidth: 1, borderColor: actif ? C.or : C.bordLeger, backgroundColor: actif ? 'rgba(212,175,55,0.14)' : 'rgba(255,255,255,0.04)', gap: 6, alignItems: 'center' }}>
                  <Text style={{ color: actif ? C.orClair : C.texte, fontFamily: F.titre, fontSize: 24 }}>{xof(f.montant)}</Text>
                  <View style={{ borderRadius: 999, backgroundColor: actif ? C.or : 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 2 }}>
                    <Text style={{ color: actif ? '#000' : C.texte2, fontFamily: F.sousTitreGras, fontSize: 11 }}>
                      {f.voix} {f.voix > 1 ? 'votes' : 'vote'}
                    </Text>
                  </View>
                  <Text style={{ color: C.texte3, fontFamily: F.texte, fontSize: 12 }}>{f.libelle}</Text>
                </Pressable>
              );
            })}
          </View>
          <Bouton titre="Continuer" variante="plein" onPress={() => setEtape('paiement')} />
        </>
      ) : null}

      {etape === 'paiement' ? (
        <>
          <Texte centre faible>
            Entrez votre numéro Mobile Money.
          </Texte>
          <View style={{ flexDirection: 'row', gap: espace.s }}>
            {OPERATEURS.map((o) => {
              const actif = o.id === operateur;
              return (
                <Pressable
                  key={o.id}
                  onPress={() => setOperateur(o.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: actif }}
                  style={{ flex: 1, paddingVertical: espace.m, borderRadius: 10, alignItems: 'center', borderWidth: 1.5, borderColor: actif ? o.couleur : C.bordLeger, backgroundColor: actif ? `${o.couleur}26` : 'rgba(255,255,255,0.04)' }}>
                  <Text style={{ color: actif ? o.couleur : C.texte2, fontFamily: F.texteGras, fontSize: 13, textAlign: 'center' }}>{o.libelle}</Text>
                </Pressable>
              );
            })}
          </View>
          <Champ libelle="Numéro de téléphone" value={telephone} onChangeText={setTelephone} keyboardType="phone-pad" placeholder="07 00 00 00 00" maxLength={14} autoComplete="tel" />
          <Carte style={{ gap: espace.s }}>
            <Ligne style={{ justifyContent: 'space-between' }}>
              <Texte faible>Candidate</Texte>
              <Texte>{candidate.prenom} {candidate.nom}</Texte>
            </Ligne>
            <Ligne style={{ justifyContent: 'space-between' }}>
              <Texte faible>Votes</Texte>
              <Texte>{formule.voix}</Texte>
            </Ligne>
            <Ligne style={{ justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.bordLeger, paddingTop: espace.s }}>
              <Texte style={{ fontWeight: '700' }}>Total à payer</Texte>
              <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 22 }}>{xof(formule.montant)}</Text>
            </Ligne>
          </Carte>
          {message ? <Texte style={{ color: C.rouge }}>{message}</Texte> : null}
          <Ligne>
            <Bouton titre="Retour" variante="secondaire" onPress={() => setEtape('montant')} style={{ flex: 1 }} />
            <Bouton titre="Payer" variante="plein" onPress={payer} chargement={envoi} style={{ flex: 1 }} />
          </Ligne>
        </>
      ) : null}

      {etape === 'attente' ? (
        <Carte style={{ alignItems: 'center', gap: espace.m, paddingVertical: espace.xl }}>
          <Ionicons name="phone-portrait-outline" size={48} color={C.or} />
          <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 26 }}>Paiement en attente</Text>
          <Texte centre faible>
            Veuillez confirmer le paiement de {xof(formule.montant)} sur votre téléphone via {op.libelle}.
          </Texte>
          <Texte centre style={{ fontSize: 12 }} faible>
            ID Transaction
          </Texte>
          <Text selectable style={{ color: C.orClair, fontFamily: F.texteGras, fontSize: 14 }}>{transaction}</Text>
          {message ? <Texte style={{ color: C.rouge }}>{message}</Texte> : null}
          <Bouton titre="J’ai validé le paiement sur mon mobile" variante="plein" onPress={confirmer} chargement={envoi} style={{ alignSelf: 'stretch' }} />
        </Carte>
      ) : null}

      {etape === 'merci' ? (
        <Carte style={{ alignItems: 'center', gap: espace.m, paddingVertical: espace.xl }}>
          <Ionicons name="checkmark-circle-outline" size={56} color={C.vert} />
          <TitreOr style={{ fontSize: 28 }}>Merci pour votre vote !</TitreOr>
          <Texte centre>
            Vos {formule.voix} votes pour {candidate.prenom} sont enregistrés. Ils seront comptabilisés dès que votre paiement sera confirmé par l’opérateur.
          </Texte>
          <Texte centre faible style={{ fontSize: 13 }}>
            Conservez votre ID de transaction : <Text selectable style={{ color: C.orClair }}>{transaction}</Text>
          </Texte>
          <Bouton titre="Fermer" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} />
        </Carte>
      ) : null}
    </Ecran>
  );
}
