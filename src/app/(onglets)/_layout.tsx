import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { BoutonMenu } from '@/components/menu-coulissant';
import { C, F } from '@/components/ui';

type Icone = ComponentProps<typeof Ionicons>['name'];

const ONGLETS: { nom: string; titre: string; icone: Icone }[] = [
  { nom: 'index', titre: 'Accueil', icone: 'home-outline' },
  { nom: 'vote', titre: 'Candidates', icone: 'ribbon-outline' },
  { nom: 'agenda', titre: 'Agenda', icone: 'calendar-outline' },
  { nom: 'galerie', titre: 'Galerie', icone: 'images-outline' },
  { nom: 'autres', titre: 'Autres', icone: 'grid-outline' },
];

function Logo() {
  return <Image source={require('@/assets/images/logo.png')} style={{ width: 34, height: 40, marginLeft: 16 }} contentFit="contain" accessibilityLabel="Miss Wê" />;
}

export default function OngletsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: C.or,
        tabBarInactiveTintColor: 'rgba(255,255,255,0.55)',
        tabBarStyle: { backgroundColor: C.fondFonce, borderTopColor: C.bord },
        tabBarLabelStyle: { fontFamily: F.sousTitreGras, fontSize: 10, letterSpacing: 0.8, textTransform: 'uppercase' },
        headerStyle: { backgroundColor: C.fondFonce },
        headerTitleStyle: { color: C.or, fontFamily: F.titre, fontSize: 22 },
        headerShadowVisible: false,
        headerLeft: () => <Logo />,
        // Menu coulissant, ouvert depuis le bouton ☰ en haut à droite de chaque onglet
        headerRight: () => <BoutonMenu />,
      }}>
      {ONGLETS.map((o) => (
        <Tabs.Screen
          key={o.nom}
          name={o.nom}
          options={{
            title: o.titre,
            headerTitle: o.titre,
            tabBarIcon: ({ color, size }) => <Ionicons name={o.icone} color={String(color)} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
