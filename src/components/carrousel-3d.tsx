import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { PanResponder, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import { C } from '@/components/ui';

/**
 * Carrousel en 3D : l'image du centre est grande et de face ; ses voisines, plus petites,
 * sont tournées vers l'arrière et assombries. Il avance tout seul toutes les 3 secondes
 * et tourne sans fin. On peut aussi le faire glisser au doigt.
 */

const INTERVALLE = 3000;
const DUREE = 700;
const ARRONDI = 22;

/** Distance (en nombre d'images) entre l'image i et la position actuelle, dans [-n/2, n/2[. */
function ecart(i: number, position: number, n: number) {
  'worklet';
  const d = (((i - position) % n) + n) % n;
  return d >= n / 2 ? d - n : d;
}

function CarteImage({ image, index, n, position, largeur, hauteur, pas }: { image: ImageSource | number; index: number; n: number; position: SharedValue<number>; largeur: number; hauteur: number; pas: number }) {
  const style = useAnimatedStyle(() => {
    const d = ecart(index, position.get(), n);
    const a = Math.min(Math.abs(d), 2);
    return {
      zIndex: Math.round(100 - a * 10),
      opacity: Math.abs(d) > 2.2 ? 0 : 1,
      transform: [
        { perspective: 900 },
        { translateX: d * pas },
        { scale: 1 - a * 0.16 },
        { rotateY: `${Math.max(-2, Math.min(2, d)) * -28}deg` },
      ],
    };
  });
  const voile = useAnimatedStyle(() => ({ opacity: Math.min(Math.abs(ecart(index, position.get(), n)), 1) * 0.55 }));

  return (
    <Animated.View style={[{ position: 'absolute', width: largeur, height: hauteur, borderRadius: ARRONDI, padding: 2.5 }, style]}>
      <LinearGradient colors={['#FCF6BA', '#BF953F', '#FCF6BA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', inset: 0, borderRadius: ARRONDI }} />
      <View style={{ flex: 1, borderRadius: ARRONDI - 2.5, overflow: 'hidden', backgroundColor: C.fondFonce }}>
        <Image source={image} style={{ flex: 1 }} contentFit="cover" transition={300} />
        <LinearGradient colors={['transparent', 'rgba(0,30,17,0.55)']} locations={[0.6, 1]} style={{ position: 'absolute', inset: 0 }} />
        <Animated.View style={[{ position: 'absolute', inset: 0, backgroundColor: '#001A0D' }, voile]} />
      </View>
    </Animated.View>
  );
}

/** Petit point sous le carrousel : allongé et doré pour l'image du centre. */
function Point({ index, n, position }: { index: number; n: number; position: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const proche = Math.max(0, 1 - Math.abs(ecart(index, position.get(), n)));
    return { width: 6 + proche * 16, opacity: 0.35 + proche * 0.65 };
  });
  return <Animated.View style={[{ height: 6, borderRadius: 3, backgroundColor: C.or }, style]} />;
}

export function Carrousel3D({ images, largeurEcran }: { images: (ImageSource | number)[]; largeurEcran: number }) {
  const n = images.length;
  const largeur = Math.round(largeurEcran * 0.6);
  const hauteur = Math.round(largeur * 1.3);
  const pas = largeur * 0.62; // décalage horizontal entre deux images
  const position = useSharedValue(0);
  const depart = useSharedValue(0);
  const [doigt, setDoigt] = useState(false);

  // Défilement automatique (en pause tant que le doigt est posé)
  useEffect(() => {
    if (doigt || n < 2) return;
    const id = setInterval(() => {
      position.set(withTiming(Math.round(position.get()) + 1, { duration: DUREE }));
    }, INTERVALLE);
    return () => clearInterval(id);
  }, [doigt, n, position]);

  // Glisser au doigt (seulement les gestes horizontaux : le défilement vertical de l'écran reste libre)
  const [geste] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderGrant: () => {
        cancelAnimation(position);
        depart.set(position.get());
        setDoigt(true);
      },
      onPanResponderMove: (_, g) => position.set(depart.get() - g.dx / pas),
      onPanResponderRelease: (_, g) => {
        const base = Math.round(depart.get());
        let cible = Math.round(depart.get() - g.dx / pas - g.vx * 0.4);
        cible = Math.max(base - 1, Math.min(base + 1, cible)); // une image à la fois
        position.set(withTiming(cible, { duration: 420 }));
        setDoigt(false);
      },
      onPanResponderTerminate: () => {
        position.set(withTiming(Math.round(position.get()), { duration: 300 }));
        setDoigt(false);
      },
    })
  );

  return (
    <View style={{ gap: 14 }}>
      <View {...geste.panHandlers} style={{ width: largeurEcran, height: hauteur + 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }} accessibilityLabel="Photos de Miss Wê" accessibilityRole="image">
        {images.map((image, i) => (
          <CarteImage key={i} image={image} index={i} n={n} position={position} largeur={largeur} hauteur={hauteur} pas={pas} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
        {images.map((_, i) => (
          <Point key={i} index={i} n={n} position={position} />
        ))}
      </View>
    </View>
  );
}
