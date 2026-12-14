import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useState } from 'react';
import { Modal, Pressable, Text, View, useWindowDimensions } from 'react-native';

import { EnTetePage } from '@/components/miss-we';
import { C, Ecran, F, espace } from '@/components/ui';
import { urlImage, type Medias } from '@/lib/api';
import { sourcePhoto, useContenu } from '@/lib/contenu-site';
import { useDonnees } from '@/lib/use-donnees';

type Element = { id: string; titre: string; categorie: string; image?: ImageSource | number; video?: string };

function Lecteur({ url }: { url: string }) {
  const lecteur = useVideoPlayer(url, (p) => p.play());
  return <VideoView player={lecteur} style={{ width: '100%', aspectRatio: 9 / 16, maxHeight: '85%' }} contentFit="contain" nativeControls />;
}

export default function Galerie() {
  const { donnees: medias, actualisation, recharger } = useDonnees<Medias>('media');
  const { contenu, recharger: rechargerContenu } = useContenu('galerie');
  const [ouvert, setOuvert] = useState<Element | null>(null);
  const { width } = useWindowDimensions();
  const largeur = (Math.min(width, 1000) - espace.l * 2 - espace.m) / 2;

  // Médias ajoutés par l'admin d'abord, puis les photos fixes du site
  const elements: Element[] = [
    ...(medias?.galerie ?? []).map((m) => ({
      id: m.id,
      titre: m.titre || 'Miss Wê',
      categorie: m.description || (m.type === 'VIDEO' ? 'Vidéo' : 'Galerie'),
      ...(m.type === 'VIDEO' ? { video: urlImage(m.url) } : { image: { uri: urlImage(m.url) } }),
    })),
    ...contenu.elements.map((p, i) => ({ id: `photo-${i}`, titre: p.titre, categorie: p.categorie, image: sourcePhoto(p.image) })),
  ];

  return (
    <Ecran actualisation={actualisation} onActualiser={() => {
        recharger();
        rechargerContenu();
      }}>
      <EnTetePage
        surtitre="Portfolio exclusif"
        titre="Galerie Miss Wê"
        texte="Un hommage à la beauté, la grâce et la prestance de la femme Wê. Découvrez nos candidates et inspirations en tenues de gala majestueuses."
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espace.m }}>
        {elements.map((e, i) => (
          <Pressable
            key={e.id}
            onPress={() => setOuvert(e)}
            accessibilityRole="imagebutton"
            accessibilityLabel={e.titre}
            style={({ pressed }) => ({ width: largeur, aspectRatio: i % 3 === 0 ? 3 / 4.4 : 3 / 4, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: C.bord, opacity: pressed ? 0.8 : 1, backgroundColor: C.fondFonce })}>
            {e.image ? <Image source={e.image} style={{ flex: 1 }} contentFit="cover" transition={250} /> : (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="play-circle-outline" size={56} color={C.orClair} />
              </View>
            )}
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} locations={[0.55, 1]} style={{ position: 'absolute', inset: 0 }} />
            <View style={{ position: 'absolute', left: 10, right: 10, bottom: 10 }}>
              <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 9.5, letterSpacing: 1.4, textTransform: 'uppercase' }}>{e.categorie}</Text>
              <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 18 }} numberOfLines={2}>
                {e.titre}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      <Modal visible={Boolean(ouvert)} transparent animationType="fade" onRequestClose={() => setOuvert(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', alignItems: 'center', justifyContent: 'center', padding: espace.l, gap: espace.m }}>
          <Pressable onPress={() => setOuvert(null)} accessibilityLabel="Fermer" hitSlop={16} style={{ position: 'absolute', top: 50, right: 20, zIndex: 2 }}>
            <Ionicons name="close" size={32} color={C.orClair} />
          </Pressable>
          {ouvert?.video ? <Lecteur url={ouvert.video} /> : ouvert?.image ? <Image source={ouvert.image} style={{ width: '100%', height: '78%' }} contentFit="contain" /> : null}
          {ouvert ? (
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 11, letterSpacing: 1.6, textTransform: 'uppercase' }}>{ouvert.categorie}</Text>
              <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 24 }}>{ouvert.titre}</Text>
            </View>
          ) : null}
        </View>
      </Modal>
    </Ecran>
  );
}
