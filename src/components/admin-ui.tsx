import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, Modal, Pressable, Text, View } from 'react-native';

import { C, F, espace } from '@/components/ui';
import { appelApi, type FichierLocal, type Resultat } from '@/lib/api';
import { useSession } from '@/lib/session';

/** Liste déroulante (régions, phases, emplacements…) : ouvre une liste plein écran. */
export function Selecteur({
  libelle,
  obligatoire,
  options,
  valeur,
  onChange,
  vide = 'Choisir…',
}: {
  libelle: string;
  obligatoire?: boolean;
  options: readonly { valeur: string; libelle: string }[];
  valeur: string;
  onChange: (v: string) => void;
  vide?: string;
}) {
  const [ouvert, setOuvert] = useState(false);
  const choisi = options.find((o) => o.valeur === valeur);
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.6 }}>
        {libelle}
        {obligatoire ? <Text style={{ color: C.or }}> *</Text> : null}
      </Text>
      <Pressable
        onPress={() => setOuvert(true)}
        accessibilityRole="button"
        style={{ minHeight: 52, borderRadius: 10, borderWidth: 1, borderColor: C.bordLeger, backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: espace.l, flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1, color: choisi ? C.texte : C.texte3, fontFamily: F.texte, fontSize: 16 }}>{choisi?.libelle ?? vide}</Text>
        <Ionicons name="chevron-down" size={18} color={C.or} />
      </Pressable>
      <Modal visible={ouvert} animationType="slide" onRequestClose={() => setOuvert(false)}>
        <View style={{ flex: 1, backgroundColor: C.fond, paddingTop: 50 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: espace.l, paddingBottom: espace.m }}>
            <Text style={{ flex: 1, color: C.texte, fontFamily: F.titre, fontSize: 24 }}>{libelle}</Text>
            <Pressable onPress={() => setOuvert(false)} hitSlop={12} accessibilityLabel="Fermer">
              <Ionicons name="close" size={28} color={C.or} />
            </Pressable>
          </View>
          <FlatList
            data={options}
            keyExtractor={(o) => o.valeur}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onChange(item.valeur);
                  setOuvert(false);
                }}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', paddingHorizontal: espace.l, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: C.bordLeger, backgroundColor: pressed ? 'rgba(191,149,63,0.1)' : 'transparent' })}>
                <Text style={{ flex: 1, color: item.valeur === valeur ? C.or : C.texte, fontFamily: F.texteMoyen, fontSize: 16 }}>{item.libelle}</Text>
                {item.valeur === valeur ? <Ionicons name="checkmark" size={20} color={C.or} /> : null}
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </View>
  );
}

/** Choix d'une photo (ou d'une vidéo) dans la galerie du téléphone, avec aperçu. */
export function ChoixMedia({
  libelle,
  apercu,
  video,
  onChoisi,
  aide,
  maxMo = 5,
}: {
  libelle: string;
  apercu?: string | null;
  video?: boolean;
  onChoisi: (f: FichierLocal) => void;
  aide?: string;
  maxMo?: number;
}) {
  async function choisir() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: video ? ['images', 'videos'] : ['images'], quality: 0.85 });
    if (r.canceled) return;
    const a = r.assets[0];
    if ((a.fileSize ?? 0) > maxMo * 1024 * 1024) return Alert.alert('Fichier trop lourd', `${maxMo} Mo maximum.`);
    const estVideo = a.type === 'video';
    onChoisi({ uri: a.uri, nom: a.fileName ?? (estVideo ? 'video.mp4' : 'image.jpg'), type: a.mimeType ?? (estVideo ? 'video/mp4' : 'image/jpeg') });
  }
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.6 }}>{libelle}</Text>
      <Pressable
        onPress={choisir}
        accessibilityRole="button"
        style={({ pressed }) => ({ borderWidth: 1, borderStyle: 'dashed', borderColor: C.bord, borderRadius: 12, overflow: 'hidden', minHeight: 140, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? 'rgba(191,149,63,0.1)' : 'rgba(255,255,255,0.04)' })}>
        {apercu ? (
          <Image source={{ uri: apercu }} style={{ width: '100%', height: 220 }} contentFit="contain" />
        ) : (
          <View style={{ alignItems: 'center', gap: 6, padding: espace.l }}>
            <Ionicons name="cloud-upload-outline" size={30} color={C.or} />
            <Text style={{ color: C.texte, fontFamily: F.texteMoyen }}>{video ? 'Choisir une image ou une vidéo' : 'Choisir une photo'}</Text>
          </View>
        )}
      </Pressable>
      {aide ? <Text style={{ color: C.texte3, fontFamily: F.texte, fontSize: 12 }}>{aide}</Text> : null}
    </View>
  );
}

/** Appels de l'administration avec la session, messages et confirmation. */
export function useActionAdmin() {
  const { session } = useSession();
  const [envoi, setEnvoi] = useState(false);

  async function executer<T extends Resultat | { success: boolean; error?: string; message?: string }>(
    chemin: string,
    options: { corps?: unknown; formulaire?: FormData; envoiDirect?: (jeton: string | null | undefined) => Promise<unknown> },
    { succes, retour }: { succes?: (r: T) => void; retour?: boolean } = {}
  ) {
    setEnvoi(true);
    try {
      // envoiDirect : étape préalable (ex. dépôt d'un fichier dans le stockage) qui donne le corps de l'appel
      const { envoiDirect, ...reste } = options;
      const corps = envoiDirect ? await envoiDirect(session?.jeton) : reste.corps;
      const r = await appelApi<T>(chemin, { jeton: session?.jeton, ...reste, corps });
      if (!r.success) throw new Error(('error' in r && r.error) || ('message' in r && r.message) || 'Action impossible.');
      if (succes) succes(r);
      else Alert.alert('C’est fait', ('message' in r && r.message) || 'Enregistré.');
      if (retour) router.back();
      return r;
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Erreur inconnue');
      return null;
    } finally {
      setEnvoi(false);
    }
  }

  function confirmer(titre: string, texte: string, bouton: string, action: () => void) {
    Alert.alert(titre, texte, [
      { text: 'Annuler', style: 'cancel' },
      { text: bouton, style: 'destructive', onPress: action },
    ]);
  }

  return { jeton: session?.jeton, envoi, executer, confirmer };
}
