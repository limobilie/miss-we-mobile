import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { C, Carte, CarteOr, DEGRADE_OR, F, Ligne, SousTitre, Texte, TitreOr, espace } from '@/components/ui';
import { OTELIX, RESEAUX } from '@/lib/contenu';
import type { ContenuRecompenses } from '@/lib/contenu-site';

export type NomIcone = ComponentProps<typeof Ionicons>['name'];

/** Icône du site (traits fins dorés), sur un rond vert translucide. */
export function IconeRonde({ nom, taille = 26 }: { nom: NomIcone; taille?: number }) {
  return (
    <View style={{ width: taille * 2.4, height: taille * 2.4, borderRadius: taille * 1.2, backgroundColor: 'rgba(191,149,63,0.12)', alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={nom} size={taille} color={C.orClair} />
    </View>
  );
}

// ── Bandeau d'en-tête avec photo (accueil, candidatures, inscription) ─

export function Bandeau({ image, children, hauteur = 460, opacite = 0.55 }: { image: ImageSource | number; children: ReactNode; hauteur?: number; opacite?: number }) {
  return (
    <View style={{ minHeight: hauteur, justifyContent: 'flex-end' }}>
      <Image source={image} style={{ position: 'absolute', inset: 0 }} contentFit="cover" transition={300} />
      <LinearGradient
        colors={[`rgba(0,66,37,${opacite})`, `rgba(0,66,37,${Math.min(1, opacite + 0.25)})`, C.fond]}
        locations={[0, 0.6, 1]}
        style={{ position: 'absolute', inset: 0 }}
      />
      <View style={{ padding: espace.l, paddingTop: espace.xxl * 2, gap: espace.l, alignItems: 'center' }}>{children}</View>
    </View>
  );
}

/** En-tête simple des pages intérieures (titre doré + sous-titre + séparateur). */
export function EnTetePage({ surtitre, titre, texte }: { surtitre?: string; titre: string; texte?: string }) {
  return (
    <View style={{ alignItems: 'center', gap: espace.m, paddingTop: espace.l }}>
      {surtitre ? <SousTitre style={{ textAlign: 'center' }}>{surtitre}</SousTitre> : null}
      <TitreOr style={{ fontSize: 36, lineHeight: 42 }}>{titre}</TitreOr>
      {texte ? (
        <Text style={{ color: C.texte, fontFamily: F.sousTitre, fontSize: 15, lineHeight: 23, textAlign: 'center', letterSpacing: 0.6 }}>{texte}</Text>
      ) : null}
    </View>
  );
}

// ── Compte à rebours « La Grande Finale » ─────────────────────────

function reste(cible: Date) {
  const ms = Math.max(0, cible.getTime() - Date.now());
  return {
    fini: ms === 0,
    jours: Math.floor(ms / 86400000),
    heures: Math.floor((ms / 3600000) % 24),
    minutes: Math.floor((ms / 60000) % 60),
    secondes: Math.floor((ms / 1000) % 60),
  };
}

export function CompteARebours({ cible }: { cible: Date }) {
  const [t, setT] = useState(() => reste(cible));
  useEffect(() => {
    const id = setInterval(() => setT(reste(cible)), 1000);
    return () => clearInterval(id);
  }, [cible]);

  if (t.fini) return <TitreOr style={{ fontSize: 24 }}>L’événement a commencé !</TitreOr>;
  const cases = [
    { v: t.jours, l: 'Jours' },
    { v: t.heures, l: 'Heures' },
    { v: t.minutes, l: 'Minutes' },
    { v: t.secondes, l: 'Secondes' },
  ];
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: espace.s }} accessibilityLabel={`${t.jours} jours, ${t.heures} heures, ${t.minutes} minutes avant la finale`}>
      {cases.map((c) => (
        <View key={c.l} style={{ width: 76, paddingVertical: espace.m, alignItems: 'center', borderRadius: 10, borderWidth: 1, borderColor: C.bord, backgroundColor: 'rgba(255,255,255,0.05)' }}>
          <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 30, fontVariant: ['tabular-nums'] }}>{c.v}</Text>
          <Text style={{ color: C.texte2, fontFamily: F.sousTitreGras, fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase' }}>{c.l}</Text>
        </View>
      ))}
    </View>
  );
}

// ── Récompenses (accueil et page Récompenses) ─────────────────────

function Avantages({ liste }: { liste: string[] }) {
  return (
    <View style={{ alignSelf: 'stretch', borderTopWidth: 1, borderTopColor: C.bordLeger, paddingTop: espace.m, gap: espace.s, marginTop: espace.s }}>
      {liste.map((a) => (
        <Texte key={a} faible centre style={{ fontSize: 14 }}>
          {a}
        </Texte>
      ))}
    </View>
  );
}

// Icônes des atouts de la Miss, dans l'ordre (non modifiables)
const ICONES_ATOUTS: NomIcone[] = ['map-outline', 'star-outline'];

export function BlocRecompenses({ contenu, finalistesLong }: { contenu: ContenuRecompenses; finalistesLong?: boolean }) {
  const { miss, dauphines } = contenu;
  return (
    <View style={{ gap: espace.xl }}>
      <View style={{ paddingTop: 14 }}>
        <View style={{ position: 'absolute', top: 0, alignSelf: 'center', zIndex: 2, borderRadius: 999, overflow: 'hidden' }}>
          <LinearGradient colors={[...DEGRADE_OR]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ paddingHorizontal: 22, paddingVertical: 7 }}>
            <Text style={{ fontFamily: F.sousTitreGras, fontSize: 11, letterSpacing: 2, color: '#000' }}>GRAND PRIX</Text>
          </LinearGradient>
        </View>
        <CarteOr style={{ borderColor: C.or, gap: espace.m, paddingTop: espace.xxl }}>
          <Ionicons name="trophy-outline" size={60} color={C.orClair} />
          <SousTitre style={{ color: C.orClair }}>{miss.titre}</SousTitre>
          <TitreOr style={{ fontSize: 34, color: C.orClair }}>{miss.montant}</TitreOr>
          {miss.atouts.map((a, i) => (
            <Ligne key={i} style={{ gap: espace.s }}>
              <Ionicons name={ICONES_ATOUTS[i % ICONES_ATOUTS.length]} size={20} color={C.orClair} />
              <Texte style={{ color: C.orClair, fontWeight: '700', fontSize: 14 }}>{a}</Texte>
            </Ligne>
          ))}
          <Avantages liste={miss.avantages} />
        </CarteOr>
      </View>
      {dauphines.map((d, i) => (
        <Carte key={i} style={{ alignItems: 'center', paddingVertical: espace.xl, gap: espace.s }}>
          <Ionicons name="ribbon-outline" size={44} color={C.orClair} />
          <SousTitre style={{ color: C.orClair }}>{d.titre}</SousTitre>
          <TitreOr style={{ fontSize: 28, color: C.texte }}>{d.montant}</TitreOr>
          <Avantages liste={d.avantages} />
        </Carte>
      ))}
      <View style={{ flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.18)', borderRadius: 12, overflow: 'hidden' }}>
        <View style={{ width: 4, backgroundColor: C.orClair }} />
        <View style={{ flex: 1, padding: espace.l, gap: espace.s, alignItems: 'center' }}>
          <Ionicons name="gift-outline" size={30} color={C.orClair} />
          {finalistesLong ? (
            <>
              <TitreOr style={{ fontSize: 22, color: C.orClair }}>{contenu.finalistesTitre}</TitreOr>
              <Texte centre>{contenu.finalistes}</Texte>
            </>
          ) : (
            <Texte centre>
              <Text style={{ color: C.orClair, fontFamily: F.texteGras }}>{contenu.finalistesTitre} : </Text>
              {contenu.finalistes}
            </Texte>
          )}
        </View>
      </View>
    </View>
  );
}

// ── Réseaux sociaux (boutons flottants et pied de page du site) ───

export function Reseaux({ avecOtelix }: { avecOtelix?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: espace.m }}>
      {avecOtelix ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Otelix"
          onPress={() => WebBrowser.openBrowserAsync(OTELIX)}
          style={{ width: 48, height: 48, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: C.orClair, backgroundColor: '#fff' }}>
          <Image source={require('@/assets/images/otelix.jpg')} style={{ width: '100%', height: '100%' }} contentFit="cover" />
        </Pressable>
      ) : null}
      {RESEAUX.map((r) => (
        <Pressable
          key={r.nom}
          accessibilityRole="link"
          accessibilityLabel={r.nom}
          onPress={() => WebBrowser.openBrowserAsync(r.url)}
          style={({ pressed }) => ({
            width: 48,
            height: 48,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: C.orClair,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? 'rgba(252,246,186,0.15)' : 'rgba(0,46,26,0.6)',
          })}>
          <Ionicons name={r.icone as NomIcone} size={21} color={C.orClair} />
        </Pressable>
      ))}
    </View>
  );
}

/** Liste à puces dorées (critères, aptitudes, pièces…). */
export function ListePoints({ elements }: { elements: string[] }) {
  return (
    <View style={{ gap: espace.m }}>
      {elements.map((e) => (
        <View key={e} style={{ flexDirection: 'row', gap: espace.s }}>
          <Text style={{ color: C.or, fontSize: 18, lineHeight: 22 }}>·</Text>
          <Texte style={{ flex: 1, fontSize: 15 }}>{e}</Texte>
        </View>
      ))}
    </View>
  );
}

/** Carte à titre avec icône (pages Candidatures, Contact). */
export function CarteTitree({ icone, titre, etiquette, children }: { icone?: NomIcone; titre: string; etiquette?: string; children: ReactNode }) {
  return (
    <Carte style={{ gap: espace.l, padding: espace.xl }}>
      <Ligne style={{ alignItems: 'flex-start', paddingBottom: espace.m, borderBottomWidth: 1, borderBottomColor: C.bordLeger }}>
        {icone ? (
          <View style={{ width: 36, height: 36, borderRadius: 8, borderWidth: 1, borderColor: C.bord, backgroundColor: 'rgba(191,149,63,0.1)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={icone} size={18} color={C.or} />
          </View>
        ) : null}
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 23 }}>{titre}</Text>
          {etiquette ? (
            <View style={{ alignSelf: 'flex-start', borderWidth: 1, borderColor: C.bord, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2, backgroundColor: 'rgba(191,149,63,0.12)' }}>
              <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase' }}>{etiquette}</Text>
            </View>
          ) : null}
        </View>
      </Ligne>
      {children}
    </Carte>
  );
}
