import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { ChoixMedia, Selecteur, useActionAdmin } from '@/components/admin-ui';
import { Badge, Bouton, C, Carte, Chargement, Champ, Ecran, F, Ligne, Message, SousTitre, Texte, espace } from '@/components/ui';
import { formatDate, joindre, PLACEMENTS, urlImage, type FichierLocal, type MediaAdmin } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

const libelle = (p: string) => PLACEMENTS.find((x) => x.valeur === p)?.libelle ?? p;

/** « Médias du site » : changer les images / vidéos du site (et de l'application). */
export default function AdminMedias() {
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<MediaAdmin[]>('admin/media', { protege: true });
  const { envoi, executer, confirmer } = useActionAdmin();
  const [placement, setPlacement] = useState('');
  const [titre, setTitre] = useState('');
  const [description, setDescription] = useState('');
  const [fichier, setFichier] = useState<FichierLocal | null>(null);

  async function envoyer() {
    if (!placement) return Alert.alert('Emplacement', 'Sélectionnez un emplacement.');
    if (!fichier) return Alert.alert('Fichier', 'Choisissez une image ou une vidéo.');
    const formulaire = new FormData();
    joindre(formulaire, 'file', fichier);
    formulaire.append('placement', placement);
    formulaire.append('titre', titre);
    formulaire.append('description', description);
    const r = await executer('admin/media', { formulaire });
    if (r) {
      setFichier(null);
      setTitre('');
      setDescription('');
      recharger();
    }
  }

  if (chargement && !donnees) return <Chargement />;
  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <Carte style={{ gap: espace.m }}>
        <SousTitre>Ajouter un média</SousTitre>
        <Selecteur libelle="Emplacement" obligatoire options={PLACEMENTS} valeur={placement} onChange={setPlacement} vide="Sélectionnez un emplacement" />
        <ChoixMedia libelle="Fichier *" video apercu={fichier && fichier.type.startsWith('image/') ? fichier.uri : null} onChoisi={setFichier} maxMo={50} aide={fichier ? `Choisi : ${fichier.nom}` : 'Image ou vidéo'} />
        <Champ libelle="Titre (optionnel)" value={titre} onChangeText={setTitre} />
        <Champ libelle="Description (optionnel)" value={description} onChangeText={setDescription} />
        <Texte faible style={{ fontSize: 12 }}>Le nouveau média remplace l’ancien du même emplacement, sur le site et dans l’application.</Texte>
        <Bouton titre="Publier" variante="plein" onPress={envoyer} chargement={envoi} />
      </Carte>

      {erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}
      <SousTitre>Médias publiés</SousTitre>
      {donnees?.length === 0 ? <Message texte="Aucun média." /> : null}
      {donnees?.map((m) => (
        <Carte key={m.id} style={{ gap: espace.s }}>
          <View style={{ height: 160, borderRadius: 10, overflow: 'hidden', backgroundColor: C.carte2, alignItems: 'center', justifyContent: 'center' }}>
            {m.type === 'VIDEO' ? <Ionicons name="videocam-outline" size={44} color={C.orClair} /> : <Image source={urlImage(m.url)} style={{ width: '100%', height: '100%' }} contentFit="cover" />}
          </View>
          <Ligne>
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 11, letterSpacing: 1 }}>{libelle(m.placement)}</Text>
              {m.titre ? <Texte style={{ fontWeight: '700' }}>{m.titre}</Texte> : null}
              <Texte faible style={{ fontSize: 12 }}>{formatDate(m.createdAt)}</Texte>
            </View>
            <Badge statut={m.isActive ? 'actif' : 'inactif'} />
          </Ligne>
          <Bouton
            titre="Supprimer"
            variante="danger"
            style={{ minHeight: 40 }}
            onPress={() => confirmer('Supprimer ce média ?', libelle(m.placement), 'Supprimer', () => void executer(`admin/media/${m.id}/supprimer`, { corps: {} }, { succes: () => recharger() }))}
          />
        </Carte>
      ))}
    </Ecran>
  );
}
