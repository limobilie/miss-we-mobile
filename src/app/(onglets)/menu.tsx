import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, Text, View } from 'react-native';

import { Reseaux, type NomIcone } from '@/components/miss-we';
import { Bouton, C, Carte, Ecran, F, SeparateurOr, SousTitre, Texte, espace } from '@/components/ui';
import { API_URL } from '@/lib/api';
import { PAGES_LEGALES } from '@/lib/contenu';
import { useSession } from '@/lib/session';

const LIENS: { titre: string; icone: NomIcone; href: Href }[] = [
  { titre: 'À Propos', icone: 'information-circle-outline', href: '/a-propos' },
  { titre: 'Candidatures', icone: 'ribbon-outline', href: '/candidatures' },
  { titre: 'Récompenses', icone: 'trophy-outline', href: '/recompenses' },
  { titre: 'Partenaires', icone: 'people-outline', href: '/partenaires' },
  { titre: 'Contact', icone: 'mail-outline', href: '/contact' },
];

function LigneMenu({ titre, icone, onPress, externe }: { titre: string; icone: NomIcone; onPress: () => void; externe?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={externe ? 'link' : 'button'}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: espace.m, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.bordLeger, opacity: pressed ? 0.6 : 1 })}>
      <Ionicons name={icone} size={20} color={C.or} />
      <Text style={{ flex: 1, color: C.texte, fontFamily: F.sousTitre, fontSize: 14, letterSpacing: 1.4, textTransform: 'uppercase' }}>{titre}</Text>
      <Ionicons name={externe ? 'open-outline' : 'chevron-forward'} size={16} color={C.texte3} />
    </Pressable>
  );
}

export default function Menu() {
  const { session, deconnecter } = useSession();

  return (
    <Ecran>
      <View style={{ alignItems: 'center', gap: espace.s }}>
        <Image source={require('@/assets/images/logo.png')} style={{ width: 90, height: 104 }} contentFit="contain" accessibilityLabel="Miss Wê" />
        <SousTitre>La beauté de la femme Wê</SousTitre>
      </View>

      <Carte style={{ paddingVertical: espace.xs }}>
        {LIENS.map((l) => (
          <LigneMenu key={l.titre} titre={l.titre} icone={l.icone} onPress={() => router.push(l.href)} />
        ))}
      </Carte>
      <Bouton titre="Devenir candidate" variante="plein" onPress={() => router.push('/inscription')} />

      <SeparateurOr />
      <SousTitre>Espace réservé</SousTitre>
      {session ? (
        <Carte style={{ gap: espace.m }}>
          <Texte faible>
            Connecté en tant que {session.role === 'admin' ? 'administrateur' : 'partenaire'} : {session.email}
          </Texte>
          <Bouton
            titre={session.role === 'admin' ? 'Ouvrir l’administration' : 'Ouvrir mon espace partenaire'}
            onPress={() => router.push(session.role === 'admin' ? '/admin' : '/partenaire')}
          />
          <Bouton titre="Se déconnecter" variante="danger" onPress={() => void deconnecter()} />
        </Carte>
      ) : (
        <Carte style={{ gap: espace.m }}>
          <Texte faible style={{ fontSize: 14 }}>
            Partenaires commerciaux et administrateurs : connectez-vous pour suivre vos gains ou gérer le concours.
          </Texte>
          <Bouton titre="Espace partenaire" onPress={() => router.push({ pathname: '/connexion', params: { type: 'partenaire' } })} />
          <Bouton titre="Administration" variante="secondaire" onPress={() => router.push({ pathname: '/connexion', params: { type: 'admin' } })} />
        </Carte>
      )}

      <SeparateurOr />
      <SousTitre>Légal & Règlement</SousTitre>
      <Carte style={{ paddingVertical: espace.xs }}>
        {PAGES_LEGALES.map((p) => (
          <LigneMenu key={p.chemin} titre={p.titre} icone="document-text-outline" externe onPress={() => WebBrowser.openBrowserAsync(`${API_URL}${p.chemin}`)} />
        ))}
      </Carte>

      <SeparateurOr />
      <Reseaux avecOtelix />
      <Texte faible centre style={{ fontSize: 12 }}>
        © 2026 Miss Wê. Tous droits réservés.
      </Texte>
    </Ecran>
  );
}
