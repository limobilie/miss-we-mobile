import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { ChoixMedia, Selecteur, useActionAdmin } from '@/components/admin-ui';
import { Bouton, Carte, Champ, Chargement, Ecran, SousTitre, Texte, espace } from '@/components/ui';
import { appelApi, joindre, REGIONS, urlImage, type CandidateAdmin, type FichierLocal } from '@/lib/api';
import { ZONES } from '@/lib/contenu';

const VIDE = { prenom: '', nom: '', village: '', region: '', age: '', villeRepresentee: 'Guiglo', bio: '', videoUrl: '', photoUrl: '' };

/** Ajouter ou modifier une candidate (même formulaire que /admin/candidates/nouveau du site). */
export default function FormulaireCandidate() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { jeton, envoi, executer, confirmer } = useActionAdmin();
  const [f, setF] = useState(VIDE);
  const [photo, setPhoto] = useState<FichierLocal | null>(null);
  const [chargement, setChargement] = useState(Boolean(id));
  const [envoiPhoto, setEnvoiPhoto] = useState(false);
  const maj = (k: keyof typeof VIDE) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    if (!id) return;
    appelApi<CandidateAdmin>(`admin/candidates/${id}`, { jeton })
      .then((c) => setF({ prenom: c.prenom, nom: c.nom, village: c.village, region: c.region, age: String(c.age), villeRepresentee: c.villeRepresentee, bio: c.bio ?? '', videoUrl: c.videoUrl ?? '', photoUrl: c.photoUrl }))
      .catch(() => {})
      .finally(() => setChargement(false));
  }, [id, jeton]);

  async function enregistrer() {
    let photoUrl = f.photoUrl;
    if (photo) {
      // Photo envoyée comme sur le site (/api/upload : recadrage automatique sur le visage)
      setEnvoiPhoto(true);
      try {
        const formulaire = new FormData();
        joindre(formulaire, 'file', photo);
        photoUrl = (await appelApi<{ url: string }>('/api/upload', { jeton, formulaire })).url;
        setF((x) => ({ ...x, photoUrl }));
        setPhoto(null);
      } catch (e) {
        return Alert.alert('Photo', e instanceof Error ? e.message : 'Envoi de la photo impossible.');
      } finally {
        setEnvoiPhoto(false);
      }
    }
    if (!photoUrl) return Alert.alert('Photo', 'La photo est obligatoire.');
    const corps = { ...f, photoUrl, age: Number(f.age) };
    await executer(id ? `admin/candidates/${id}/modifier` : 'admin/candidates', { corps }, { retour: true });
  }

  function supprimer() {
    confirmer(`Supprimer ${f.prenom} ${f.nom} ?`, 'Cette action est irréversible. Une candidate qui a déjà reçu des votes ne peut pas être supprimée : masquez-la plutôt.', 'Supprimer', () =>
      void executer(`admin/candidates/${id}/supprimer`, { corps: {} }, { retour: true })
    );
  }

  if (chargement) return <Chargement />;
  return (
    <Ecran>
      <Stack.Screen options={{ title: id ? 'Modifier la candidate' : 'Nouvelle candidate' }} />
      <Carte style={{ gap: espace.m }}>
        <SousTitre>Photo</SousTitre>
        <ChoixMedia libelle="Photo *" apercu={photo?.uri ?? urlImage(f.photoUrl)} onChoisi={setPhoto} aide="JPG, PNG, WEBP · 5 Mo max · recadrée automatiquement" />
      </Carte>
      <Carte style={{ gap: espace.m }}>
        <SousTitre>Identité</SousTitre>
        <Champ libelle="Prénom" obligatoire value={f.prenom} onChangeText={maj('prenom')} placeholder="Aïssatou" />
        <Champ libelle="Nom" obligatoire value={f.nom} onChangeText={maj('nom')} placeholder="Koné" />
        <Champ libelle="Village" obligatoire value={f.village} onChangeText={maj('village')} placeholder="Bassam" />
        <Selecteur libelle="Région" obligatoire options={REGIONS.map((r) => ({ valeur: r, libelle: r }))} valeur={f.region} onChange={maj('region')} />
        <Champ libelle="Âge" obligatoire value={f.age} onChangeText={maj('age')} keyboardType="number-pad" maxLength={2} aide="Entre 16 et 35 ans" />
        <Selecteur libelle="Ville à représenter" obligatoire options={ZONES.map((z) => ({ valeur: z, libelle: z }))} valeur={f.villeRepresentee} onChange={maj('villeRepresentee')} />
      </Carte>
      <Carte style={{ gap: espace.m }}>
        <SousTitre>Présentation</SousTitre>
        <Champ libelle="Biographie" value={f.bio} onChangeText={maj('bio')} multiline placeholder="Décrivez la candidate en quelques phrases…" />
        <Champ libelle="Lien vidéo (YouTube / TikTok)" value={f.videoUrl} onChangeText={maj('videoUrl')} placeholder="https://youtube.com/watch?v=..." autoCapitalize="none" keyboardType="url" />
      </Carte>
      <Bouton titre={id ? 'Enregistrer les modifications' : 'Créer la candidate'} variante="plein" onPress={enregistrer} chargement={envoi || envoiPhoto} />
      {id ? <Bouton titre="Supprimer la candidate" variante="danger" onPress={supprimer} /> : null}
      {envoiPhoto ? <Texte faible centre>Envoi de la photo…</Texte> : null}
    </Ecran>
  );
}

