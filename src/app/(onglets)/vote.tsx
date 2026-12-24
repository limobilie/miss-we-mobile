import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { EnTetePage } from '@/components/miss-we';
import { Bouton, C, Carte, Chargement, Ecran, F, Message, espace } from '@/components/ui';

/** Page d’inscription OTELIX : un compte client est nécessaire pour voter. */
const INSCRIPTION_OTELIX = 'https://otelix.ci/inscription/client_vote';
import { urlImage, type Candidate } from '@/lib/api';
import { useContenu } from '@/lib/contenu-site';
import { operateursOuverts } from '@/lib/paiement-vote';
import { useDonnees } from '@/lib/use-donnees';

/** Page « Voter » du site : présélections par ville, grille des candidates, bouton Voter. */
export default function Vote() {
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<Candidate[]>('candidates');
  // Vote ouvert seulement quand l’admin a enregistré au moins un numéro de paiement
  const voteOuvert = operateursOuverts(useContenu('vote').contenu.numeros).length > 0;
  const { width } = useWindowDimensions();
  const colonnes = width >= 700 ? 3 : 2;
  const largeur = (Math.min(width, 1000) - espace.l * 2 - espace.m * (colonnes - 1)) / colonnes;
  // Présélections par ville : '' = toutes les villes, regroupées
  const [ville, setVille] = useState('');
  const groupes = useMemo(() => {
    const parVille = new Map<string, Candidate[]>();
    for (const c of donnees ?? []) parVille.set(c.villeRepresentee, [...(parVille.get(c.villeRepresentee) ?? []), c]);
    return [...parVille.entries()].sort(([a], [b]) => a.localeCompare(b, 'fr'));
  }, [donnees]);
  const affiches = ville ? groupes.filter(([v]) => v === ville) : groupes;

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <EnTetePage
        surtitre="Présélections en ligne"
        titre={voteOuvert ? 'Votez pour la future Miss Wê' : 'Découvrez la future Miss Wê'}
        texte={
          voteOuvert
            ? 'Chaque ville choisit ses représentantes. Votez pour la candidate de votre ville par Mobile Money : vos voix comptent dès que le comité a vérifié le paiement.'
            : 'Chaque ville choisit ses représentantes. Découvrez les candidates retenues après le casting, ville par ville.'
        }
      />
      {chargement && !donnees ? (
        <Chargement />
      ) : erreur && !donnees ? (
        <Message texte={erreur} erreur onReessayer={recharger} />
      ) : !donnees?.length ? (
        // Pas encore de candidates : on invite à créer un compte OTELIX pour pouvoir voter
        <Carte style={{ alignItems: 'center', gap: espace.m, paddingVertical: espace.xl }}>
          <Ionicons name="people-outline" size={44} color={C.texte3} />
          <Bouton titre="VOTEZ VOTRE CANDIDATE" variante="plein" onPress={() => WebBrowser.openBrowserAsync(INSCRIPTION_OTELIX)} style={{ alignSelf: 'stretch' }} />
          <Text style={{ color: C.texte3, fontFamily: F.texte, fontSize: 13, textAlign: 'center' }}>Créez votre compte OTELIX pour pouvoir voter.</Text>
        </Carte>
      ) : (
        <>
        {groupes.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: espace.s, paddingVertical: 2 }}>
            {[['', donnees.length] as const, ...groupes.map(([v, l]) => [v, l.length] as const)].map(([v, n]) => {
              const actif = ville === v;
              return (
                <Pressable
                  key={v || 'toutes'}
                  onPress={() => setVille(v)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: actif }}
                  style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: actif ? C.or : C.bordLeger, backgroundColor: actif ? C.or : 'rgba(255,255,255,0.05)' }}>
                  <Text style={{ color: actif ? '#000' : C.texte2, fontFamily: F.sousTitreGras, fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase' }}>
                    {v || 'Toutes les villes'} ({n})
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}
        {affiches.map(([nomVille, liste]) => (
        <View key={nomVille} style={{ gap: espace.m }}>
          {groupes.length > 1 ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: espace.s }}>
              <Ionicons name="location" size={18} color={C.or} />
              <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 22 }}>Présélection de {nomVille}</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: C.bord }} />
            </View>
          ) : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espace.m }}>
          {liste.map((c) => (
            <View key={c.id} style={{ width: largeur, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: C.bord, backgroundColor: C.fondFonce }}>
              <View style={{ aspectRatio: 3 / 4 }}>
                <Image source={{ uri: urlImage(c.photoUrl) }} style={{ flex: 1 }} contentFit="cover" transition={250} accessibilityLabel={`${c.prenom} ${c.nom}`} />
                <LinearGradient colors={['transparent', 'rgba(0,46,26,0.95)']} locations={[0.45, 1]} style={{ position: 'absolute', inset: 0 }} />
                {voteOuvert ? (
                <View style={{ position: 'absolute', top: 8, right: 8, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: C.bord }}>
                  <Ionicons name="star" size={11} color={C.or} />
                  <Text style={{ color: C.orClair, fontFamily: F.texteGras, fontSize: 12, fontVariant: ['tabular-nums'] }}>{c.voix}</Text>
                </View>
                ) : null}
                <View style={{ position: 'absolute', left: 10, right: 10, bottom: 10 }}>
                  <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 20 }} numberOfLines={1}>
                    {c.prenom} {c.nom}
                  </Text>
                  <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 10, letterSpacing: 1.4 }} numberOfLines={1}>
                    MISS {c.villeRepresentee.toUpperCase()}
                  </Text>
                  <Text style={{ color: C.texte2, fontFamily: F.texte, fontSize: 12 }} numberOfLines={1}>
                    {c.village}
                  </Text>
                </View>
              </View>
              {/* Bouton masqué tant que le vote n’est pas ouvert : la fiche se termine sur la photo */}
              {voteOuvert ? (
                <View style={{ padding: espace.s }}>
                  <Bouton titre="Voter" variante="plein" onPress={() => router.push({ pathname: '/voter/[id]', params: { id: c.id } })} style={{ minHeight: 42, paddingHorizontal: espace.s }} />
                </View>
              ) : null}
            </View>
          ))}
        </View>
        </View>
        ))}
        </>
      )}
    </Ecran>
  );
}
