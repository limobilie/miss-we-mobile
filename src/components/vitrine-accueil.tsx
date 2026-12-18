import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, Text, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { Carrousel3D } from '@/components/carrousel-3d';
import { DefilePartenaires } from '@/components/defile-partenaires';
import type { NomIcone } from '@/components/miss-we';
import { C, DEGRADE_OR, F, espace } from '@/components/ui';
import { formatDate, imageDe, urlImage, type Evenement, type Medias } from '@/lib/api';
import { DATE_FINALE, OTELIX, RESEAUX } from '@/lib/contenu';

/**
 * Haut de l'écran d'accueil, façon « page de profil » : photo ronde lumineuse, réseaux
 * dans une colonne de verre, deux boutons, une carte « À la une » et des raccourcis.
 * Couleurs Miss Wê (vert et or). Effet « verre » sans flou : fluide sur tous les téléphones.
 */

const VERRE = 'rgba(255,255,255,0.07)';
const BORD_VERRE = 'rgba(252,246,186,0.18)';

/** Panneau translucide (effet verre). */
function Verre({ children, style, onPress, libelle }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; libelle?: string }) {
  const base: ViewStyle = { backgroundColor: VERRE, borderWidth: 1, borderColor: BORD_VERRE, borderRadius: 20 };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} style={({ pressed }) => [base, pressed && { opacity: 0.7, transform: [{ scale: 0.98 }] }, style]}>
      {children}
    </Pressable>
  );
}

/** Pastille ronde dorée avec une icône (bouton lecture, flèches). */
function PastilleOr({ icone, taille = 40 }: { icone: NomIcone; taille?: number }) {
  return (
    <View style={{ width: taille, height: taille, borderRadius: taille / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
      <LinearGradient colors={[...DEGRADE_OR]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', inset: 0 }} />
      <Ionicons name={icone} size={taille * 0.45} color="#000" />
    </View>
  );
}

/** Carré à icône dorée des raccourcis et des barres. */
function IconeCarree({ icone, taille = 40 }: { icone: NomIcone; taille?: number }) {
  return (
    <View style={{ width: taille, height: taille, borderRadius: 12, backgroundColor: 'rgba(191,149,63,0.14)', borderWidth: 1, borderColor: C.bord, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icone} size={taille * 0.5} color={C.orClair} />
    </View>
  );
}

/** Largeur de la bande, à droite du carrousel, qui accueille la colonne des réseaux. */
const BANDE_RESEAUX = 56;

/** Colonne de verre avec les réseaux sociaux. */
function ColonneReseaux() {
  return (
    <Verre style={{ borderRadius: 999, paddingVertical: 8, paddingHorizontal: 5, gap: 6, alignItems: 'center', backgroundColor: 'rgba(0,30,17,0.6)' }}>
      {/* Otelix en premier, comme dans le pied de page du site */}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Otelix"
        hitSlop={4}
        onPress={() => WebBrowser.openBrowserAsync(OTELIX)}
        style={({ pressed }) => ({ width: 32, height: 32, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(252,246,186,0.35)', backgroundColor: '#fff', opacity: pressed ? 0.7 : 1 })}>
        <Image source={require('@/assets/images/otelix.jpg')} style={{ width: '100%', height: '100%' }} contentFit="cover" />
      </Pressable>
      {RESEAUX.map((r) => (
        <Pressable
          key={r.nom}
          accessibilityRole="link"
          accessibilityLabel={r.nom}
          hitSlop={4}
          onPress={() => WebBrowser.openBrowserAsync(r.url)}
          style={({ pressed }) => ({
            width: 32,
            height: 32,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? 'rgba(252,246,186,0.2)' : 'rgba(0,46,26,0.75)',
            borderWidth: 1,
            borderColor: 'rgba(252,246,186,0.35)',
          })}>
          <Ionicons name={r.icone as NomIcone} size={16} color={C.orClair} />
        </Pressable>
      ))}
    </Verre>
  );
}

// ── Boutons arrondis ──────────────────────────────────────────────

function BoutonPilule({ titre, icone, plein, onPress, style }: { titre: string; icone: NomIcone; plein?: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const couleur = plein ? '#000' : C.texte;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        { height: 52, borderRadius: 999, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: espace.l },
        !plein && { backgroundColor: VERRE, borderWidth: 1, borderColor: BORD_VERRE },
        pressed && { opacity: 0.8 },
        style,
      ]}>
      {plein ? <LinearGradient colors={['#D4AF37', '#F5D97F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', inset: 0 }} /> : null}
      {plein ? null : <Ionicons name={icone} size={18} color={C.orClair} />}
      <Text style={{ color: couleur, fontFamily: F.sousTitreGras, fontSize: 13, letterSpacing: 1.2, textTransform: 'uppercase' }}>{titre}</Text>
      {plein ? <Ionicons name={icone} size={18} color={couleur} /> : null}
    </Pressable>
  );
}

// ── Raccourcis (colonne de droite) ────────────────────────────────

const RACCOURCIS: { titre: string; detail: string; icone: NomIcone; href: Href }[] = [
  { titre: 'Candidates', detail: 'Présélections par ville', icone: 'ribbon-outline', href: '/vote' },
  { titre: 'Agenda', detail: 'Toutes les étapes', icone: 'calendar-outline', href: '/agenda' },
  { titre: 'Récompenses', detail: 'Les prix à gagner', icone: 'trophy-outline', href: '/recompenses' },
];

function Raccourci({ titre, detail, icone, href }: (typeof RACCOURCIS)[number]) {
  return (
    <Verre onPress={() => router.push(href)} libelle={`${titre} : ${detail}`} style={{ flex: 1, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10 }}>
      <Ionicons name={icone} size={22} color={C.orClair} />
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ color: C.texte, fontFamily: F.texteGras, fontSize: 13 }}>
          {titre}
        </Text>
        <Text numberOfLines={1} style={{ color: C.texte2, fontFamily: F.texte, fontSize: 11 }}>
          {detail}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={14} color={C.texte3} />
    </Verre>
  );
}

/** Grande carte « À la une » : la Grande Finale et le nombre de jours restants. */
function CarteFinale({ image }: { image: ImageSource | number }) {
  // Calculé une fois à l’ouverture de l’écran
  const [jours] = useState(() => Math.max(0, Math.ceil((DATE_FINALE.getTime() - Date.now()) / 86400000)));
  return (
    <Pressable
      onPress={() => router.push('/agenda')}
      accessibilityRole="button"
      accessibilityLabel={`La Grande Finale, dans ${jours} jours`}
      style={({ pressed }) => ({ flex: 1.15, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: BORD_VERRE, opacity: pressed ? 0.85 : 1 })}>
      <Image source={image} style={{ position: 'absolute', inset: 0 }} contentFit="cover" transition={300} />
      <LinearGradient colors={['rgba(0,46,26,0.1)', 'rgba(0,46,26,0.55)', 'rgba(0,30,17,0.95)']} locations={[0, 0.45, 1]} style={{ position: 'absolute', inset: 0 }} />
      <View style={{ flex: 1, padding: 12, justifyContent: 'space-between' }}>
        <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,46,26,0.75)', borderWidth: 1, borderColor: BORD_VERRE, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 }}>
          <Ionicons name="sparkles" size={11} color={C.orClair} />
          <Text style={{ color: C.orClair, fontFamily: F.sousTitreGras, fontSize: 10, letterSpacing: 1 }}>À LA UNE</Text>
        </View>
        <View style={{ gap: 4 }}>
          <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 25, lineHeight: 26 }}>La Grande{'\n'}Finale</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 6 }}>
            <Text style={{ flex: 1, color: C.texte2, fontFamily: F.texte, fontSize: 11, lineHeight: 15 }}>
              {formatDate(DATE_FINALE)}
              {'\n'}
              {jours > 0 ? `Plus que ${jours} jours` : 'C’est le grand soir !'}
            </Text>
            <PastilleOr icone="arrow-forward" taille={34} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

// ── Barres d'information ──────────────────────────────────────────

/** Prochain événement de l'agenda (le plus proche à venir). */
function prochain(evenements: Evenement[] | null): Evenement | null {
  if (!evenements?.length) return null;
  const maintenant = Date.now();
  const tries = [...evenements].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  return tries.find((e) => new Date(e.date).getTime() >= maintenant) ?? null;
}

function BarreEvenement({ evenement }: { evenement: Evenement }) {
  return (
    <Verre onPress={() => router.push('/agenda')} libelle={`Prochain rendez-vous : ${evenement.titre}`} style={{ flexDirection: 'row', alignItems: 'center', gap: espace.m, padding: 12 }}>
      <IconeCarree icone="calendar" taille={52} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase' }}>Prochain rendez-vous</Text>
        <Text numberOfLines={1} style={{ color: C.texte, fontFamily: F.titre, fontSize: 19 }}>
          {evenement.titre}
        </Text>
        <Text numberOfLines={1} style={{ color: C.texte2, fontFamily: F.texte, fontSize: 12 }}>
          {evenement.dateLabel || formatDate(evenement.date)} · {evenement.lieu}
        </Text>
      </View>
      <PastilleOr icone="chevron-forward" taille={38} />
    </Verre>
  );
}

function BarreContact() {
  return (
    <Verre style={{ flexDirection: 'row', alignItems: 'center', gap: espace.m, padding: 12, backgroundColor: 'rgba(252,246,186,0.09)' }}>
      <IconeCarree icone="chatbubbles-outline" />
      <View style={{ flex: 1 }}>
        <Text style={{ color: C.texte, fontFamily: F.texteGras, fontSize: 14 }}>Une question ?</Text>
        <Text style={{ color: C.texte2, fontFamily: F.texte, fontSize: 12 }}>Le comité vous répond rapidement.</Text>
      </View>
      <BoutonPilule titre="Contact" icone="arrow-forward" plein onPress={() => router.push('/contact')} style={{ height: 40, paddingHorizontal: 14 }} />
    </Verre>
  );
}

// ── Aperçu de la galerie ──────────────────────────────────────────

const PHOTOS_PAR_DEFAUT = [
  require('@/assets/images/galerie-1.jpg'),
  require('@/assets/images/galerie-2.jpg'),
  require('@/assets/images/galerie-3.jpg'),
  require('@/assets/images/galerie-4.jpg'),
];

function ApercuGalerie({ medias }: { medias: Medias | null }) {
  const photosAdmin = (medias?.galerie ?? []).filter((m) => m.type !== 'VIDEO' && m.url).map((m) => ({ uri: urlImage(m.url) }));
  const photos = [...photosAdmin, ...PHOTOS_PAR_DEFAUT].slice(0, 4);
  return (
    <Pressable onPress={() => router.push('/galerie')} accessibilityRole="button" accessibilityLabel="Ouvrir la galerie" style={{ flexDirection: 'row', gap: 8 }}>
      {photos.map((p, i) => (
        <View key={i} style={{ flex: 1, aspectRatio: 0.82, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: BORD_VERRE }}>
          <Image source={p} style={{ flex: 1 }} contentFit="cover" transition={300} />
          {i === photos.length - 1 ? (
            <View style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,30,17,0.55)', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
              <Ionicons name="images-outline" size={20} color={C.orClair} />
              <Text style={{ color: C.orClair, fontFamily: F.sousTitreGras, fontSize: 10, letterSpacing: 1 }}>GALERIE</Text>
            </View>
          ) : null}
        </View>
      ))}
    </Pressable>
  );
}

// ── Phrase « machine à écrire » ───────────────────────────────────

/**
 * La phrase s'écrit lettre par lettre, reste affichée, s'efface, puis recommence sans fin.
 * La place de la phrase complète est réservée (texte invisible) : rien ne bouge en dessous.
 * Si le téléphone demande de réduire les animations, la phrase reste simplement affichée.
 */
function MachineAEcrire({ texte }: { texte: string }) {
  const lettres = Array.from(texte); // découpe correcte des accents et de l'émoji
  const [n, setN] = useState(0);
  const [efface, setEfface] = useState(false);
  const [curseur, setCurseur] = useState(true);
  const [calme, setCalme] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setCalme);
  }, []);

  useEffect(() => {
    if (calme) return;
    let delai = efface ? 28 : 65; // effacer va plus vite qu'écrire
    if (!efface && n === lettres.length) delai = 2200; // pause, phrase complète
    if (efface && n === 0) delai = 500; // courte pause avant de réécrire
    const id = setTimeout(() => {
      if (!efface && n === lettres.length) setEfface(true);
      else if (efface && n === 0) setEfface(false);
      else setN((x) => x + (efface ? -1 : 1));
    }, delai);
    return () => clearTimeout(id);
  }, [n, efface, calme, lettres.length]);

  useEffect(() => {
    if (calme) return;
    const id = setInterval(() => setCurseur((c) => !c), 500);
    return () => clearInterval(id);
  }, [calme]);

  const style = { color: C.texte2, fontFamily: F.texte, fontSize: 14, lineHeight: 21 };
  if (calme) return <Text style={style}>{texte}</Text>;
  return (
    <View accessible accessibilityLabel={texte}>
      <Text style={[style, { opacity: 0 }]}>{texte}</Text>
      <Text style={[style, { position: 'absolute', top: 0, left: 0, right: 0 }]}>
        {lettres.slice(0, n).join('')}
        <Text style={{ color: C.or, opacity: curseur ? 1 : 0 }}>|</Text>
      </Text>
    </View>
  );
}

// ── Assemblage ────────────────────────────────────────────────────

export function VitrineAccueil({ medias, evenements }: { medias: Medias | null; evenements: Evenement[] | null }) {
  const evenement = prochain(evenements);
  const { width: largeurEcran } = useWindowDimensions();
  return (
    <View style={{ overflow: 'hidden' }}>
      {/* Fond : vert profond et lueurs dorées */}
      <LinearGradient colors={['#005A32', C.fond, C.fondFonce]} locations={[0, 0.45, 1]} style={{ position: 'absolute', inset: 0 }} />
      <View style={{ position: 'absolute', top: -120, left: -100, width: 320, height: 320, borderRadius: 160, backgroundColor: 'rgba(212,175,55,0.10)' }} />
      <View style={{ position: 'absolute', top: 260, right: -140, width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(252,246,186,0.06)' }} />

      <View style={{ padding: espace.l, paddingTop: espace.xs, gap: espace.l }}>
        {/* Carrousel 3D, et à sa droite une bande libre pour la colonne des réseaux (jamais sur les photos) */}
        <View style={{ marginHorizontal: -espace.l, paddingTop: espace.s, flexDirection: 'row' }}>
          <Carrousel3D
            largeurEcran={largeurEcran - BANDE_RESEAUX}
            images={[
              // Chaque image peut être remplacée par l'admin (Médias du site → Carrousel).
              imageDe(medias?.carrousel?.[0], imageDe(medias?.accueil, require('@/assets/images/hero-accueil.jpg'))),
              imageDe(medias?.carrousel?.[1], require('@/assets/images/m3.jpeg')),
              imageDe(medias?.carrousel?.[2], require('@/assets/images/m1.jpeg')),
              imageDe(medias?.carrousel?.[3], require('@/assets/images/bg-candidature.jpg')),
              imageDe(medias?.carrousel?.[4], require('@/assets/images/bg-inscription.jpg')),
            ]}
          />
          {/* paddingBottom = hauteur des petits points : la colonne reste centrée sur les photos */}
          <View style={{ width: BANDE_RESEAUX, paddingRight: 6, paddingBottom: 20, alignItems: 'center', justifyContent: 'center' }}>
            <ColonneReseaux />
          </View>
        </View>

        {/* Nom, mots-clés et phrase */}
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 44, lineHeight: 48 }}>Miss Wê</Text>
            <Ionicons name="checkmark-circle" size={24} color={C.or} />
          </View>
          <Text style={{ color: C.texte, fontFamily: F.sousTitre, fontSize: 13, letterSpacing: 1.2 }}>Beauté · Culture · Excellence</Text>
          <MachineAEcrire texte="Révéler la femme, préserver la culture, construire l’avenir." />
        </View>

        {/* Bouton principal (le bouton « Voter » reviendra à l’ouverture du vote) */}
        <BoutonPilule titre="S’inscrire" icone="arrow-forward" plein onPress={() => router.push('/inscription')} />

        {/* À la une + raccourcis */}
        <View style={{ flexDirection: 'row', gap: espace.s, height: 214 }}>
          <CarteFinale image={require('@/assets/images/galerie-5.jpg')} />
          <View style={{ flex: 1, gap: espace.s }}>
            {RACCOURCIS.map((r) => (
              <Raccourci key={r.titre} {...r} />
            ))}
          </View>
        </View>

        {evenement ? <BarreEvenement evenement={evenement} /> : null}
        <BarreContact />
        <ApercuGalerie medias={medias} />
        {/* Logos des partenaires qui défilent, tout en bas après la galerie ; toucher un logo ouvre son site */}
        <View style={{ marginHorizontal: -espace.l }}>
          <DefilePartenaires largeurEcran={largeurEcran} />
        </View>
      </View>
    </View>
  );
}
