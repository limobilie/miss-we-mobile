import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { texteVersion } from '@/components/mise-a-jour';
import { Reseaux, type NomIcone } from '@/components/miss-we';
import { Bouton, C, Carte, F, SeparateurOr, SousTitre, Texte, espace } from '@/components/ui';
import { PAGES_LEGALES } from '@/lib/pages-legales';
import { useSession } from '@/lib/session';

/**
 * Menu coulissant : bouton ☰ en haut à droite de chaque onglet. Le panneau glisse depuis
 * la droite ; on le ferme en touchant le fond sombre, la croix, ou le bouton retour d'Android.
 */

const LIENS: { titre: string; icone: NomIcone; href: Href }[] = [
  { titre: 'À Propos', icone: 'information-circle-outline', href: '/a-propos' },
  { titre: 'Candidatures', icone: 'ribbon-outline', href: '/candidatures' },
  { titre: 'Récompenses', icone: 'trophy-outline', href: '/recompenses' },
  { titre: 'Partenaires', icone: 'people-outline', href: '/partenaires' },
  { titre: 'Contact', icone: 'mail-outline', href: '/contact' },
];

const DUREE = 260;

function LigneMenu({ titre, icone, onPress }: { titre: string; icone: NomIcone; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: espace.m, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.bordLeger, opacity: pressed ? 0.6 : 1 })}>
      <Ionicons name={icone} size={20} color={C.or} />
      <Text style={{ flex: 1, color: C.texte, fontFamily: F.sousTitre, fontSize: 14, letterSpacing: 1.4, textTransform: 'uppercase' }}>{titre}</Text>
      <Ionicons name="chevron-forward" size={16} color={C.texte3} />
    </Pressable>
  );
}

/** Contenu du menu (liens, espace connecté, pages légales, réseaux). */
function ContenuMenu({ aller }: { aller: (href: Href) => void }) {
  const { session, deconnecter } = useSession();
  return (
    <>
      <View style={{ alignItems: 'center', gap: espace.s }}>
        <Image source={require('@/assets/images/logo.png')} style={{ width: 70, height: 81 }} contentFit="contain" accessibilityLabel="Miss Wê" />
        <SousTitre>La beauté de la femme Wê</SousTitre>
      </View>

      <Carte style={{ paddingVertical: espace.xs }}>
        {LIENS.map((l) => (
          <LigneMenu key={l.titre} titre={l.titre} icone={l.icone} onPress={() => aller(l.href)} />
        ))}
      </Carte>
      <Bouton titre="Devenir candidate" variante="plein" onPress={() => aller('/inscription')} />

      {/* Accès partenaire : visible sans être mis en avant (l'accès admin est dans l'écran de connexion) */}
      {!session ? (
        <Carte onPress={() => aller({ pathname: '/connexion', params: { type: 'partenaire' } })} style={{ flexDirection: 'row', alignItems: 'center', gap: espace.m, paddingVertical: espace.m }}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(191,149,63,0.14)', borderWidth: 1, borderColor: C.bord, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="briefcase-outline" size={20} color={C.orClair} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.texte, fontFamily: F.sousTitreGras, fontSize: 13, letterSpacing: 1.2, textTransform: 'uppercase' }}>Espace partenaire</Text>
            <Text style={{ color: C.texte2, fontFamily: F.texte, fontSize: 12 }}>Se connecter pour suivre mes gains</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={C.texte3} />
        </Carte>
      ) : null}

      {/* Espace réservé : visible seulement une fois connecté (partenaire ou admin) */}
      {session ? (
        <>
          <SeparateurOr />
          <SousTitre>Mon espace</SousTitre>
          <Carte style={{ gap: espace.m }}>
            <Texte faible>
              Connecté en tant que {session.role === 'admin' ? 'administrateur' : 'partenaire'} : {session.email}
            </Texte>
            <Bouton
              titre={session.role === 'admin' ? 'Ouvrir l’administration' : 'Ouvrir mon espace partenaire'}
              onPress={() => aller(session.role === 'admin' ? '/admin' : '/partenaire')}
            />
            <Bouton titre="Se déconnecter" variante="danger" onPress={() => void deconnecter()} />
          </Carte>
        </>
      ) : null}

      <SeparateurOr />
      <SousTitre>Légal & Règlement</SousTitre>
      <Carte style={{ paddingVertical: espace.xs }}>
        {PAGES_LEGALES.map((p) => (
          <LigneMenu key={p.cle} titre={p.titre} icone="document-text-outline" onPress={() => aller({ pathname: '/legal/[cle]', params: { cle: p.cle } })} />
        ))}
      </Carte>

      <SeparateurOr />
      <Reseaux avecOtelix />
      <Texte faible centre style={{ fontSize: 12 }}>
        © 2026 Miss Wê. Tous droits réservés.
      </Texte>
      {/* Version de l'appli (champ « version » de app.json) : utile pour savoir quelle version est installée */}
      <Texte faible centre style={{ fontSize: 11, opacity: 0.7 }}>
        {texteVersion(Constants.expoConfig?.version)}
      </Texte>
    </>
  );
}

/** Bouton ☰ de l'en-tête et panneau coulissant. */
export function BoutonMenu() {
  const [visible, setVisible] = useState(false);
  const progres = useSharedValue(0);
  const { width } = useWindowDimensions();
  const largeur = Math.min(360, width * 0.86);
  const marges = useSafeAreaInsets();

  function ouvrir() {
    setVisible(true);
    progres.set(withTiming(1, { duration: DUREE }));
  }

  function fermer() {
    progres.set(withTiming(0, { duration: DUREE - 40 }));
    setTimeout(() => setVisible(false), DUREE - 40);
  }

  /** Ferme le menu puis ouvre la page choisie. */
  function aller(href: Href) {
    fermer();
    router.push(href);
  }

  const styleFond = useAnimatedStyle(() => ({ opacity: progres.get() }));
  const stylePanneau = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - progres.get()) * largeur }] }));

  return (
    <>
      <Pressable onPress={ouvrir} accessibilityRole="button" accessibilityLabel="Ouvrir le menu" hitSlop={10} style={({ pressed }) => ({ marginRight: 16, padding: 4, opacity: pressed ? 0.6 : 1 })}>
        <Ionicons name="menu" size={28} color={C.or} />
      </Pressable>

      <Modal visible={visible} transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={fermer}>
        <Animated.View style={[{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)' }, styleFond]}>
          <Pressable style={{ flex: 1 }} onPress={fermer} accessibilityLabel="Fermer le menu" />
        </Animated.View>

        <Animated.View
          style={[
            { position: 'absolute', top: 0, bottom: 0, right: 0, width: largeur, backgroundColor: C.fondFonce, borderLeftWidth: 1, borderLeftColor: C.bord },
            stylePanneau,
          ]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: marges.top + espace.s, paddingHorizontal: espace.l, paddingBottom: espace.s }}>
            <Text style={{ color: C.or, fontFamily: F.titre, fontSize: 24 }}>Menu</Text>
            <Pressable onPress={fermer} accessibilityRole="button" accessibilityLabel="Fermer le menu" hitSlop={10} style={({ pressed }) => ({ padding: 4, opacity: pressed ? 0.6 : 1 })}>
              <Ionicons name="close" size={28} color={C.or} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: espace.l, gap: espace.l, paddingBottom: marges.bottom + espace.xxl }}>
            <ContenuMenu aller={aller} />
          </ScrollView>
        </Animated.View>
      </Modal>
    </>
  );
}
