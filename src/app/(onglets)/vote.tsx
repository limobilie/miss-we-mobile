import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Text, View, useWindowDimensions } from 'react-native';

import { EnTetePage } from '@/components/miss-we';
import { Bouton, C, Chargement, Ecran, F, Message, espace } from '@/components/ui';
import { urlImage, type Candidate } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

/** Page « Voter » du site : grille des candidates, bouton Voter. */
export default function Vote() {
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<Candidate[]>('candidates');
  const { width } = useWindowDimensions();
  const colonnes = width >= 700 ? 3 : 2;
  const largeur = (Math.min(width, 1000) - espace.l * 2 - espace.m * (colonnes - 1)) / colonnes;

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <EnTetePage
        surtitre="Soutenez votre région"
        titre="Votez pour la future Miss Wê"
        texte="Votre vote fait la différence. Soutenez l’élégance et la beauté de votre candidate favorite de manière sécurisée et instantanée."
      />
      {chargement && !donnees ? (
        <Chargement />
      ) : erreur && !donnees ? (
        <Message texte={erreur} erreur onReessayer={recharger} />
      ) : !donnees?.length ? (
        <Message texte="Aucune candidate en lice pour le moment." />
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espace.m }}>
          {donnees.map((c) => (
            <View key={c.id} style={{ width: largeur, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: C.bord, backgroundColor: C.fondFonce }}>
              <View style={{ aspectRatio: 3 / 4 }}>
                <Image source={{ uri: urlImage(c.photoUrl) }} style={{ flex: 1 }} contentFit="cover" transition={250} accessibilityLabel={`${c.prenom} ${c.nom}`} />
                <LinearGradient colors={['transparent', 'rgba(0,46,26,0.95)']} locations={[0.45, 1]} style={{ position: 'absolute', inset: 0 }} />
                <View style={{ position: 'absolute', top: 8, right: 8, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: C.bord }}>
                  <Ionicons name="star" size={11} color={C.or} />
                  <Text style={{ color: C.orClair, fontFamily: F.texteGras, fontSize: 12, fontVariant: ['tabular-nums'] }}>{c.voix}</Text>
                </View>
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
              <View style={{ padding: espace.s }}>
                <Bouton titre="Voter" variante="plein" onPress={() => router.push({ pathname: '/voter/[id]', params: { id: c.id } })} style={{ minHeight: 42, paddingHorizontal: espace.s }} />
              </View>
            </View>
          ))}
        </View>
      )}
    </Ecran>
  );
}
