import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { EnTetePage, IconeRonde, type NomIcone } from '@/components/miss-we';
import { Bouton, C, Carte, Ecran, F, Section, SeparateurOr, SousTitre, Texte, TitreOr, espace } from '@/components/ui';
import { imageDe, type Medias } from '@/lib/api';
import { useContenu } from '@/lib/contenu-site';
import { useDonnees } from '@/lib/use-donnees';

// Icônes, dans l'ordre (non modifiables : seuls les textes changent)
const ICONES_OBJECTIFS: NomIcone[] = ['globe-outline', 'ribbon-outline', 'heart-outline', 'sparkles-outline'];
const ICONES_PARTICULARITES: NomIcone[] = ['people-outline', 'book-outline', 'sparkles-outline'];

export default function APropos() {
  const { donnees: medias } = useDonnees<Medias>('media');
  const { contenu: A_PROPOS, actualisation, recharger } = useContenu('a-propos');
  const o = A_PROPOS.organisateur;

  return (
    <Ecran sansMarge actualisation={actualisation} onActualiser={recharger}>
      <Section>
        <EnTetePage surtitre="Présentation officielle" titre="À Propos de Miss Wê" />
        <SeparateurOr />
        {A_PROPOS.paragraphes.map((p, i) => (
          <Texte key={i} style={{ textAlign: 'justify' }}>
            {p}
          </Texte>
        ))}
      </Section>

      <Section fonce style={{ alignItems: 'center' }}>
        <TitreOr>Notre Essence</TitreOr>
        <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 24, textAlign: 'center' }}>MISS WÊ =</Text>
        {A_PROPOS.essence.map((e, i) => (
          <Text key={i} style={{ color: C.texte, fontFamily: F.sousTitreGras, fontSize: 16, letterSpacing: 3, textAlign: 'center' }}>
            {i > 0 ? '+ ' : ''}
            {e.toLocaleUpperCase('fr-FR')}
          </Text>
        ))}
        <Text style={{ color: C.orClair, fontFamily: F.titreItalique, fontSize: 21, lineHeight: 28, textAlign: 'center', marginTop: espace.m }}>« {A_PROPOS.citation} »</Text>
      </Section>

      <Section>
        <TitreOr>Nos Objectifs</TitreOr>
        {A_PROPOS.objectifs.map((x, i) => (
          <Carte key={i} style={{ alignItems: 'center', gap: espace.m, paddingVertical: espace.xl }}>
            <IconeRonde nom={ICONES_OBJECTIFS[i % ICONES_OBJECTIFS.length]} />
            <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 23 }}>{x.titre}</Text>
            <Texte faible centre>
              {x.texte}
            </Texte>
          </Carte>
        ))}
      </Section>

      <Section fonce>
        <TitreOr>Le Fonctionnement</TitreOr>
        {A_PROPOS.etapes.map((e, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: espace.l }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: C.or, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 20 }}>{String(i + 1).padStart(2, '0')}</Text>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 21 }}>{e.titre}</Text>
              <Texte faible style={{ fontSize: 14 }}>
                {e.texte}
              </Texte>
            </View>
          </View>
        ))}
      </Section>

      <Section>
        <TitreOr>Les Particularités</TitreOr>
        <Texte centre faible>
          {A_PROPOS.particularitesIntro}
        </Texte>
        {A_PROPOS.particularites.map((p, i) => (
          <Carte key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: espace.m }}>
            <Ionicons name={ICONES_PARTICULARITES[i % ICONES_PARTICULARITES.length]} size={26} color={C.or} />
            <Texte style={{ flex: 1 }}>{p}</Texte>
          </Carte>
        ))}
      </Section>

      <Section fonce style={{ alignItems: 'center' }}>
        <View style={{ width: '100%', borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: C.bord }}>
          <Image source={imageDe(medias?.president, require('@/assets/images/president.png'))} style={{ width: '100%', aspectRatio: 4 / 5 }} contentFit="cover" transition={300} accessibilityLabel={o.nom} />
        </View>
        <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 26, textAlign: 'center' }}>{o.nom}</Text>
        <SousTitre>{o.role}</SousTitre>
        <TitreOr style={{ fontSize: 28 }}>La Vision Derrière L’Excellence</TitreOr>
        {o.textes.map((t, i) => (
          <Texte key={i} centre faible>
            {t}
          </Texte>
        ))}
        <Bouton titre="Devenir candidate" variante="plein" onPress={() => router.push('/inscription')} style={{ alignSelf: 'stretch' }} />
        <Bouton titre="Nous contacter" onPress={() => router.push('/contact')} style={{ alignSelf: 'stretch' }} />
      </Section>
    </Ecran>
  );
}
