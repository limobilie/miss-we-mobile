import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';

import { Bouton, C, Carte, Champ, Ecran, F, SousTitre, Texte, espace } from '@/components/ui';
import type { Role } from '@/lib/api';
import { useSession } from '@/lib/session';

export default function Connexion() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const role: Role = type === 'admin' ? 'admin' : 'partenaire';
  const { connecter } = useSession();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  async function valider() {
    setErreur('');
    if (!email.trim() || !motDePasse) return setErreur('Indiquez votre e-mail et votre mot de passe.');
    setEnvoi(true);
    try {
      const r = await connecter(email, motDePasse, role);
      router.replace(r === 'admin' ? '/admin' : '/partenaire');
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Connexion impossible.');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Ecran>
      <SousTitre>{role === 'admin' ? 'Administration' : 'Partenaire commercial'}</SousTitre>
      <Carte style={{ gap: espace.m }}>
        <Champ
          libelle="E-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="username"
        />
        <Champ
          libelle="Mot de passe"
          value={motDePasse}
          onChangeText={setMotDePasse}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          onSubmitEditing={valider}
        />
        {erreur ? <Texte style={{ color: C.rouge }}>{erreur}</Texte> : null}
        <Bouton titre="Se connecter" onPress={valider} chargement={envoi} />
      </Carte>
      {role === 'partenaire' ? (
        <>
          <Bouton titre="Mot de passe oublié ?" variante="secondaire" onPress={() => router.push('/mot-de-passe-oublie')} />
          <Bouton titre="J’ai reçu un lien d’invitation" variante="secondaire" onPress={() => router.push('/activer-compte')} />
        </>
      ) : null}
      {role === 'partenaire' ? (
        <Texte faible style={{ fontSize: 13, textAlign: 'center' }}>
          Pas encore de compte partenaire ? Le comité vous envoie un lien d’invitation par e-mail.
        </Texte>
      ) : null}
      {/* Accès administrateur : un petit lien discret, pas un bouton visible dans le menu public */}
      <Pressable
        onPress={() => {
          setErreur('');
          router.setParams({ type: role === 'admin' ? 'partenaire' : 'admin' });
        }}
        accessibilityRole="link"
        hitSlop={12}
        style={({ pressed }) => ({ alignSelf: 'center', opacity: pressed ? 0.5 : 1 })}>
        <Text style={{ color: C.texte3, fontFamily: F.texte, fontSize: 12, textDecorationLine: 'underline' }}>
          {role === 'admin' ? 'Retour à la connexion partenaire' : 'Vous êtes administrateur ?'}
        </Text>
      </Pressable>
    </Ecran>
  );
}
