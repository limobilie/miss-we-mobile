import { useState } from 'react';
import { Alert } from 'react-native';

import { Bouton, C, Carte, Champ, Texte, Titre, espace } from '@/components/ui';
import { appelApi, verifier, type Resultat } from '@/lib/api';
import { useSession } from '@/lib/session';

/**
 * Changement de mot de passe (partenaire ou admin). Le serveur ferme ensuite toutes les
 * sessions ouvertes avec l'ancien mot de passe, y compris celle-ci : on déconnecte.
 */
export function ChangerMotDePasse({ chemin }: { chemin: 'partenaire/mot-de-passe' | 'admin/mot-de-passe' }) {
  const { session, deconnecter } = useSession();
  const [actuel, setActuel] = useState('');
  const [nouveau, setNouveau] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  async function valider() {
    setErreur('');
    if (nouveau.length < 10) return setErreur('Le nouveau mot de passe doit faire au moins 10 caractères.');
    if (nouveau !== confirmation) return setErreur('Les deux nouveaux mots de passe ne correspondent pas.');
    setEnvoi(true);
    try {
      const r = await appelApi<Resultat>(chemin, {
        jeton: session?.jeton,
        corps: { currentPassword: actuel, newPassword: nouveau, confirmPassword: confirmation },
      });
      const message = verifier(r);
      Alert.alert('Mot de passe changé', message, [{ text: 'OK', onPress: () => void deconnecter() }]);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Carte style={{ gap: espace.m }}>
      <Titre style={{ fontSize: 18 }}>Changer mon mot de passe</Titre>
      <Champ libelle="Mot de passe actuel" value={actuel} onChangeText={setActuel} secureTextEntry autoComplete="current-password" />
      <Champ libelle="Nouveau mot de passe (10 caractères min.)" value={nouveau} onChangeText={setNouveau} secureTextEntry autoComplete="new-password" textContentType="newPassword" />
      <Champ libelle="Confirmer le nouveau mot de passe" value={confirmation} onChangeText={setConfirmation} secureTextEntry autoComplete="new-password" />
      {erreur ? <Texte style={{ color: C.rouge }}>{erreur}</Texte> : null}
      <Bouton titre="Enregistrer" onPress={valider} chargement={envoi} />
    </Carte>
  );
}
