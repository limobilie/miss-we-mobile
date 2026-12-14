import { useState } from 'react';

import { Bouton, C, Carte, Champ, Ecran, Texte, espace } from '@/components/ui';
import { appelApi, verifier, type Resultat } from '@/lib/api';

export default function MotDePasseOublie() {
  const [email, setEmail] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [retour, setRetour] = useState<{ ok: boolean; texte: string } | null>(null);

  async function envoyer() {
    setRetour(null);
    setEnvoi(true);
    try {
      const r = await appelApi<Resultat>('mot-de-passe-oublie', { corps: { email: email.trim().toLowerCase() } });
      setRetour({ ok: true, texte: verifier(r) });
    } catch (e) {
      setRetour({ ok: false, texte: e instanceof Error ? e.message : 'Erreur inconnue' });
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Ecran>
      <Texte faible>Indiquez l’adresse e-mail de votre compte partenaire. Vous recevrez un lien pour choisir un nouveau mot de passe.</Texte>
      <Carte style={{ gap: espace.m }}>
        <Champ libelle="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        {retour ? <Texte style={{ color: retour.ok ? C.vert : C.rouge }}>{retour.texte}</Texte> : null}
        <Bouton titre="Recevoir le lien" onPress={envoyer} chargement={envoi} />
      </Carte>
    </Ecran>
  );
}
