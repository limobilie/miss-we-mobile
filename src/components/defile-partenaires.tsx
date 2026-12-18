import { Image } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';
import { useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { C, F, espace } from '@/components/ui';
import { urlImage, type Sponsor } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

const LARGEUR_LOGO = 96;
const HAUTEUR_LOGO = 54;
const ECART = 10;
const VITESSE = 40; // pixels par seconde : lent, pour qu'on ait le temps de lire les logos

/** Le site du partenaire, seulement s'il s'agit d'une vraie adresse web. */
function lienSur(site: string | null): string | null {
  if (!site) return null;
  try {
    const u = new URL(site.startsWith('http') ? site : `https://${site}`);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null;
  } catch {
    return null;
  }
}

function Logo({ partenaire }: { partenaire: Sponsor }) {
  const lien = lienSur(partenaire.siteWeb);
  return (
    <Pressable
      onPress={lien ? () => void WebBrowser.openBrowserAsync(lien) : undefined}
      disabled={!lien}
      accessibilityRole={lien ? 'link' : 'image'}
      accessibilityLabel={lien ? `${partenaire.nom}, ouvrir le site` : partenaire.nom}
      style={({ pressed }) => ({
        width: LARGEUR_LOGO,
        height: HAUTEUR_LOGO,
        borderRadius: 10,
        backgroundColor: '#fff',
        padding: 6,
        opacity: pressed ? 0.7 : 1,
      })}>
      <Image source={{ uri: urlImage(partenaire.logoUrl) }} style={{ flex: 1 }} contentFit="contain" transition={200} />
    </Pressable>
  );
}

/**
 * Bandeau des partenaires sous le carrousel de l'accueil : leurs logos défilent en continu,
 * et toucher un logo ouvre le site du partenaire. Rien ne s'affiche s'il n'y a aucun partenaire.
 */
export function DefilePartenaires({ largeurEcran }: { largeurEcran: number }) {
  const { donnees } = useDonnees<Sponsor[]>('sponsors');
  const partenaires = donnees ?? [];
  const calme = useReducedMotion(); // « Réduire les animations » activé sur le téléphone

  // Une « série » de logos assez longue pour remplir l'écran ; on l'affiche deux fois de suite
  // et on la fait glisser d'une série entière : la boucle ne se voit pas.
  const largeurUn = LARGEUR_LOGO + ECART;
  const repetitions = partenaires.length ? Math.max(1, Math.ceil(largeurEcran / (partenaires.length * largeurUn))) : 1;
  const serie = Array.from({ length: repetitions }, () => partenaires).flat();
  const largeurSerie = serie.length * largeurUn;

  const decalage = useSharedValue(0);
  useEffect(() => {
    if (calme || !largeurSerie) return;
    decalage.value = 0;
    decalage.value = withRepeat(withTiming(-largeurSerie, { duration: (largeurSerie / VITESSE) * 1000, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(decalage);
  }, [calme, largeurSerie, decalage]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: decalage.value }] }));

  if (!partenaires.length) return null;

  return (
    <View style={{ gap: espace.s }}>
      <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', paddingHorizontal: espace.l }}>
        Nos partenaires
      </Text>
      {calme ? (
        // Sans animation : on fait défiler les logos à la main
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: ECART, paddingHorizontal: espace.l }}>
          {partenaires.map((p) => (
            <Logo key={p.id} partenaire={p} />
          ))}
        </ScrollView>
      ) : (
        <View style={{ overflow: 'hidden' }}>
          <Animated.View style={[{ flexDirection: 'row', width: largeurSerie * 2 }, style]}>
            {[...serie, ...serie].map((p, i) => (
              <View key={`${p.id}-${i}`} style={{ marginRight: ECART }}>
                <Logo partenaire={p} />
              </View>
            ))}
          </Animated.View>
        </View>
      )}
    </View>
  );
}
