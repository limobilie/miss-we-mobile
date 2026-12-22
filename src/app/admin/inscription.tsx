import { File, Paths } from 'expo-file-system';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useVideoPlayer, VideoView } from 'expo-video';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { useActionAdmin } from '@/components/admin-ui';
import { Bouton, C, Carte, Chargement, Ecran, F, Message, SousTitre, Texte, espace } from '@/components/ui';
import { API_URL, formatDate, type FicheInscription, type FichierDossier } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';
import { messageConfirmation, numeroWhatsapp, ouvrirWhatsapp } from '@/lib/whatsapp';

const TYPES: Record<string, { mime: string; uti: string }> = {
  pdf: { mime: 'application/pdf', uti: 'com.adobe.pdf' },
  jpg: { mime: 'image/jpeg', uti: 'public.jpeg' },
  jpeg: { mime: 'image/jpeg', uti: 'public.jpeg' },
  png: { mime: 'image/png', uti: 'public.png' },
  mp4: { mime: 'video/mp4', uti: 'public.mpeg-4' },
  mov: { mime: 'video/quicktime', uti: 'com.apple.quicktime-movie' },
};

function valeur(reponses: Record<string, string>, cle: string, unite?: string) {
  const v = String(reponses[cle] ?? '').trim();
  if (!v) return '—';
  if (v === 'true') return 'Oui';
  if (v === 'false') return 'Non';
  return unite ? `${v} ${unite}` : v;
}

/**
 * Télécharge un fichier dans le téléphone puis ouvre le menu de partage :
 * « Enregistrer dans Fichiers », Drive, WhatsApp, e-mail…
 */
async function telechargerEtPartager(url: string, nomFichier: string, enTetes?: Record<string, string>) {
  const fichier = new File(Paths.cache, nomFichier);
  if (fichier.exists) fichier.delete();
  const recu = await File.downloadFileAsync(url, fichier, { headers: enTetes, idempotent: true });
  const type = TYPES[nomFichier.split('.').pop()?.toLowerCase() ?? ''];
  await Sharing.shareAsync(recu.uri, { mimeType: type?.mime, UTI: type?.uti, dialogTitle: nomFichier });
}

function Video({ url }: { url: string }) {
  const lecteur = useVideoPlayer(url);
  return <VideoView player={lecteur} style={{ width: '100%', aspectRatio: 9 / 16, maxHeight: 460, borderRadius: 10, backgroundColor: '#000' }} contentFit="contain" nativeControls />;
}

/** Fiche d'un dossier de candidature : réponses, photos, vidéo, pièce d'identité et dossier PDF. */
export default function FicheDossier() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { jeton, envoi, executer, confirmer } = useActionAdmin();
  const { donnees: d, erreur, chargement, actualisation, recharger } = useDonnees<FicheInscription>(`admin/inscriptions/${id}`, { protege: true });
  const [enCours, setEnCours] = useState<string | null>(null);

  async function partager(cle: string, action: () => Promise<void>) {
    setEnCours(cle);
    try {
      await action();
    } catch (e) {
      Alert.alert('Téléchargement impossible', e instanceof Error ? e.message : 'Vérifiez la connexion et réessayez. Les liens des fichiers durent une heure : tirez l’écran vers le bas pour les renouveler.');
    } finally {
      setEnCours(null);
    }
  }

  /** WhatsApp s'ouvre avec le message de confirmation déjà écrit : l'admin n'a qu'à envoyer. */
  async function whatsapp() {
    if (!d) return;
    const telephone = String(d.reponses.telephone ?? '');
    try {
      const ok = await ouvrirWhatsapp(telephone, messageConfirmation(d.prenoms, d.nom, d.villeRepresentee));
      if (!ok) Alert.alert('Numéro inutilisable', `Le numéro saisi par la candidate (« ${telephone || 'vide'} ») ne peut pas être ouvert dans WhatsApp.`);
    } catch {
      Alert.alert('WhatsApp introuvable', 'Installez WhatsApp (ou WhatsApp Business) sur ce téléphone pour envoyer le message.');
    }
  }

  const pdf = () =>
    partager('pdf', () => telechargerEtPartager(`${API_URL}/api/admin/inscriptions/${id}/pdf`, `dossier-${(d?.prenoms ?? '')}-${d?.nom ?? ''}.pdf`.replace(/[^\w.-]+/g, '-'), { Authorization: `Bearer ${jeton}` }));
  const fichier = (f: FichierDossier) => partager(f.nomFichier, () => telechargerEtPartager(f.telecharger, f.nomFichier));

  function supprimer() {
    if (!d) return;
    confirmer(`Supprimer le dossier de ${d.prenoms} ${d.nom} ?`, 'Les réponses, les photos, la vidéo et la pièce d’identité seront effacées définitivement.', 'Supprimer', () =>
      void executer(`admin/inscriptions/${id}/supprimer`, { corps: {} }, { retour: true })
    );
  }

  if (chargement && !d) return <Chargement />;
  if (!d) return <Ecran>{erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}</Ecran>;

  const photos = d.fichiers.filter((f) => f.type === 'photo');
  const video = d.fichiers.find((f) => f.type === 'video');
  const cni = d.fichiers.find((f) => f.type === 'cni');

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <Stack.Screen options={{ title: `${d.prenoms} ${d.nom}` }} />
      <View style={{ gap: 4 }}>
        <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 30 }}>
          {d.prenoms} {d.nom}
        </Text>
        <Texte faible>
          Miss {d.villeRepresentee} · reçu le {formatDate(d.createdAt, true)}
        </Texte>
      </View>

      {numeroWhatsapp(String(d.reponses.telephone ?? '')) ? (
        <>
          <Bouton titre="Envoyer la confirmation sur WhatsApp" variante="principal" onPress={() => void whatsapp()} />
          <Texte faible style={{ fontSize: 12 }}>
            WhatsApp s’ouvre avec le message déjà écrit, au nom de la candidate : appuyez sur « Envoyer ».
          </Texte>
        </>
      ) : null}

      <Bouton titre={enCours === 'pdf' ? 'Préparation du PDF…' : 'Télécharger le dossier PDF'} variante="plein" onPress={pdf} chargement={enCours === 'pdf'} desactive={Boolean(enCours)} />
      <Texte faible style={{ fontSize: 12 }}>
        Le PDF contient les réponses, les photos et la pièce d’identité. La vidéo se télécharge à part, plus bas.
      </Texte>

      {d.sections.map((s) => (
        <Carte key={s.titre} style={{ gap: espace.s }}>
          <SousTitre>{s.titre}</SousTitre>
          {s.champs.map(([cle, libelle, unite]) => (
            <View key={cle} style={{ gap: 2 }}>
              <Text style={{ color: C.texte3, fontFamily: F.texteMoyen, fontSize: 12 }}>{libelle}</Text>
              <Text selectable style={{ color: C.texte, fontFamily: F.texte, fontSize: 15, lineHeight: 22 }}>
                {valeur(d.reponses, cle, unite)}
              </Text>
            </View>
          ))}
        </Carte>
      ))}

      <SousTitre>Photos ({photos.length})</SousTitre>
      {photos.map((f) => (
        <Carte key={f.nomFichier} style={{ gap: espace.s }}>
          <Image source={{ uri: f.url }} style={{ width: '100%', aspectRatio: 3 / 4, borderRadius: 10, backgroundColor: C.carte2 }} contentFit="cover" transition={200} />
          <Bouton titre={`Enregistrer ${f.libelle.toLowerCase()}`} variante="secondaire" onPress={() => fichier(f)} chargement={enCours === f.nomFichier} desactive={Boolean(enCours)} />
        </Carte>
      ))}

      <SousTitre>Vidéo de présentation</SousTitre>
      {video ? (
        <Carte style={{ gap: espace.s }}>
          <Video url={video.url} />
          <Bouton titre="Enregistrer la vidéo" variante="secondaire" onPress={() => fichier(video)} chargement={enCours === video.nomFichier} desactive={Boolean(enCours)} />
        </Carte>
      ) : (
        <Message texte="Vidéo introuvable dans le stockage." erreur />
      )}

      <SousTitre>Pièce d’identité</SousTitre>
      {cni ? (
        <Carte style={{ gap: espace.s }}>
          {cni.estPdf ? (
            <Bouton titre="Ouvrir le PDF" variante="secondaire" onPress={() => WebBrowser.openBrowserAsync(cni.url)} />
          ) : (
            <Image source={{ uri: cni.url }} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 10, backgroundColor: C.carte2 }} contentFit="contain" />
          )}
          <Bouton titre="Enregistrer la pièce d’identité" variante="secondaire" onPress={() => fichier(cni)} chargement={enCours === cni.nomFichier} desactive={Boolean(enCours)} />
        </Carte>
      ) : (
        <Message texte="Pièce d’identité introuvable dans le stockage." erreur />
      )}

      <Bouton titre="Supprimer ce dossier" variante="danger" onPress={supprimer} chargement={envoi} />
    </Ecran>
  );
}
