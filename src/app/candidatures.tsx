import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Linking, Pressable, Text, View } from 'react-native';

import { Bandeau, CarteTitree, ListePoints, type NomIcone } from '@/components/miss-we';
import { Bouton, C, F, Ecran, Section, SousTitre, TitreOr, espace } from '@/components/ui';
import { imageDe, type Medias } from '@/lib/api';
import { CONTACT } from '@/lib/contenu';
import { useContenu } from '@/lib/contenu-site';
import { useDonnees } from '@/lib/use-donnees';

function LigneContact({ icone, libelle, valeur, onPress }: { icone: NomIcone; libelle: string; valeur: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: espace.m, opacity: pressed ? 0.6 : 1 })}>
      <Ionicons name={icone} size={22} color={C.or} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: C.texte3, fontFamily: F.sousTitreGras, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase' }}>{libelle}</Text>
        <Text style={{ color: C.texte, fontFamily: F.texteMoyen, fontSize: 15 }}>{valeur}</Text>
      </View>
    </Pressable>
  );
}

export default function Candidatures() {
  const { donnees: medias } = useDonnees<Medias>('media');
  const { contenu } = useContenu('candidatures');

  return (
    <Ecran sansMarge>
      <Bandeau image={imageDe(medias?.candidatures, require('@/assets/images/bg-candidature.jpg'))} hauteur={380}>
        <SousTitre>{contenu.edition}</SousTitre>
        <TitreOr style={{ fontSize: 40, lineHeight: 46 }}>{contenu.titre}</TitreOr>
        <Text style={{ color: C.texte, fontFamily: F.titreItalique, fontSize: 20, textAlign: 'center' }}>{contenu.sousTitre}</Text>
      </Bandeau>
      <Section>
        <CarteTitree icone="shield-checkmark-outline" titre="Critères de candidature">
          <ListePoints elements={contenu.criteres} />
        </CarteTitree>
        <CarteTitree icone="star-outline" titre="Aptitudes requises">
          <ListePoints elements={contenu.aptitudes} />
        </CarteTitree>
        <CarteTitree icone="document-text-outline" titre="Pièces à fournir" etiquette="par email">
          <ListePoints elements={contenu.pieces} />
        </CarteTitree>
        <CarteTitree icone="location-outline" titre="Zones à représenter">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espace.s }}>
            {contenu.zones.map((z, i) => (
              <View key={i} style={{ borderWidth: 1, borderColor: C.bord, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: 'rgba(191,149,63,0.1)' }}>
                <Text style={{ color: C.orClair, fontFamily: F.sousTitreGras, fontSize: 12, letterSpacing: 1 }}>{z}</Text>
              </View>
            ))}
          </View>
        </CarteTitree>
        <CarteTitree icone="call-outline" titre="Contact & Inscription">
          <LigneContact icone="logo-whatsapp" libelle="WhatsApp" valeur={CONTACT.telephone} onPress={() => WebBrowser.openBrowserAsync(CONTACT.whatsapp)} />
          <LigneContact icone="mail-outline" libelle="Email" valeur={CONTACT.email} onPress={() => Linking.openURL(`mailto:${CONTACT.email}`)} />
        </CarteTitree>
        <Bouton titre="Remplir le formulaire" variante="plein" onPress={() => router.push('/inscription')} />
      </Section>
    </Ecran>
  );
}
