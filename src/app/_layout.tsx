import { CormorantGaramond_500Medium_Italic, CormorantGaramond_600SemiBold, CormorantGaramond_700Bold } from '@expo-google-fonts/cormorant-garamond';
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { JosefinSans_600SemiBold, JosefinSans_700Bold } from '@expo-google-fonts/josefin-sans';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { BandeauMiseAJour } from '@/components/mise-a-jour';
import { C, ENTETE } from '@/components/ui';
import { useOuvertureNotifications } from '@/lib/notifications';
import { FournisseurPastilles } from '@/lib/pastilles';
import { FournisseurSession } from '@/lib/session';

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, primary: C.or, background: C.fond, card: C.fondFonce, text: C.texte, border: C.bord },
};

export default function RacineLayout() {
  useOuvertureNotifications();
  const [polices, erreur] = useFonts({
    CormorantGaramond_500Medium_Italic,
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
    JosefinSans_600SemiBold,
    JosefinSans_700Bold,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  useEffect(() => {
    if (polices || erreur) SplashScreen.hideAsync();
  }, [polices, erreur]);

  if (!polices && !erreur) return null;

  return (
    <FournisseurSession>
      <FournisseurPastilles>
        <ThemeProvider value={theme}>
          <StatusBar style="light" />
          <Stack screenOptions={ENTETE}>
            <Stack.Screen name="(onglets)" options={{ headerShown: false }} />
            <Stack.Screen name="voter/[id]" options={{ title: 'Voter', presentation: 'modal' }} />
            <Stack.Screen name="a-propos" options={{ title: 'À Propos' }} />
            <Stack.Screen name="candidatures" options={{ title: 'Candidatures' }} />
            <Stack.Screen name="recompenses" options={{ title: 'Récompenses' }} />
            <Stack.Screen name="partenaires" options={{ title: 'Partenaires' }} />
            <Stack.Screen name="contact" options={{ title: 'Contact' }} />
            <Stack.Screen name="legal/[cle]" options={{ title: 'Légal' }} />
            <Stack.Screen name="inscription" options={{ title: 'Inscription' }} />
            <Stack.Screen name="connexion" options={{ title: 'Connexion', presentation: 'modal' }} />
            <Stack.Screen name="activer-compte" options={{ title: 'Activer mon compte', presentation: 'modal' }} />
            <Stack.Screen name="mot-de-passe-oublie" options={{ title: 'Mot de passe oublié', presentation: 'modal' }} />
            <Stack.Screen name="partenaire" options={{ headerShown: false }} />
            <Stack.Screen name="admin" options={{ headerShown: false }} />
          </Stack>
          <BandeauMiseAJour />
        </ThemeProvider>
      </FournisseurPastilles>
    </FournisseurSession>
  );
}
