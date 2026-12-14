import Ionicons from '@expo/vector-icons/Ionicons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Bandeau } from '@/components/miss-we';
import { Bouton, C, Carte, Champ, Choix, F, Motif, SeparateurOr, SousTitre, Texte, TitreOr, espace } from '@/components/ui';
import { appelApi, imageDe, type Medias } from '@/lib/api';
import { ZONES } from '@/lib/contenu';
import { useDonnees } from '@/lib/use-donnees';

/**
 * Formulaire d'inscription : mêmes champs, mêmes règles et même envoi que le site
 * (web/app/inscription). Les fichiers partent directement dans le dossier PRIVÉ
 * des candidatures grâce à des liens d'envoi sécurisés fournis par le site.
 */

const MO = 1024 * 1024;
type Fichier = { uri: string; nom: string; type: string; taille?: number };

const INITIAL = {
  nom: '', prenoms: '', dateNaissance: '', nationalite: 'Ivoirienne', villeRepresentee: 'Guiglo',
  villeResidence: '', villageOrigine: '', telephone: '', email: '',
  taille: '', poids: '', teint: '', cheveuxNaturels: 'Oui',
  situationMatrimoniale: 'Célibataire', nbrEnfants: '0', niveauEtudes: '', profession: '',
  motivation: '', parleLangueWe: 'Oui', laquelleLangue: '', cultureWe: '', projet: '',
};
type Formulaire = typeof INITIAL;
type Erreurs = Partial<Record<keyof Formulaire | 'cni' | 'photos' | 'video' | 'engagement', string>>;

/** « JJ/MM/AAAA » → date ISO « AAAA-MM-JJ » (format envoyé par le site), ou null. */
function dateIso(jjmmaaaa: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(jjmmaaaa.trim());
  if (!m) return null;
  const [, j, mo, a] = m;
  const d = new Date(Number(a), Number(mo) - 1, Number(j));
  if (d.getDate() !== Number(j) || d.getMonth() !== Number(mo) - 1) return null;
  return `${a}-${mo}-${j}`;
}

function calculerAge(iso: string | null): number | null {
  if (!iso) return null;
  const n = new Date(iso);
  const auj = new Date();
  let age = auj.getFullYear() - n.getFullYear();
  const m = auj.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && auj.getDate() < n.getDate())) age--;
  return age;
}

/** Saisie guidée de la date : ajoute les « / » automatiquement. */
function masqueDate(v: string) {
  const c = v.replace(/\D/g, '').slice(0, 8);
  return [c.slice(0, 2), c.slice(2, 4), c.slice(4)].filter(Boolean).join('/');
}

const texte = (v: string, libelle: string, min = 2) => (!v.trim() ? `${libelle} est requis(e).` : v.trim().length < min ? `${libelle} doit contenir au moins ${min} caractères.` : undefined);
const alpha = (v: string, libelle: string) => texte(v, libelle) ?? (/[0-9]/.test(v) ? `${libelle} ne doit pas contenir de chiffres.` : undefined);
const long = (v: string, libelle: string) => (!v.trim() ? `${libelle} est requis(e).` : v.trim().length < 30 ? 'Merci de développer davantage (minimum 30 caractères).' : undefined);

function valider(f: Formulaire): Erreurs {
  const e: Erreurs = {};
  e.nom = alpha(f.nom, 'Le nom');
  e.prenoms = alpha(f.prenoms, 'Les prénoms');
  const iso = dateIso(f.dateNaissance);
  const age = calculerAge(iso);
  e.dateNaissance = !f.dateNaissance ? 'La date de naissance est requise.' : age === null ? 'Date invalide (JJ/MM/AAAA).' : age < 18 ? 'Vous devez avoir au moins 18 ans.' : age > 28 ? 'Vous devez avoir 28 ans maximum.' : undefined;
  const tel = f.telephone.replace(/[\s\-().]/g, '');
  e.telephone = !f.telephone.trim() ? 'Le numéro de téléphone est requis.' : !/^\+?\d{8,15}$/.test(tel) ? 'Format invalide. Exemple : +225 07 00 00 00 00' : undefined;
  e.email = !f.email.trim() ? 'L’adresse email est requise.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()) ? 'Adresse email invalide. Exemple : vous@email.com' : undefined;
  const t = Number(f.taille);
  e.taille = !f.taille ? 'La taille est requise.' : isNaN(t) || t < 167 || t > 210 ? 'La taille minimale est 167 cm.' : undefined;
  const p = Number(f.poids);
  e.poids = f.poids && (isNaN(p) || p < 40 || p > 150) ? 'Poids invalide (entre 40 et 150 kg).' : undefined;
  e.teint = alpha(f.teint, 'Le teint');
  e.villeResidence = alpha(f.villeResidence, 'La ville de résidence');
  e.villageOrigine = alpha(f.villageOrigine, 'Le village d’origine');
  e.nationalite = alpha(f.nationalite, 'La nationalité');
  e.niveauEtudes = texte(f.niveauEtudes, 'Le niveau d’études');
  e.profession = texte(f.profession, 'La profession');
  e.motivation = long(f.motivation, 'La motivation');
  e.cultureWe = long(f.cultureWe, 'La réponse sur la culture Wê');
  e.projet = long(f.projet, 'Le projet');
  return e;
}

function Etape({ numero, titre, children }: { numero: string; titre: string; children: ReactNode }) {
  return (
    <Carte style={{ gap: espace.l, padding: espace.l }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: espace.m, paddingBottom: espace.m, borderBottomWidth: 1, borderBottomColor: C.bordLeger }}>
        <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.or, backgroundColor: 'rgba(191,149,63,0.12)', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 17 }}>{numero}</Text>
        </View>
        <Text style={{ flex: 1, color: C.texte, fontFamily: F.titre, fontSize: 22 }}>{titre}</Text>
      </View>
      {children}
    </Carte>
  );
}

function Envoi({ libelle, aide, choisi, erreur, onPress }: { libelle: string; aide: string; choisi?: string; erreur?: string; onPress: () => void }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: C.or, fontFamily: F.sousTitreGras, fontSize: 12, letterSpacing: 1.6, textTransform: 'uppercase' }}>
        {libelle} <Text style={{ color: C.or }}>*</Text>
      </Text>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        style={({ pressed }) => ({ borderWidth: 1, borderStyle: 'dashed', borderColor: erreur ? C.rouge : choisi ? C.vert : C.bord, borderRadius: 12, padding: espace.l, alignItems: 'center', gap: 6, backgroundColor: pressed ? 'rgba(191,149,63,0.1)' : 'rgba(255,255,255,0.04)' })}>
        <Ionicons name={choisi ? 'checkmark-circle-outline' : 'cloud-upload-outline'} size={28} color={choisi ? C.vert : C.or} />
        <Text style={{ color: choisi ? C.vert : C.texte, fontFamily: F.texteMoyen, fontSize: 14, textAlign: 'center' }} numberOfLines={2}>
          {choisi ?? 'Choisir un fichier'}
        </Text>
        <Text style={{ color: C.texte3, fontFamily: F.texte, fontSize: 12, textAlign: 'center' }}>{aide}</Text>
      </Pressable>
      {erreur ? <Text style={{ color: C.rouge, fontFamily: F.texte, fontSize: 12 }}>{erreur}</Text> : null}
    </View>
  );
}

export default function Inscription() {
  const { donnees: medias } = useDonnees<Medias>('media');
  const [f, setF] = useState<Formulaire>(INITIAL);
  const [cni, setCni] = useState<Fichier | null>(null);
  const [photos, setPhotos] = useState<Fichier[]>([]);
  const [video, setVideo] = useState<Fichier | null>(null);
  const [engagement, setEngagement] = useState(false);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [tente, setTente] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [etapeEnvoi, setEtapeEnvoi] = useState('');
  const [echec, setEchec] = useState('');
  const [envoye, setEnvoye] = useState(false);

  const age = calculerAge(dateIso(f.dateNaissance));
  const maj = (k: keyof Formulaire) => (v: string) => {
    setF((x) => {
      const suivant = { ...x, [k]: k === 'dateNaissance' ? masqueDate(v) : v };
      if (tente) setErreurs((e) => ({ ...e, [k]: valider(suivant)[k] }));
      return suivant;
    });
  };
  const champ = (k: keyof Formulaire) => ({ value: f[k], onChangeText: maj(k), erreur: tente ? erreurs[k] : undefined });

  async function choisirCni() {
    const r = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/jpeg', 'image/png'], copyToCacheDirectory: true });
    if (r.canceled) return;
    const a = r.assets[0];
    const type = a.mimeType ?? (a.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(type)) return setErreurs((e) => ({ ...e, cni: 'Format non accepté. Formats : PDF, JPG, PNG' }));
    if ((a.size ?? 0) > 5 * MO) return setErreurs((e) => ({ ...e, cni: 'Le fichier dépasse la limite de 5 Mo.' }));
    setCni({ uri: a.uri, nom: a.name, type, taille: a.size });
    setErreurs((e) => ({ ...e, cni: undefined }));
  }

  async function choisirPhotos() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: 2, quality: 0.85 });
    if (r.canceled) return;
    if (r.assets.length !== 2) return setErreurs((e) => ({ ...e, photos: 'Deux photos sont requises (portrait + plein pied).' }));
    if (r.assets.some((a) => (a.fileSize ?? 0) > 5 * MO)) return setErreurs((e) => ({ ...e, photos: 'Une photo dépasse la limite de 5 Mo.' }));
    setPhotos(r.assets.map((a, i) => ({ uri: a.uri, nom: a.fileName ?? `photo-${i + 1}.jpg`, type: a.mimeType ?? 'image/jpeg', taille: a.fileSize })));
    setErreurs((e) => ({ ...e, photos: undefined }));
  }

  async function choisirVideo() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], quality: 1 });
    if (r.canceled) return;
    const a = r.assets[0];
    if ((a.fileSize ?? 0) > 50 * MO) return setErreurs((e) => ({ ...e, video: 'Le fichier dépasse la limite de 50 Mo.' }));
    setVideo({ uri: a.uri, nom: a.fileName ?? 'presentation.mp4', type: a.mimeType ?? 'video/mp4', taille: a.fileSize });
    setErreurs((e) => ({ ...e, video: undefined }));
  }

  async function soumettre() {
    setTente(true);
    setEchec('');
    const e = valider(f);
    if (!cni) e.cni = 'La pièce d’identité est requise.';
    if (photos.length !== 2) e.photos = 'Deux photos sont requises.';
    if (!video) e.video = 'La vidéo de présentation est requise.';
    if (!engagement) e.engagement = 'Vous devez accepter le règlement pour soumettre votre candidature.';
    setErreurs(e);
    if (Object.values(e).some(Boolean)) {
      setEchec('Certains champs sont incomplets ou incorrects : vérifiez les messages en rouge.');
      return;
    }

    setEnvoi(true);
    try {
      // 1. Liens d'envoi sécurisés (même action que le site)
      setEtapeEnvoi('Préparation de l’envoi…');
      const fichiers = [
        { f: cni!, dossier: 'cni' },
        { f: video!, dossier: 'videos' },
        ...photos.map((p) => ({ f: p, dossier: 'photos' })),
      ];
      const liens = await appelApi<{ success: boolean; message?: string; data?: { signedUrl: string; path: string }[] }>('inscription/televersement', {
        corps: { fichiers: fichiers.map((x, i) => ({ name: `${i}_${x.f.nom}`, folder: x.dossier, contentType: x.f.type })) },
      });
      if (!liens.success || !liens.data) throw new Error(liens.message || 'Impossible de préparer l’envoi des fichiers.');

      // 2. Envoi direct de chaque fichier dans le dossier privé
      const chemins: { cni?: string; video?: string; photos: string[] } = { photos: [] };
      for (let i = 0; i < liens.data.length; i++) {
        const { f: fichier, dossier } = fichiers[i];
        setEtapeEnvoi(`Envoi des fichiers (${i + 1}/${fichiers.length})…`);
        const contenu = await (await fetch(fichier.uri)).blob();
        const rep = await fetch(liens.data[i].signedUrl, { method: 'PUT', body: contenu, headers: { 'Content-Type': fichier.type } });
        if (!rep.ok) throw new Error(`Échec de l’envoi de ${fichier.nom}.`);
        if (dossier === 'cni') chemins.cni = liens.data[i].path;
        else if (dossier === 'videos') chemins.video = liens.data[i].path;
        else chemins.photos.push(liens.data[i].path);
      }

      // 3. Envoi du dossier au comité
      setEtapeEnvoi('Envoi du dossier…');
      const r = await appelApi<{ success: boolean; message?: string }>('inscription', {
        corps: {
          ...f,
          dateNaissance: dateIso(f.dateNaissance),
          age: String(age ?? ''),
          engagement: 'true',
          cniPath: chemins.cni,
          videoPath: chemins.video,
          photoPaths: chemins.photos,
        },
      });
      if (!r.success) throw new Error(r.message || 'Une erreur est survenue lors de l’envoi.');
      setEnvoye(true);
    } catch (err) {
      setEchec(`Erreur lors de l’envoi : ${err instanceof Error ? err.message : 'erreur inattendue.'}`);
    } finally {
      setEnvoi(false);
      setEtapeEnvoi('');
    }
  }

  function recommencer() {
    setF(INITIAL);
    setCni(null);
    setPhotos([]);
    setVideo(null);
    setEngagement(false);
    setErreurs({});
    setTente(false);
    setEnvoye(false);
  }

  if (envoye) {
    return (
      <View style={{ flex: 1, backgroundColor: C.fond, alignItems: 'center', justifyContent: 'center', padding: espace.xl, gap: espace.l }}>
        <Motif />
        <View style={{ width: 80, height: 80, borderRadius: 40, borderWidth: 2, borderColor: C.or, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="checkmark" size={44} color={C.orClair} />
        </View>
        <TitreOr>Candidature envoyée !</TitreOr>
        <Texte centre>Nous avons bien reçu votre dossier. Le comité d’organisation de Miss Wê vous contactera bientôt.</Texte>
        <Bouton titre="Nouvelle candidature" onPress={recommencer} style={{ alignSelf: 'stretch' }} />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.fond }} contentContainerStyle={{ paddingBottom: espace.xxl * 2 }} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic">
      <Bandeau image={imageDe(medias?.inscription, require('@/assets/images/bg-inscription.jpg'))} hauteur={340}>
        <SousTitre>Miss Wê 2027</SousTitre>
        <TitreOr style={{ fontSize: 38, lineHeight: 44 }}>Formulaire d’Inscription</TitreOr>
        <Texte centre>Remplissez soigneusement chaque section. Toutes les informations seront traitées de manière confidentielle.</Texte>
      </Bandeau>
      <SeparateurOr style={{ paddingHorizontal: espace.l }} />

      <View style={{ padding: espace.l, gap: espace.l }}>
        <Etape numero="01" titre="Informations personnelles">
          <Champ libelle="Nom" obligatoire placeholder="Ex : GUÉÏ" autoCapitalize="characters" autoComplete="family-name" {...champ('nom')} />
          <Champ libelle="Prénoms" obligatoire placeholder="Ex : Awa Marie" autoComplete="given-name" {...champ('prenoms')} />
          <Champ libelle="Date de naissance" obligatoire placeholder="JJ/MM/AAAA" keyboardType="number-pad" maxLength={10} aide={age !== null ? `Âge : ${age} ans` : 'Âge calculé automatiquement'} {...champ('dateNaissance')} />
          <Champ libelle="Nationalité" obligatoire {...champ('nationalite')} />
          <Choix libelle="Ville à représenter *" options={ZONES.map((z) => ({ valeur: z, libelle: z }))} valeur={f.villeRepresentee} onChange={maj('villeRepresentee')} />
          <Champ libelle="Ville de résidence" obligatoire placeholder="Ex : Abidjan" {...champ('villeResidence')} />
          <Champ libelle="Village d’origine Wê" obligatoire placeholder="Ex : Bangolo" {...champ('villageOrigine')} />
          <Champ libelle="Téléphone" obligatoire placeholder="+225 07 00 00 00 00" keyboardType="phone-pad" autoComplete="tel" {...champ('telephone')} />
          <Champ libelle="Email" obligatoire placeholder="vous@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" {...champ('email')} />
        </Etape>

        <Etape numero="02" titre="Informations physiques">
          <Champ libelle="Taille (cm)" obligatoire placeholder="Ex : 172" keyboardType="number-pad" maxLength={3} {...champ('taille')} />
          <Champ libelle="Poids (kg) — facultatif" placeholder="Ex : 58" keyboardType="number-pad" maxLength={3} {...champ('poids')} />
          <Champ libelle="Teint" obligatoire placeholder="Ex : Ébène, caramel…" {...champ('teint')} />
          <Choix libelle="Cheveux naturels *" options={[{ valeur: 'Oui', libelle: 'Oui' }, { valeur: 'Non', libelle: 'Non' }]} valeur={f.cheveuxNaturels} onChange={maj('cheveuxNaturels')} />
        </Etape>

        <Etape numero="03" titre="Situation personnelle">
          <Choix libelle="Situation matrimoniale *" options={['Célibataire', 'En couple', 'Mariée'].map((v) => ({ valeur: v, libelle: v }))} valeur={f.situationMatrimoniale} onChange={maj('situationMatrimoniale')} />
          <Choix libelle="Nombre d’enfants *" options={['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((v) => ({ valeur: v, libelle: v }))} valeur={f.nbrEnfants} onChange={maj('nbrEnfants')} />
          <Choix
            libelle="Niveau d’études *"
            options={[
              { valeur: 'Aucun', libelle: 'Aucun' },
              { valeur: 'Primaire', libelle: 'Primaire' },
              { valeur: 'Collège', libelle: 'Collège' },
              { valeur: 'BAC+1', libelle: 'Secondaire' },
              { valeur: 'BAC+2', libelle: 'Universitaire' },
            ]}
            valeur={f.niveauEtudes}
            onChange={maj('niveauEtudes')}
          />
          {tente && erreurs.niveauEtudes ? <Text style={{ color: C.rouge, fontFamily: F.texte, fontSize: 12 }}>{erreurs.niveauEtudes}</Text> : null}
          <Champ libelle="Profession / Activité" obligatoire placeholder="Ex : Étudiante, Commerçante…" {...champ('profession')} />
        </Etape>

        <Etape numero="04" titre="Motivation">
          <Champ libelle="Pourquoi souhaitez-vous participer à Miss Wê ?" obligatoire multiline placeholder="Exprimez-vous librement… (minimum 30 caractères)" maxLength={3000} {...champ('motivation')} />
        </Etape>

        <Etape numero="05" titre="Culture Wê">
          <Choix libelle="Parlez-vous une langue Wê ? *" options={[{ valeur: 'Oui', libelle: 'Oui' }, { valeur: 'Non', libelle: 'Non' }]} valeur={f.parleLangueWe} onChange={maj('parleLangueWe')} />
          {f.parleLangueWe === 'Oui' ? <Champ libelle="Laquelle ?" placeholder="Ex : Guéré, Wobé, Nyaboa…" {...champ('laquelleLangue')} /> : null}
          <Champ libelle="Que représente la culture Wê pour vous ?" obligatoire multiline placeholder="Partagez votre vision… (minimum 30 caractères)" maxLength={3000} {...champ('cultureWe')} />
        </Etape>

        <Etape numero="06" titre="Projet">
          <Champ libelle="Quel projet souhaitez-vous défendre pour la femme Wê ?" obligatoire multiline placeholder="Décrivez votre projet… (minimum 30 caractères)" maxLength={3000} {...champ('projet')} />
        </Etape>

        <Etape numero="07" titre="Pièces à fournir">
          <Envoi libelle="Pièce d’identité" aide="CNI, certificat de nationalité ou passeport · PDF, JPG, PNG · 5 Mo max" choisi={cni?.nom} erreur={erreurs.cni} onPress={choisirCni} />
          <Envoi libelle="2 photos (portrait & plein pied)" aide="JPG, PNG, WEBP · 5 Mo max par photo" choisi={photos.length ? `${photos.length} photo(s) sélectionnée(s)` : undefined} erreur={erreurs.photos} onPress={choisirPhotos} />
          <Envoi libelle="Vidéo de présentation" aide="MP4, MOV · 50 Mo max" choisi={video?.nom} erreur={erreurs.video} onPress={choisirVideo} />
        </Etape>

        <Etape numero="08" titre="Engagement">
          <Pressable
            onPress={() => {
              setEngagement((v) => !v);
              setErreurs((e) => ({ ...e, engagement: undefined }));
            }}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: engagement }}
            style={{ flexDirection: 'row', gap: espace.m, alignItems: 'flex-start' }}>
            <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: erreurs.engagement ? C.rouge : C.or, backgroundColor: engagement ? C.or : 'transparent', alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
              {engagement ? <Ionicons name="checkmark" size={17} color="#000" /> : null}
            </View>
            <Texte style={{ flex: 1, fontSize: 14 }}>Je soussignée certifie que les informations fournies sont exactes et j’accepte le règlement du concours Miss Wê 2027.</Texte>
          </Pressable>
          {erreurs.engagement ? <Text style={{ color: C.rouge, fontFamily: F.texte, fontSize: 12 }}>{erreurs.engagement}</Text> : null}
        </Etape>

        {echec ? <Texte style={{ color: C.rouge }}>{echec}</Texte> : null}
        {etapeEnvoi ? <Texte faible centre>{etapeEnvoi}</Texte> : null}
        <Bouton titre="Envoyer ma candidature" variante="plein" onPress={soumettre} chargement={envoi} />
      </View>
    </ScrollView>
  );
}
