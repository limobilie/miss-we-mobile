import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Bouton, C, Carte, Champ, Chargement, Ecran, F, Ligne, Message, Texte, TitreOr, espace } from '@/components/ui';
import { appelApi, urlImage, type Candidate } from '@/lib/api';
import { FORMULES } from '@/lib/contenu';
import { useContenu } from '@/lib/contenu-site';
import { normaliserReference, numeroLisible, operateursOuverts, referenceValide } from '@/lib/paiement-vote';
import { useDonnees } from '@/lib/use-donnees';

type Etape = 'montant' | 'paiement' | 'merci';
const xof = (n: number) => `${n.toLocaleString('fr-FR')} XOF`;

/**
 * Vote payé par Mobile Money, sans agrégateur (comme la fenêtre de vote du site) :
 * montant → la votante envoie l'argent au numéro du comité puis recopie la référence
 * du SMS → vote « en attente », compté après vérification par le comité.
 */
export default function Voter() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { donnees, erreur, chargement, recharger } = useDonnees<Candidate[]>('candidates');
  const reglages = useContenu('vote');
  const candidate = donnees?.find((c) => c.id === id);

  const [etape, setEtape] = useState<Etape>('montant');
  const [formule, setFormule] = useState(FORMULES[0]);
  const [operateur, setOperateur] = useState('');
  const [telephone, setTelephone] = useState('');
  const [reference, setReference] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState('');

  if ((chargement && !donnees) || (reglages.chargement && !reglages.donnees)) return <Chargement />;
  if (!candidate) {
    return (
      <Ecran>
        <Message texte={erreur ?? 'Candidate introuvable.'} erreur onReessayer={recharger} />
      </Ecran>
    );
  }

  const operateurs = operateursOuverts(reglages.contenu.numeros);
  const op = operateurs.find((o) => o.id === operateur) ?? operateurs[0];

  async function envoyer() {
    setMessage('');
    const tel = telephone.replace(/[\s.-]/g, '');
    if (!/^\d{10}$/.test(tel)) return setMessage('Entrez le numéro qui a payé (10 chiffres).');
    if (!referenceValide(reference)) return setMessage('Recopiez la référence de la transaction reçue par SMS.');
    setEnvoi(true);
    try {
      const r = await appelApi<{ success: boolean; error?: string }>('vote', {
        corps: { candidateId: candidate!.id, telephone: tel, montant: formule.montant, operateur: op!.id, reference: normaliserReference(reference) },
      });
      if (!r.success) throw new Error(r.error || 'Impossible d’enregistrer le vote.');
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

      {!op ? (
        // Aucun numéro de paiement donné par le comité (ou réglages injoignables)
        reglages.erreur && !reglages.donnees ? (
          <Message texte={reglages.erreur} erreur onReessayer={reglages.recharger} />
        ) : (
          <Carte style={{ alignItems: 'center', gap: espace.m, paddingVertical: espace.xl }}>
            <Ionicons name="time-outline" size={44} color={C.or} />
            <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 24 }}>Vote bientôt ouvert</Text>
            <Texte centre faible>
              Le vote en ligne n’est pas encore ouvert. Revenez très vite pour soutenir {candidate.prenom} !
            </Texte>
            <Bouton titre="Fermer" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} />
          </Carte>
        )
      ) : null}

      {op && etape === 'montant' ? (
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

      {op && etape === 'paiement' ? (
        <>
          <Texte centre faible>
            Choisissez votre moyen de paiement.
          </Texte>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espace.s }}>
            {operateurs.map((o) => {
              const actif = o.id === op.id;
              return (
                <Pressable
                  key={o.id}
                  onPress={() => setOperateur(o.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: actif }}
                  style={{ flexBasis: '47%', flexGrow: 1, paddingVertical: espace.m, borderRadius: 10, alignItems: 'center', borderWidth: 1.5, borderColor: actif ? o.couleur : C.bordLeger, backgroundColor: actif ? `${o.couleur}26` : 'rgba(255,255,255,0.04)' }}>
                  <Text style={{ color: actif ? o.couleur : C.texte2, fontFamily: F.texteGras, fontSize: 13, textAlign: 'center' }}>{o.libelle}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Instructions de transfert */}
          <Carte style={{ gap: espace.m, borderColor: `${op.couleur}77` }}>
            <Ligne style={{ alignItems: 'flex-start' }}>
              <NumeroEtape n={1} />
              <View style={{ flex: 1, gap: 4 }}>
                <Texte>
                  Envoyez <Text style={{ color: C.orClair, fontFamily: F.texteGras }}>{xof(formule.montant)}</Text> par {op.libelle} au :
                </Texte>
                <Text selectable style={{ color: C.texte, fontFamily: F.titre, fontSize: 28, letterSpacing: 1 }}>
                  {numeroLisible(op.numero)}
                </Text>
                {reglages.contenu.beneficiaire ? (
                  <Texte faible style={{ fontSize: 13 }}>
                    Bénéficiaire : {reglages.contenu.beneficiaire}
                  </Texte>
                ) : null}
              </View>
            </Ligne>
            <Ligne style={{ alignItems: 'flex-start' }}>
              <NumeroEtape n={2} />
              <Texte style={{ flex: 1 }}>Recopiez ci-dessous la référence de la transaction reçue par SMS.</Texte>
            </Ligne>
            {reglages.contenu.consigne ? (
              <Texte faible style={{ fontSize: 12, borderTopWidth: 1, borderTopColor: C.bordLeger, paddingTop: espace.s }}>
                {reglages.contenu.consigne}
              </Texte>
            ) : null}
          </Carte>

          <Champ libelle="Numéro qui a payé" value={telephone} onChangeText={setTelephone} keyboardType="phone-pad" placeholder="07 00 00 00 00" maxLength={14} autoComplete="tel" />
          <Champ
            libelle="Référence de la transaction (SMS)"
            value={reference}
            onChangeText={(t) => setReference(normaliserReference(t))}
            placeholder="ex. MP241216.1530.C12345"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={60}
          />
          <Carte style={{ gap: espace.s }}>
            <Ligne style={{ justifyContent: 'space-between' }}>
              <Texte faible>Candidate</Texte>
              <Texte>
                {candidate.prenom} {candidate.nom}
              </Texte>
            </Ligne>
            <Ligne style={{ justifyContent: 'space-between' }}>
              <Texte faible>Votes</Texte>
              <Texte>{formule.voix}</Texte>
            </Ligne>
            <Ligne style={{ justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.bordLeger, paddingTop: espace.s }}>
              <Texte style={{ fontWeight: '700' }}>Montant envoyé</Texte>
              <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 22 }}>{xof(formule.montant)}</Text>
            </Ligne>
          </Carte>
          {message ? <Texte style={{ color: C.rouge }}>{message}</Texte> : null}
          <Ligne>
            <Bouton titre="Retour" variante="secondaire" onPress={() => setEtape('montant')} style={{ flex: 1 }} />
            <Bouton titre="Envoyer mon vote" variante="plein" onPress={envoyer} chargement={envoi} style={{ flex: 1.4 }} />
          </Ligne>
        </>
      ) : null}

      {op && etape === 'merci' ? (
        <Carte style={{ alignItems: 'center', gap: espace.m, paddingVertical: espace.xl }}>
          <Ionicons name="checkmark-circle-outline" size={56} color={C.vert} />
          <TitreOr style={{ fontSize: 28 }}>Merci pour votre vote !</TitreOr>
          <Texte centre>
            Vos {formule.voix} {formule.voix > 1 ? 'votes' : 'vote'} pour {candidate.prenom} sont enregistrés. Ils seront comptés dès que le comité aura vérifié votre paiement.
          </Texte>
          <Texte centre faible style={{ fontSize: 13 }}>
            Votre référence : <Text selectable style={{ color: C.orClair }}>{normaliserReference(reference)}</Text>
          </Texte>
          <Bouton titre="Fermer" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} />
        </Carte>
      ) : null}
    </Ecran>
  );
}

function NumeroEtape({ n }: { n: number }) {
  return (
    <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.or, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
      <Text style={{ color: '#000', fontFamily: F.texteGras, fontSize: 12 }}>{n}</Text>
    </View>
  );
}
