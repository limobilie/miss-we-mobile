import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Text, View, useWindowDimensions } from 'react-native';

import { EnTetePage } from '@/components/miss-we';
import { Bouton, C, Carte, CarteOr, Chargement, Ecran, F, Message, SeparateurOr, Texte, TitreOr, espace } from '@/components/ui';
import { urlImage, type Sponsor } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

export default function Partenaires() {
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<Sponsor[]>('sponsors');
  const { width } = useWindowDimensions();
  const largeur = (Math.min(width, 1000) - espace.l * 2 - espace.m) / 2;

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <EnTetePage titre="Nos Partenaires" texte="Ils soutiennent l’excellence, la beauté et le rayonnement de la culture Wê." />
      <SeparateurOr />
      <TitreOr style={{ fontSize: 26 }}>Partenaires Officiels</TitreOr>
      {chargement && !donnees ? (
        <Chargement />
      ) : erreur && !donnees ? (
        <Message texte={erreur} erreur onReessayer={recharger} />
      ) : !donnees?.length ? (
        <Message texte="Aucun partenaire officiel ajouté pour le moment." />
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espace.m }}>
          {donnees.map((s) => (
            <Carte key={s.id} style={{ width: largeur, alignItems: 'center', gap: espace.s }}>
              <View style={{ width: '100%', aspectRatio: 1.4, backgroundColor: '#fff', borderRadius: 10, padding: espace.s }}>
                <Image source={{ uri: urlImage(s.logoUrl) }} style={{ flex: 1 }} contentFit="contain" accessibilityLabel={s.nom} />
              </View>
              <Text style={{ color: C.texte, fontFamily: F.texteGras, fontSize: 14, textAlign: 'center' }} numberOfLines={2}>
                {s.nom}
              </Text>
              {s.siteWeb ? (
                <Bouton titre="Visiter" onPress={() => WebBrowser.openBrowserAsync(s.siteWeb!)} style={{ minHeight: 38, alignSelf: 'stretch', paddingHorizontal: espace.s }} />
              ) : null}
            </Carte>
          ))}
        </View>
      )}
      <CarteOr style={{ gap: espace.m, paddingHorizontal: espace.l }}>
        <TitreOr style={{ fontSize: 26 }}>Associez votre image à Miss Wê</TitreOr>
        <Texte centre faible>
          Bénéficiez d’une visibilité exceptionnelle lors de l’événement culturel le plus prestigieux de la région. Découvrez nos offres de sponsoring sur mesure.
        </Texte>
        <Bouton titre="Devenir partenaire" variante="plein" onPress={() => router.push('/contact')} style={{ alignSelf: 'stretch' }} />
      </CarteOr>
    </Ecran>
  );
}
