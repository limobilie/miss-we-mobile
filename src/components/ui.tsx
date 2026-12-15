import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Fragment, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

/**
 * Charte graphique Miss Wê — reprise du site (app/globals.css) :
 * vert forêt #004225, or #BF953F → #FCF6BA, titres Cormorant Garamond,
 * sous-titres Josefin Sans en capitales espacées, texte DM Sans.
 */
export const C = {
  fond: '#004225',
  fondFonce: '#002E1A',
  fondClair: '#005A32',
  carte: 'rgba(255,255,255,0.045)',
  carte2: 'rgba(0,0,0,0.22)',
  bord: 'rgba(191,149,63,0.28)',
  bordLeger: 'rgba(255,255,255,0.10)',
  or: '#D4AF37',
  orFonce: '#BF953F',
  orClair: '#FCF6BA',
  texte: '#FFFFFF',
  texte2: 'rgba(255,255,255,0.78)',
  texte3: 'rgba(255,255,255,0.5)',
  vert: '#86EFAC',
  rouge: '#FF8A80',
  orange: '#F5B451',
};

/** Dégradé or du site (--gradient-gold). */
export const DEGRADE_OR = ['#BF953F', '#FCF6BA', '#B38728', '#FBF5B7', '#AA771C'] as const;

export const F = {
  titre: 'CormorantGaramond_700Bold',
  titreDemi: 'CormorantGaramond_600SemiBold',
  titreItalique: 'CormorantGaramond_500Medium_Italic',
  sousTitre: 'JosefinSans_600SemiBold',
  sousTitreGras: 'JosefinSans_700Bold',
  texte: 'DMSans_400Regular',
  texteMoyen: 'DMSans_500Medium',
  texteGras: 'DMSans_700Bold',
};

/** En-têtes de navigation : fond vert foncé, titre Cormorant, flèche dorée. */
export const ENTETE = {
  headerTintColor: '#D4AF37',
  headerStyle: { backgroundColor: '#002E1A' },
  headerTitleStyle: { color: '#FFFFFF', fontFamily: 'CormorantGaramond_700Bold', fontSize: 21 },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal' as const,
};

export const espace = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };

/**
 * Avec une police personnalisée, « fontWeight » ne doit pas être utilisé (Android choisit
 * alors une police système) : on remplace le poids demandé par la bonne variante de la police.
 */
function avecPolice(style: StyleProp<TextStyle>, normale: string, grasse: string): TextStyle {
  const s = StyleSheet.flatten(style) ?? {};
  const { fontWeight, ...reste } = s;
  const gras = fontWeight === 'bold' || Number(fontWeight) >= 600;
  return { ...reste, fontFamily: s.fontFamily ?? (gras ? grasse : normale) };
}

// ── Fond et écran ─────────────────────────────────────────────────

/** Masques Wê en filigrane, comme sur le site. */
export function Motif() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image source={require('@/assets/images/masque.png')} style={[s.masque, { top: 80, right: -70 }]} contentFit="contain" />
      <Image source={require('@/assets/images/masque.png')} style={[s.masque, { top: 900, left: -80 }]} contentFit="contain" />
      <Image source={require('@/assets/images/masque.png')} style={[s.masque, { top: 1800, right: -60 }]} contentFit="contain" />
    </View>
  );
}

export function Ecran({
  children,
  actualisation,
  onActualiser,
  style,
  motif = true,
  sansMarge,
}: {
  children: ReactNode;
  actualisation?: boolean;
  onActualiser?: () => void;
  style?: StyleProp<ViewStyle>;
  motif?: boolean;
  sansMarge?: boolean;
}) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.fond }}
      contentContainerStyle={[sansMarge ? { paddingBottom: espace.xxl * 2 } : { padding: espace.l, gap: espace.l, paddingBottom: espace.xxl * 2 }, style]}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onActualiser ? <RefreshControl refreshing={Boolean(actualisation)} onRefresh={onActualiser} tintColor={C.or} colors={[C.orFonce]} /> : undefined
      }>
      {motif ? <Motif /> : null}
      {children}
    </ScrollView>
  );
}

/** Section du site : fond vert ou vert foncé, contenu centré. */
export function Section({ children, fonce, style }: { children: ReactNode; fonce?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ backgroundColor: fonce ? C.fondFonce : 'transparent', paddingHorizontal: espace.l, paddingVertical: espace.xxl + 8, gap: espace.l }, style]}>{children}</View>;
}

// ── Textes ────────────────────────────────────────────────────────

/** Grand titre doré (Cormorant Garamond), comme les titres « gold-text » du site. */
export function TitreOr({ children, style, centre = true }: { children: ReactNode; style?: StyleProp<TextStyle>; centre?: boolean }) {
  return <Text style={[s.titreOr, centre && { textAlign: 'center' }, style]}>{children}</Text>;
}

export function Titre({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.titre, avecPolice(style, F.titre, F.titre)]}>{children}</Text>;
}

/** Sous-titre en capitales espacées (Josefin Sans). */
export function SousTitre({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.sousTitre, style]}>{children}</Text>;
}

export function Texte({ children, style, faible, centre }: { children: ReactNode; style?: StyleProp<TextStyle>; faible?: boolean; centre?: boolean }) {
  return (
    <Text style={[s.texte, faible && { color: C.texte2 }, centre && { textAlign: 'center' }, avecPolice(style, F.texte, F.texteGras)]}>{children}</Text>
  );
}

/** Séparateur doré du site : trait — losange — trait. */
export function SeparateurOr({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: espace.m, paddingVertical: espace.s }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <LinearGradient colors={['transparent', C.orFonce]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, height: 1 }} />
      <View style={{ width: 9, height: 9, backgroundColor: C.or, transform: [{ rotate: '45deg' }] }} />
      <LinearGradient colors={[C.orFonce, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, height: 1 }} />
    </View>
  );
}

// ── Conteneurs ────────────────────────────────────────────────────

export function Carte({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [s.carte, pressed && { opacity: 0.75 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[s.carte, style]}>{children}</View>;
}

/** Carte avec un liseré doré en haut (cartes « chiffres » et « récompenses » du site). */
export function CarteOr({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[s.carte, { overflow: 'hidden', alignItems: 'center', paddingVertical: espace.xl }, style]}>
      <LinearGradient colors={[...DEGRADE_OR]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3 }} />
      {children}
    </View>
  );
}

export function Ligne({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: espace.m }, style]}>{children}</View>;
}

/** Chiffre clé (solde, votes du jour…). */
export function Chiffre({ libelle, valeur, couleur }: { libelle: string; valeur: string | number; couleur?: string }) {
  return (
    <View style={[s.carte, { flex: 1, minWidth: 140, gap: espace.xs }]}>
      <Text style={s.libelle}>{libelle}</Text>
      <Text style={[s.chiffreValeur, couleur ? { color: couleur } : null]} selectable>
        {valeur}
      </Text>
    </View>
  );
}

// ── Boutons et champs ─────────────────────────────────────────────

/**
 * Boutons du site :
 *  - principal : contour or sur fond sombre, texte en capitales (GoldButton) ;
 *  - plein : dégradé or, texte noir (bouton « Payer » de la fenêtre de vote) ;
 *  - secondaire, danger.
 */
export function Bouton({
  titre,
  onPress,
  variante = 'principal',
  chargement,
  desactive,
  style,
}: {
  titre: string;
  onPress: () => void;
  variante?: 'principal' | 'plein' | 'secondaire' | 'danger';
  chargement?: boolean;
  desactive?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const inactif = desactive || chargement;
  const couleurTexte = variante === 'plein' ? '#000' : variante === 'danger' ? C.rouge : variante === 'secondaire' ? C.texte : C.orClair;
  const contenu = chargement ? (
    <ActivityIndicator color={couleurTexte} />
  ) : (
    <Text style={[s.boutonTexte, { color: couleurTexte }]}>{titre}</Text>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(inactif) }}
      disabled={inactif}
      onPress={onPress}
      style={({ pressed }) => [
        s.bouton,
        variante === 'principal' && { borderWidth: 1, borderColor: C.orClair, backgroundColor: 'rgba(10,25,20,0.6)' },
        variante === 'secondaire' && { backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: C.bordLeger },
        variante === 'danger' && { backgroundColor: 'rgba(255,138,128,0.12)', borderWidth: 1, borderColor: 'rgba(255,138,128,0.4)' },
        { opacity: inactif ? 0.5 : pressed ? 0.8 : 1 },
        style,
      ]}>
      {variante === 'plein' ? (
        <LinearGradient colors={['#D4AF37', '#F5D97F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[StyleSheet.absoluteFill, { borderRadius: 6 }]} />
      ) : null}
      {contenu}
    </Pressable>
  );
}

export function Champ({ libelle, obligatoire, aide, erreur, style, ...props }: TextInputProps & { libelle: string; obligatoire?: boolean; aide?: string; erreur?: string | null }) {
  const motDePasse = Boolean(props.secureTextEntry);
  const [visible, setVisible] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.libelle}>
        {libelle}
        {obligatoire ? <Text style={{ color: C.or }}> *</Text> : null}
      </Text>
      <View style={{ justifyContent: 'center' }}>
        <TextInput
          placeholderTextColor={C.texte3}
          selectionColor={C.or}
          style={[s.champ, erreur ? { borderColor: C.rouge } : null, props.multiline ? { minHeight: 120, textAlignVertical: 'top', paddingTop: 14 } : null, motDePasse ? { paddingRight: 52 } : null, style]}
          {...props}
          secureTextEntry={motDePasse && !visible}
        />
        {/* Œil : afficher ou masquer le mot de passe tapé */}
        {motDePasse ? (
          <Pressable
            onPress={() => setVisible((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            hitSlop={10}
            style={{ position: 'absolute', right: 6, padding: 10 }}>
            <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={22} color={C.or} />
          </Pressable>
        ) : null}
      </View>
      {erreur ? <Text style={[s.petit, { color: C.rouge }]}>{erreur}</Text> : aide ? <Text style={s.petit}>{aide}</Text> : null}
    </View>
  );
}

/** Choix parmi plusieurs options (montant, opérateur, liste déroulante du site…). */
export function Choix<T extends string | number>({
  options,
  valeur,
  onChange,
  libelle,
}: {
  options: { valeur: T; libelle: string; detail?: string; couleur?: string }[];
  valeur: T;
  onChange: (v: T) => void;
  libelle?: string;
}) {
  return (
    <View style={{ gap: 6 }}>
      {libelle ? <Text style={s.libelle}>{libelle}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espace.s }}>
        {options.map((o) => {
          const actif = o.valeur === valeur;
          const couleur = o.couleur ?? C.or;
          return (
            <Pressable
              key={String(o.valeur)}
              onPress={() => onChange(o.valeur)}
              accessibilityRole="radio"
              accessibilityState={{ selected: actif }}
              style={[s.puce, actif && { borderColor: couleur, backgroundColor: `${couleur}22` }]}>
              <Text style={[s.puceTexte, actif && { color: couleur }]}>{o.libelle}</Text>
              {o.detail ? <Text style={s.puceDetail}>{o.detail}</Text> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ── États ─────────────────────────────────────────────────────────

const COULEURS_STATUT: Record<string, { texte: string; couleur: string }> = {
  success: { texte: 'Confirmé', couleur: C.vert },
  pending: { texte: 'En attente', couleur: C.orange },
  failed: { texte: 'Échoué', couleur: C.rouge },
  en_attente: { texte: 'En attente', couleur: C.orange },
  paye: { texte: 'Payé', couleur: C.vert },
  refuse: { texte: 'Refusé', couleur: C.rouge },
  annule: { texte: 'Annulé', couleur: C.texte3 },
  gain: { texte: 'Gain', couleur: C.vert },
  annulation: { texte: 'Annulation', couleur: C.rouge },
  actif: { texte: 'Actif', couleur: C.vert },
  inactif: { texte: 'Inactif', couleur: C.texte3 },
};

export function Badge({ statut, texte }: { statut: string; texte?: string }) {
  const b = COULEURS_STATUT[statut] ?? { texte: statut, couleur: C.or };
  return (
    <View style={[s.badge, { borderColor: b.couleur }]}>
      <Text style={[s.badgeTexte, { color: b.couleur }]}>{texte ?? b.texte}</Text>
    </View>
  );
}

export function Chargement() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: espace.xxl, backgroundColor: C.fond }}>
      <ActivityIndicator color={C.or} size="large" />
    </View>
  );
}

export function Message({ texte, erreur, onReessayer }: { texte: string; erreur?: boolean; onReessayer?: () => void }) {
  return (
    <Carte style={{ alignItems: 'center', gap: espace.m, paddingVertical: espace.xl }}>
      <Text style={[s.titre, { fontSize: 19, textAlign: 'center', color: erreur ? C.rouge : C.texte2 }]}>{texte}</Text>
      {onReessayer ? <Bouton titre="Réessayer" variante="secondaire" onPress={onReessayer} /> : null}
    </Carte>
  );
}

const s = StyleSheet.create({
  masque: { position: 'absolute', width: 220, height: 300, opacity: 0.05 },
  titreOr: { color: C.or, fontFamily: F.titre, fontSize: 32, lineHeight: 38, letterSpacing: 0.5 },
  titre: { color: C.texte, fontFamily: F.titre, fontSize: 26, lineHeight: 32 },
  sousTitre: { color: C.or, fontFamily: F.sousTitreGras, fontSize: 12, textTransform: 'uppercase', letterSpacing: 2.4 },
  texte: { color: C.texte, fontFamily: F.texte, fontSize: 15, lineHeight: 23 },
  petit: { color: C.texte3, fontFamily: F.texte, fontSize: 12 },
  carte: {
    backgroundColor: C.carte,
    borderRadius: 14,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: C.bord,
    padding: espace.l,
    gap: espace.s,
  },
  libelle: { color: C.or, fontFamily: F.sousTitreGras, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.6 },
  chiffreValeur: { color: C.texte, fontFamily: F.titre, fontSize: 28, fontVariant: ['tabular-nums'] },
  bouton: {
    minHeight: 52,
    borderRadius: 6,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: espace.xl,
    overflow: 'hidden',
  },
  boutonTexte: { fontFamily: F.sousTitreGras, fontSize: 13, letterSpacing: 2.2, textTransform: 'uppercase', textAlign: 'center' },
  champ: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 10,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: C.bordLeger,
    color: C.texte,
    fontFamily: F.texte,
    fontSize: 16,
    paddingHorizontal: espace.l,
    paddingVertical: espace.m,
    minHeight: 52,
  },
  puce: {
    borderWidth: 1,
    borderColor: C.bordLeger,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 10,
    borderCurve: 'continuous',
    paddingHorizontal: espace.l,
    paddingVertical: espace.m,
    minWidth: 84,
  },
  puceTexte: { color: C.texte, fontFamily: F.texteGras, fontSize: 15 },
  puceDetail: { color: C.texte3, fontFamily: F.texte, fontSize: 12, marginTop: 2 },
  badge: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeTexte: { fontFamily: F.sousTitreGras, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase' },
});

/**
 * Texte saisi pouvant contenir une flèche (ex. « 10 → 31 décembre 2026 »).
 * Les polices du site (Josefin, DM Sans) n'ont pas le caractère « → » : sur Android il
 * s'affiche mal. Chaque flèche est donc remplacée par une icône, qui ne dépend d'aucune police.
 */
export function TexteFleche({ texte, style }: { texte: string; style?: StyleProp<TextStyle> }) {
  const morceaux = texte.split(/\s*[→⇒]\s*/);
  if (morceaux.length === 1) return <Text style={style}>{texte}</Text>;
  const { color, fontSize = 14 } = StyleSheet.flatten(style) ?? {};
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 6 }}>
      {morceaux.map((m, i) => (
        <Fragment key={i}>
          {i > 0 ? <Ionicons name="arrow-forward" size={fontSize + 1} color={typeof color === 'string' ? color : C.or} accessibilityLabel="au" /> : null}
          <Text style={style}>{m}</Text>
        </Fragment>
      ))}
    </View>
  );
}
