import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { ChoixMedia, useActionAdmin } from '@/components/admin-ui';
import { Bouton, Carte, Champ, Ecran, espace } from '@/components/ui';
import { joindre, urlImage, type FichierLocal, type SponsorAdmin } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

export default function FormulaireSponsor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { envoi, executer, confirmer } = useActionAdmin();
  const liste = useDonnees<SponsorAdmin[]>(id ? 'admin/sponsors' : null, { protege: true });
  const s = liste.donnees?.find((x) => x.id === id);
  const [saisie, setSaisie] = useState<{ nom: string; siteWeb: string } | null>(null);
  const f = saisie ?? { nom: s?.nom ?? '', siteWeb: s?.siteWeb ?? '' };
  const [logo, setLogo] = useState<FichierLocal | null>(null);

  async function enregistrer() {
    if (!id && !logo) return Alert.alert('Logo', 'Le logo est obligatoire.');
    const formulaire = new FormData();
    formulaire.append('nom', f.nom);
    formulaire.append('siteWeb', f.siteWeb);
    if (logo) joindre(formulaire, 'file', logo);
    await executer(id ? `admin/sponsors/${id}/modifier` : 'admin/sponsors', { formulaire }, { retour: true });
  }

  return (
    <Ecran>
      <Stack.Screen options={{ title: id ? 'Modifier le partenaire' : 'Nouveau partenaire' }} />
      <Carte style={{ gap: espace.m }}>
        <ChoixMedia libelle={id ? 'Logo (laisser vide pour garder l’actuel)' : 'Logo *'} apercu={logo?.uri ?? urlImage(s?.logoUrl)} onChoisi={setLogo} aide="Image · 5 Mo max" />
        <Champ libelle="Nom" obligatoire value={f.nom} onChangeText={(nom) => setSaisie({ ...f, nom })} maxLength={100} />
        <Champ libelle="Site web" value={f.siteWeb} onChangeText={(siteWeb) => setSaisie({ ...f, siteWeb })} placeholder="https://…" autoCapitalize="none" keyboardType="url" />
      </Carte>
      <Bouton titre="Enregistrer" variante="plein" onPress={enregistrer} chargement={envoi} />
      {id ? (
        <Bouton
          titre="Supprimer ce partenaire"
          variante="danger"
          onPress={() => confirmer(`Supprimer ${f.nom} ?`, 'Il ne sera plus affiché sur le site.', 'Supprimer', () => void executer(`admin/sponsors/${id}/supprimer`, { corps: {} }, { retour: true }))}
        />
      ) : null}
    </Ecran>
  );
}
