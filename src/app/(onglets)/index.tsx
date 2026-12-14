import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Bandeau, BlocRecompenses, CompteARebours, IconeRonde, Reseaux, type NomIcone } from '@/components/miss-we';
import { Bouton, C, Carte, CarteOr, Ecran, F, Section, SeparateurOr, SousTitre, Texte, TitreOr, espace } from '@/components/ui';
import { imageDe, type Medias } from '@/lib/api';
import { ACCUEIL, DATE_FINALE } from '@/lib/contenu';
import { useContenu } from '@/lib/contenu-site';
import { useDonnees } from '@/lib/use-donnees';

/** Accueil : mêmes sections que la page d'accueil du site. */
export default function Accueil() {
  const { donnees: medias, actualisation, recharger } = useDonnees<Medias>('media');
  const { contenu: recompenses } = useContenu('recompenses');

  return (
    <Ecran sansMarge actualisation={actualisation} onActualiser={recharger}>
      <Bandeau image={imageDe(medias?.accueil, require('@/assets/images/hero-accueil.jpg'))} hauteur={620}>
        <Image source={require('@/assets/images/logo.png')} style={{ width: 120, height: 140 }} contentFit="contain" accessibilityLabel="Logo Miss Wê" />
        <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 30, lineHeight: 36, textAlign: 'center', textTransform: 'uppercase' }}>
          MISS WÊ :{'\n'}
          {ACCUEIL.titre}
        </Text>
        <Texte centre style={{ fontSize: 14, lineHeight: 22 }}>
          {ACCUEIL.texte}
        </Texte>
        <Bouton titre="S’inscrire maintenant" onPress={() => router.push('/inscription')} style={{ alignSelf: 'stretch' }} />
      </Bandeau>

      <Section style={{ alignItems: 'center' }}>
        <SousTitre>La Grande Finale</SousTitre>
        <CompteARebours cible={DATE_FINALE} />
        <SeparateurOr style={{ alignSelf: 'stretch' }} />
      </Section>

      <Section fonce>
        <View style={{ flexDirection: 'row', gap: espace.s }}>
          {ACCUEIL.chiffres.map((c) => (
            <CarteOr key={c.libelle} style={{ flex: 1, paddingHorizontal: espace.s, gap: 4 }}>
              <TitreOr style={{ fontSize: 30 }}>{c.valeur}</TitreOr>
              <Text style={{ color: C.texte2, fontFamily: F.sousTitreGras, fontSize: 9.5, letterSpacing: 1, textTransform: 'uppercase', textAlign: 'center' }}>{c.libelle}</Text>
            </CarteOr>
          ))}
        </View>
      </Section>

      <Section>
        <TitreOr>Puis-je devenir Miss Wê ?</TitreOr>
        <Texte faible centre>
          Voici les critères essentiels pour l’édition 2027
        </Texte>
        {ACCUEIL.criteres.map((c) => (
          <Carte key={c.titre} style={{ alignItems: 'center', paddingVertical: espace.xl, gap: espace.m }}>
            <IconeRonde nom={c.icone as NomIcone} />
            <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 24 }}>{c.titre}</Text>
            <Texte faible centre>
              {c.texte}
            </Texte>
          </Carte>
        ))}
        <Bouton titre="Découvrir tous les critères" onPress={() => router.push('/candidatures')} />
      </Section>

      <Section fonce>
        <TitreOr>Récompenses Prestigieuses</TitreOr>
        <Texte faible centre>
          La quête de l’excellence récompensée avec éclat
        </Texte>
        <BlocRecompenses contenu={recompenses} />
      </Section>

      <Section>
        <TitreOr>Notre Mission</TitreOr>
        <SeparateurOr />
        {ACCUEIL.mission.map((p) => (
          <Texte key={p} centre>
            {p}
          </Texte>
        ))}
        <Bouton titre="Explorer la galerie" onPress={() => router.push('/galerie')} />
        <View style={{ borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: C.bord }}>
          <Image source={imageDe(medias?.mission, require('@/assets/images/galerie-3.jpg'))} style={{ width: '100%', aspectRatio: 3 / 4 }} contentFit="cover" transition={300} accessibilityLabel="Miss Wê" />
        </View>
      </Section>

      <Section fonce style={{ alignItems: 'center' }}>
        <Image source={require('@/assets/images/logo.png')} style={{ width: 80, height: 92 }} contentFit="contain" />
        <SousTitre style={{ textAlign: 'center' }}>La beauté de la femme Wê</SousTitre>
        <SeparateurOr style={{ alignSelf: 'stretch' }} />
        <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 22 }}>Rejoignez-nous</Text>
        <Reseaux avecOtelix />
      </Section>
    </Ecran>
  );
}
