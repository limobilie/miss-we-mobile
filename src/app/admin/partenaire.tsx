import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Share } from 'react-native';

import { useActionAdmin } from '@/components/admin-ui';
import { Bouton, Carte, Champ, Choix, Ecran, Texte, espace } from '@/components/ui';
import { type Config, type PartenaireAdmin } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

/** Créer ou modifier un partenaire commercial (mêmes champs et règles que le site). */
export default function FormulairePartenaire() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { envoi, executer } = useActionAdmin();
  const config = useDonnees<Config>('config');
  const liste = useDonnees<PartenaireAdmin[]>(id ? 'admin/partenaires' : null, { protege: true });
  const existant = liste.donnees?.find((p) => p.id === id);
  const [saisie, setSaisie] = useState<{ nom: string; email: string; telephoneRetrait: string; operateurRetrait: string } | null>(null);
  const f = saisie ?? {
    nom: existant?.nom ?? '',
    email: existant?.email ?? '',
    telephoneRetrait: existant?.telephoneRetrait ?? '',
    operateurRetrait: existant?.operateurRetrait ?? 'orange',
  };
  const maj = (k: keyof typeof f) => (v: string) => setSaisie({ ...f, [k]: v });
  const operateurs = Object.entries(config.donnees?.operateurs ?? { orange: 'Orange Money', mtn: 'MTN MoMo', moov: 'Moov Money', wave: 'Wave' });

  async function enregistrer() {
    await executer<{ success: boolean; message?: string; error?: string; lien?: string }>(
      id ? `admin/partenaires/${id}/modifier` : 'admin/partenaires',
      { corps: f },
      {
        retour: true,
        succes: (r) => {
          const lien = r.lien;
          Alert.alert(id ? 'Partenaire mis à jour' : 'Partenaire créé', `${r.message ?? ''}${lien ? '\n\nCe lien est secret : ne le transmettez qu’au partenaire.' : ''}`, [
            { text: 'OK' },
            ...(lien ? [{ text: 'Partager le lien', onPress: () => void Share.share({ message: `Miss Wê – votre lien personnel : ${lien}` }) }] : []),
          ]);
        },
      }
    );
  }

  return (
    <Ecran>
      <Stack.Screen options={{ title: id ? 'Modifier le partenaire' : 'Nouveau partenaire' }} />
      <Carte style={{ gap: espace.m }}>
        <Champ libelle="Nom" obligatoire value={f.nom} onChangeText={maj('nom')} placeholder="Ex : Jean Koffi" />
        <Champ libelle="E-mail" obligatoire value={f.email} onChangeText={maj('email')} keyboardType="email-address" autoCapitalize="none" placeholder="partenaire@email.com" />
        <Choix libelle="Opérateur de retrait *" options={operateurs.map(([valeur, libelle]) => ({ valeur, libelle }))} valeur={f.operateurRetrait} onChange={maj('operateurRetrait')} />
        <Champ libelle="Numéro de retrait" obligatoire value={f.telephoneRetrait} onChangeText={maj('telephoneRetrait')} keyboardType="phone-pad" placeholder="07 00 00 00 00" aide="10 chiffres" />
      </Carte>
      {id ? (
        <Texte faible style={{ fontSize: 13 }}>
          Si le numéro de retrait ou l’e-mail change, le partenaire est prévenu par e-mail (à l’ancienne et à la nouvelle adresse).
        </Texte>
      ) : (
        <Texte faible style={{ fontSize: 13 }}>Une invitation par e-mail lui permettra de choisir son mot de passe.</Texte>
      )}
      <Bouton titre={id ? 'Enregistrer' : 'Créer et envoyer l’invitation'} variante="plein" onPress={enregistrer} chargement={envoi} />
    </Ecran>
  );
}
