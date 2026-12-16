/**
 * Accès aux données Miss Wê.
 *
 * L'application ne se connecte JAMAIS directement à la base de données : elle appelle
 * l'API du site (web/app/api/mobile). C'est le site qui vérifie les droits, applique les
 * limites anti-abus et lit / écrit la base. Ainsi, aucun mot de passe de base n'est
 * caché dans l'application.
 *
 * Adresse du site : variable EXPO_PUBLIC_API_URL (fichier mobile/.env).
 * En développement, mettez l'adresse de votre ordinateur sur le réseau Wi-Fi,
 * par exemple http://192.168.1.20:3000 (pas « localhost » : pour le téléphone,
 * localhost désigne le téléphone lui-même).
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'https://www.misswe.ci').replace(/\/+$/, '');

/** Erreur renvoyée par l'API, avec un message lisible par l'utilisateur. */
export class ErreurApi extends Error {
  constructor(
    message: string,
    public statut: number
  ) {
    super(message);
  }
}

type Options = { jeton?: string | null; corps?: unknown; methode?: 'GET' | 'POST'; formulaire?: FormData };

let surSessionExpiree: (() => void) | null = null;
/** Appelé par la session : déconnecte l'utilisateur dès qu'un jeton est refusé. */
export function quandSessionExpire(rappel: (() => void) | null) {
  surSessionExpiree = rappel;
}

/**
 * Appelle l'API mobile (chemin relatif) ou une autre adresse du site (chemin commençant par « / »,
 * ex. « /api/upload »). « formulaire » : envoi de fichiers (multipart).
 */
export async function appelApi<T>(chemin: string, { jeton, corps, methode, formulaire }: Options = {}): Promise<T> {
  const enTetes: Record<string, string> = { Accept: 'application/json' };
  if (corps !== undefined) enTetes['Content-Type'] = 'application/json';
  if (jeton) enTetes.Authorization = `Bearer ${jeton}`;

  let reponse: Response;
  try {
    const url = chemin.startsWith('/') ? `${API_URL}${chemin}` : `${API_URL}/api/mobile/${chemin}`;
    reponse = await fetch(url, {
      method: methode ?? (corps !== undefined || formulaire ? 'POST' : 'GET'),
      headers: enTetes,
      body: formulaire ?? (corps !== undefined ? JSON.stringify(corps) : undefined),
    });
  } catch {
    throw new ErreurApi('Pas de connexion internet, ou le serveur est injoignable.', 0);
  }

  let donnees: unknown = null;
  try {
    donnees = await reponse.json();
  } catch {
    // réponse vide ou non JSON
  }

  if (!reponse.ok) {
    if (reponse.status === 401 && jeton) surSessionExpiree?.();
    const message =
      donnees && typeof donnees === 'object' && 'error' in donnees ? String((donnees as { error: unknown }).error) : `Erreur ${reponse.status}`;
    throw new ErreurApi(message, reponse.status);
  }
  return donnees as T;
}

/** Résultat des actions (vote, retrait…) : succès avec message, ou erreur lisible. */
export type Resultat = { success: true; message?: string; lien?: string } | { success: false; error: string };

/** Lève une erreur si l'action a échoué, sinon renvoie son message. */
export function verifier(r: Resultat | { success: boolean; error?: string; message?: string }): string {
  if (!r.success) throw new ErreurApi(('error' in r && r.error) || 'Action impossible.', 400);
  return ('message' in r && r.message) || 'C’est fait.';
}

/** Les images du site peuvent être des adresses complètes ou relatives (« /images/… »). */
export function urlImage(url?: string | null): string | undefined {
  if (!url) return undefined;
  return /^https?:\/\//.test(url) ? url : `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function formatF(montant: number): string {
  return `${Math.round(montant).toLocaleString('fr-FR')} F`;
}

export function formatDate(iso: string | Date, avecHeure = false): string {
  const d = new Date(iso);
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(avecHeure ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}

// ── Types renvoyés par l'API ──────────────────────────────────────

export type Config = {
  tarifs: { montant: number; voix: number }[];
  operateurs: Record<string, string>;
  commissionParVote: number;
  retraitMinimum: number;
  delaiLiberationHeures: number;
};

export type Candidate = {
  id: string;
  nom: string;
  prenom: string;
  village: string;
  region: string;
  villeRepresentee: string;
  age: number;
  bio: string | null;
  photoUrl: string;
  videoUrl: string | null;
  voix: number;
};

export type Evenement = {
  id: string;
  titre: string;
  description: string | null;
  lieu: string;
  date: string;
  dateLabel: string | null;
  phase: string | null;
};

export type Sponsor = { id: string; nom: string; logoUrl: string; siteWeb: string | null };

/** Image ou vidéo choisie par l'admin (« Médias du site »). */
export type Media = { id: string; url: string; type: 'IMAGE' | 'VIDEO' | string; placement: string; titre: string | null; description: string | null };

export type Medias = {
  accueil: Media | null;
  mission: Media | null;
  president: Media | null;
  candidatures: Media | null;
  inscription: Media | null;
  /** Les 5 images du carrousel 3D de l'accueil (null = image par défaut). */
  carrousel?: (Media | null)[];
  galerie: Media[];
};

/** Image d'un emplacement : celle de l'admin si c'est une photo, sinon l'image par défaut. */
export function imageDe(media: Media | null | undefined, parDefaut: number | { uri?: string }) {
  return media && media.type !== 'VIDEO' && media.url ? { uri: urlImage(media.url) } : parDefaut;
}

export type Role = 'admin' | 'partenaire';

export type Retrait = {
  id: string;
  montant: number;
  telephone: string;
  operateur: string;
  statut: 'en_attente' | 'paye' | 'refuse' | 'annule';
  reference: string | null;
  motif: string | null;
  createdAt: string;
  traiteLe: string | null;
};

export type LigneGain = {
  id: string;
  type: 'gain' | 'annulation';
  nombreVotes: number;
  montant: number;
  createdAt: string;
  paye: number;
  votant: string; // numéro masqué : « 07 •• •• •• 45 »
  candidate: string;
  /** Date à laquelle ce gain devient retirable (48 h après le vote). */
  disponibleLe: string;
  enValidation: boolean;
};

export type StatsAdmin = {
  votes: {
    total: number;
    confirmed: number;
    pending: number;
    failed: number;
    revenus: number;
    todayVotes: number;
    last7Days: { date: string; count: number }[];
    montants: { montant: number; count: number }[];
  };
  commissions: { recettes: number; totalCommissions: number; payees: number; enAttente: number; restantDu: number };
};

export type VoteAdmin = {
  id: string;
  telephone: string;
  montant: number;
  nombreVotes: number;
  transactionId: string;
  statut: 'pending' | 'success' | 'failed';
  createdAt: string;
  /** Paiement Mobile Money manuel : opérateur et référence du SMS (absents sur les anciens votes) */
  operateur?: string | null;
  referenceOperateur?: string | null;
  candidate: { nom: string; prenom: string; photoUrl: string };
};

export type CandidateAdmin = Omit<Candidate, 'voix'> & { isActive: boolean; _count: { votes: number } };

export type RetraitAdmin = Retrait & {
  partenaire: string;
  email: string;
  traitePar: string | null;
  soldeTotalGagne: number | null;
};

export type PartenaireAdmin = {
  id: string;
  nom: string;
  email: string;
  telephoneRetrait: string;
  operateurRetrait: string;
  actif: boolean;
  active: boolean;
  createdAt: string;
  totalGagne: number;
  dejaRetire: number;
  enAttente: number;
  enValidation: number;
  disponible: number;
};

export type TableauPartenaire = {
  profil: { id: string; nom: string; email: string; telephoneRetrait: string; operateurRetrait: string };
  solde: { totalGagne: number; enValidation: number; dejaRetire: number; enAttente: number; disponible: number };
  votesDuJour: number;
  gainsDuJour: number;
  parJour: { date: string; montant: number }[];
  derniers: LigneGain[];
  retraits: Retrait[];
};

// ── Administration : contenus gérés depuis l'application ─────────

/** Fichier choisi sur le téléphone, prêt à être joint à un formulaire. */
export type FichierLocal = { uri: string; nom: string; type: string };

/** Ajoute un fichier du téléphone à un formulaire d'envoi (format attendu par React Native). */
export function joindre(formulaire: FormData, champ: string, f: FichierLocal) {
  formulaire.append(champ, { uri: f.uri, name: f.nom, type: f.type } as unknown as Blob);
}

export type StatistiquesAdmin = {
  stats: StatsAdmin['votes'];
  classement: (Omit<Candidate, 'voix'> & { _count: { votes: number }; revenus: number })[];
  activite: { montant: number; statut: 'pending' | 'success' | 'failed'; transactionId: string; createdAt: string }[];
};

export type SponsorAdmin = Sponsor & { actif: boolean };

export type MediaAdmin = Media & { isActive: boolean; createdAt: string };

/** Emplacements des médias, comme dans « Médias du site » sur le site. */
export const PLACEMENTS = [
  { valeur: 'GALERIE', libelle: 'Galerie Publique' },
  { valeur: 'ACCUEIL_HERO', libelle: 'Vidéo/Image Accueil' },
  { valeur: 'BG_INSCRIPTION', libelle: 'Image de fond page d’inscription' },
  { valeur: 'CANDIDATES_HERO', libelle: 'Image de fond page des candidates' },
  { valeur: 'A_PROPOS', libelle: 'Section « Notre Mission » (Accueil)' },
  { valeur: 'PRESIDENT_IMAGE', libelle: 'Photo Président Fondateur (À Propos)' },
  { valeur: 'CARROUSEL_1', libelle: 'Carrousel accueil de l’appli – image 1' },
  { valeur: 'CARROUSEL_2', libelle: 'Carrousel accueil de l’appli – image 2' },
  { valeur: 'CARROUSEL_3', libelle: 'Carrousel accueil de l’appli – image 3' },
  { valeur: 'CARROUSEL_4', libelle: 'Carrousel accueil de l’appli – image 4' },
  { valeur: 'CARROUSEL_5', libelle: 'Carrousel accueil de l’appli – image 5' },
] as const;

/** Phases de l'agenda, comme dans le formulaire du site. */
export const PHASES = [
  { valeur: 'Phase 1: Inscriptions', libelle: 'Phase 1 : Inscriptions' },
  { valeur: 'Phase 2: Castings', libelle: 'Phase 2 : Castings physiques' },
  { valeur: 'Phase 3: Présélections', libelle: 'Phase 3 : Présélections en ligne' },
  { valeur: 'Phase 4: Vote Final', libelle: 'Phase 4 : Vote du Public + Jury' },
  { valeur: 'Phase 5: Grande Finale', libelle: 'Phase 5 : Grande Finale' },
] as const;

/** Régions du formulaire candidate du site. */
export const REGIONS = [
  'Abidjan', 'Agnéby-Tiassa', 'Bafing', 'Bagoué', 'Béré', 'Bounkani', 'Cavally', 'Folon', 'Gbêkê', 'Gôh',
  'Grands-Ponts', 'Guémon', 'Hambol', 'Haut-Sassandra', 'Iffou', 'Indénié-Djuablin', 'Kabadougou', 'La Mé',
  'Lobaye', 'Lôh-Djiboua', 'Marahoué', 'Moronou', 'Nawa', "N'Zi", 'Poro', 'San-Pédro', 'Sud-Comoé', 'Tchologo',
  'Tonkpi', 'Worodougou', 'Yamoussoukro',
];

// ── Dossiers de candidature (admin) ──────────────────────────────

export type InscriptionListe = {
  id: string;
  createdAt: string;
  nom: string;
  prenoms: string;
  telephone: string;
  email: string;
  villeRepresentee: string;
  age: string;
  vuLe: string | null;
};

export type FichierDossier = { libelle: string; type: 'cni' | 'photo' | 'video'; nomFichier: string; estPdf: boolean; url: string; telecharger: string };

export type FicheInscription = {
  id: string;
  createdAt: string;
  nom: string;
  prenoms: string;
  villeRepresentee: string;
  reponses: Record<string, string>;
  fichiers: FichierDossier[];
  sections: { titre: string; champs: [cle: string, libelle: string, unite?: string][] }[];
};
