import { Stack, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { C, Carte, Ecran, F, Message, SeparateurOr, espace } from '@/components/ui';
import { PAGES_LEGALES, type BlocLegal } from '@/lib/pages-legales';

/** Texte d'un bloc, avec les passages en gras du site. */
function Morceaux({ bloc }: { bloc: BlocLegal }) {
  return bloc.texte.map(([t, gras], i) => (
    <Text key={i} style={gras ? { fontFamily: F.texteGras, color: C.texte } : null}>
      {t}
    </Text>
  ));
}

function Bloc({ bloc }: { bloc: BlocLegal }) {
  switch (bloc.type) {
    case 'date':
      return (
        <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase' }}>
          <Morceaux bloc={bloc} />
        </Text>
      );
    case 'h1':
      return (
        <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 30, lineHeight: 36 }}>
          <Morceaux bloc={bloc} />
        </Text>
      );
    case 'h2':
      return (
        <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 22, lineHeight: 28, marginTop: espace.m }}>
          <Morceaux bloc={bloc} />
        </Text>
      );
    case 'li':
      return (
        <View style={{ flexDirection: 'row', gap: espace.s, paddingLeft: espace.s }}>
          <Text style={{ color: C.or, fontSize: 15, lineHeight: 23 }}>•</Text>
          <Text style={{ flex: 1, color: C.texte2, fontFamily: F.texte, fontSize: 15, lineHeight: 23 }}>
            <Morceaux bloc={bloc} />
          </Text>
        </View>
      );
    default:
      return (
        <Text style={{ color: C.texte2, fontFamily: F.texte, fontSize: 15, lineHeight: 23 }}>
          <Morceaux bloc={bloc} />
        </Text>
      );
  }
}

/** Page légale (mentions, CGU, RGPD, règlements) : mêmes textes que le site, lisibles hors ligne. */
export default function PageLegale() {
  const { cle } = useLocalSearchParams<{ cle: string }>();
  const page = PAGES_LEGALES.find((p) => p.cle === cle);

  if (!page) return <Ecran><Message texte="Page introuvable." erreur /></Ecran>;

  const [debut, ...suite] = page.blocs;
  return (
    <Ecran>
      <Stack.Screen options={{ title: page.titre }} />
      <Carte style={{ gap: espace.m }}>
        {debut ? <Bloc bloc={debut} /> : null}
        {suite.map((b, i) => (
          <View key={i}>
            {b.type === 'h1' ? <Bloc bloc={b} /> : null}
            {b.type === 'h1' ? <SeparateurOr style={{ marginTop: espace.m }} /> : <Bloc bloc={b} />}
          </View>
        ))}
      </Carte>
    </Ecran>
  );
}
