import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Bouton, C, Carte, Champ, Ecran, SousTitre, Texte, espace } from '@/components/ui';
import { appelApi, type Resultat } from '@/lib/api';

/** Lit le code secret dans le lien reçu par e-mail (…/partenaire/activer?jeton=XXXX), ou le code seul. */
function extraireJeton(saisie: string): string {
  const t = saisie.trim();
  const m = /[?&]jeton=([^&\s#]+)/.exec(t);
  return decodeURIComponent(m ? m[1] : t);
}

/**
 * Activation du compte partenaire (même étape que /partenaire/activer sur le site) :
 * le partenaire colle le lien reçu par e-mail, puis choisit son mot de passe.
 */
export default function ActiverCompte() {
  const params = useLocalSearchParams<{ jeton?: string }>();
  const [lien, setLien] = useState(params.jeton ?? '');
  const [compte, setCompte] = useState<{ nom: string; email: string; type: string } | null>(null);
  const [mdp, setMdp] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');
  const [envoi, setEnvoi] = useState(false);

  async function verifierLien() {
    setErreur('');
    const jeton = extraireJeton(lien);
    if (!jeton) return setErreur('Collez le lien reçu par e-mail.');
    setEnvoi(true);
    try {
      setCompte(await appelApi<{ nom: string; email: string; type: string }>(`partenaire/jeton?jeton=${encodeURIComponent(jeton)}`));
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Lien invalide.');
    } finally {
      setEnvoi(false);
    }
  }

  async function enregistrer() {
    setErreur('');
    setEnvoi(true);
    try {
      const r = await appelApi<Resultat>('partenaire/activer', { corps: { jeton: extraireJeton(lien), newPassword: mdp, confirmPassword: confirmation } });
      if (!r.success) throw new Error(r.error);
      setSucces(r.message ?? 'Mot de passe enregistré.');
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Erreur');
    } finally {
      setEnvoi(false);
    }
  }

  if (succes) {
    return (
      <Ecran>
        <Carte style={{ gap: espace.m, alignItems: 'center' }}>
          <SousTitre>Compte prêt</SousTitre>
          <Texte centre>{succes}</Texte>
          <Bouton titre="Se connecter" variante="plein" style={{ alignSelf: 'stretch' }} onPress={() => router.replace({ pathname: '/connexion', params: { type: 'partenaire' } })} />
        </Carte>
      </Ecran>
    );
  }

  return (
    <Ecran>
      {!compte ? (
        <Carte style={{ gap: espace.m }}>
          <SousTitre>Lien reçu par e-mail</SousTitre>
          <Texte faible style={{ fontSize: 14 }}>
            Copiez le lien de l’e-mail « Miss Wê » (invitation ou nouveau mot de passe) et collez-le ici.
          </Texte>
          <Champ libelle="Lien ou code" value={lien} onChangeText={setLien} placeholder="https://www.misswe.ci/partenaire/activer?jeton=…" autoCapitalize="none" autoCorrect={false} multiline />
          {erreur ? <Texte style={{ color: C.rouge }}>{erreur}</Texte> : null}
          <Bouton titre="Continuer" variante="plein" onPress={verifierLien} chargement={envoi} />
        </Carte>
      ) : (
        <Carte style={{ gap: espace.m }}>
          <SousTitre>{compte.type === 'invitation' ? 'Bienvenue ! Choisissez votre mot de passe' : 'Choisissez un nouveau mot de passe'}</SousTitre>
          <Texte faible>
            {compte.nom} · {compte.email}
          </Texte>
          <Champ libelle="Nouveau mot de passe" value={mdp} onChangeText={setMdp} secureTextEntry autoComplete="new-password" textContentType="newPassword" />
          <Champ libelle="Confirmer le mot de passe" value={confirmation} onChangeText={setConfirmation} secureTextEntry autoComplete="new-password" textContentType="newPassword" />
          {erreur ? <Texte style={{ color: C.rouge }}>{erreur}</Texte> : null}
          <Bouton titre="Enregistrer mon mot de passe" variante="plein" onPress={enregistrer} chargement={envoi} />
        </Carte>
      )}
    </Ecran>
  );
}
