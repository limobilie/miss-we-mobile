import type { ImageSource } from 'expo-image';

import { urlImage } from '@/lib/api';
import type { NumerosVote } from '@/lib/paiement-vote';
import { useDonnees } from '@/lib/use-donnees';

/**
 * Textes et photos des pages À Propos, Candidatures, Récompenses et Galerie.
 * L'administrateur peut les modifier (sur le site ou dans l'appli) : ils sont lus sur le serveur.
 * Les valeurs ci-dessous sont les textes d'origine, copiés de web/lib/contenu-site.ts :
 * ils s'affichent tant que le serveur n'a pas répondu (ou s'il est injoignable).
 */

export type CleContenu = 'a-propos' | 'candidatures' | 'recompenses' | 'galerie' | 'vote';

export type ContenuAPropos = {
  paragraphes: string[];
  essence: string[];
  citation: string;
  objectifs: { titre: string; texte: string }[];
  etapes: { titre: string; texte: string }[];
  particularitesIntro: string;
  particularites: string[];
  organisateur: { nom: string; role: string; textes: string[] };
};
export type ContenuCandidatures = {
  edition: string;
  titre: string;
  sousTitre: string;
  criteres: string[];
  aptitudes: string[];
  pieces: string[];
  zones: string[];
};
export type ContenuRecompenses = {
  intro: string;
  miss: { titre: string; montant: string; atouts: string[]; avantages: string[] };
  dauphines: { titre: string; montant: string; avantages: string[] }[];
  finalistesTitre: string;
  finalistes: string;
};
export type ContenuGalerie = { elements: { image: string; titre: string; categorie: string }[] };
/** Réglages du vote en ligne : numéros Mobile Money du comité (vides = vote fermé). */
export type ContenuVote = { numeros: NumerosVote; beneficiaire: string; consigne: string };

export type Contenus = {
  "a-propos": ContenuAPropos;
  candidatures: ContenuCandidatures;
  recompenses: ContenuRecompenses;
  galerie: ContenuGalerie;
  vote: ContenuVote;
};

export const CONTENU_PAR_DEFAUT: Contenus = {
  "a-propos": {
    paragraphes: [
      "Bien plus qu’un concours de beauté, MISS WÊ est une plateforme de valorisation culturelle et d’autonomisation féminine dédiée à la femme Wê.",
      "À travers cet événement, nous célébrons une femme complète : belle par son élégance naturelle, forte par ses valeurs, ambitieuse par sa vision et fière de son identité culturelle. MISS WÊ met en lumière des femmes capables d’inspirer leur communauté, de préserver leur héritage et de devenir des actrices du changement social et économique.",
      "Notre vision dépasse l’esthétique. Nous voulons offrir aux jeunes femmes Wê des opportunités concrètes de développement personnel, de formation, de leadership et d’entrepreneuriat. Car une femme valorisée, instruite et accompagnée devient une force pour sa communauté et un pilier pour les générations futures.",
      "MISS WÊ se veut ainsi un cadre d’expression, d’éducation et d’émancipation où tradition et modernité se rencontrent pour bâtir un avenir plus ambitieux pour la femme Wê. À travers la culture, la confiance en soi et l’engagement communautaire, nous encourageons chaque participante à révéler son potentiel et à devenir une ambassadrice de sa culture, de sa région et de ses aspirations.",
      "En soutenant MISS WÊ, partenaires et institutions contribuent non seulement à la promotion du patrimoine culturel Wê, mais également à l’autonomisation des jeunes femmes, à leur insertion socio-économique et à l’émergence d’une nouvelle génération de leaders féminins enracinés dans leurs valeurs et tournés vers l’avenir.",
    ],
    essence: ["Beauté", "Culture", "Intelligence", "Engagement"],
    citation: "Un concours qui transforme la beauté en un puissant outil de valorisation culturelle et sociale.",
    objectifs: [
      { titre: "Mettre en avant", texte: "La culture Wê : langue, traditions, élégance et tenues royales majestueuses." },
      { titre: "Valoriser", texte: "La femme Wê dans toute sa splendeur, sa prestance et son intelligence." },
      { titre: "Créer une fierté", texte: "Forger une fierté communautaire forte, vivante et inébranlable." },
      { titre: "Donner une visibilité", texte: "Offrir une véritable plateforme d’expression aux jeunes femmes ambitieuses." },
    ],
    etapes: [
      { titre: "Inscriptions en ligne", texte: "Candidatures en ligne ouvertes à toutes les jeunes femmes Wê du monde." },
      { titre: "Casting physique", texte: "Rencontre en présentiel avec le comité : prestance, défilé et entretien individuel." },
      { titre: "Présélections en ligne", texte: "Vote en ligne pour les présélections de chaque ville." },
      { titre: "Vote du Public + Jury", texte: "Un processus d’évaluation transparent, interactif et participatif." },
      { titre: "Grande Finale à Abidjan", texte: "La soirée de gala : le couronnement prestigieux de l’ambassadrice." },
    ],
    particularitesIntro:
      "L’excellence est notre norme. Les candidates au titre de Miss Wê s’engagent à respecter un cahier des charges prestigieux et exigeant :",
    particularites: [
      "Représenter avec élégance, dignité et fierté la richesse de la culture Wê.",
      "Répondre avec brio à des questions culturelles, traditionnelles et historiques pointues.",
      "Proposer, défendre et incarner un projet social impactant pour l’émancipation de la femme Wê.",
    ],
    organisateur: {
      nom: "Monsieur TÉDIE ANGE",
      role: "Organisateur",
      textes: [
        "Sous la houlette de Monsieur TÉDIE ANGE, le comité d’organisation de Miss Wê travaille avec une passion inconditionnelle pour faire de cet événement bien plus qu’un simple concours de beauté.",
        "C’est un véritable plaidoyer pour la valorisation du patrimoine immatériel et matériel du peuple Wê, porté par une exigence de professionnalisme et d’authenticité à chaque étape de l’aventure. Monsieur TÉDIE, animé par un dévouement sans faille pour la culture ivoirienne, orchestre cette initiative pour propulser l’image de la femme Wê à l’échelle nationale et internationale.",
      ],
    },
  },
  candidatures: {
    edition: "Édition 2027",
    titre: "Appel à Candidature",
    sousTitre: "Qui seront les ambassadrices de la beauté et de la culture Wê ?",
    criteres: [
      "Être d’origine Wê (issue d’un village Wê) ou comprendre la langue Wê",
      "Être de nationalité ivoirienne",
      "Être âgée de 18 à 28 ans",
      "Avoir une bonne moralité et de bonnes manières",
      "Avoir une bonne capacité d’expression",
      "Mesurer au minimum 1,67 m (pieds nus)",
      "Avoir un teint naturel",
      "Avoir les cheveux naturels (perruques et mèches interdites aux présélections)",
    ],
    aptitudes: [
      "Connaître les valeurs et traditions Wê",
      "Être capable de s’exprimer sur la culture Wê",
      "Être prête à défendre un projet pour la femme Wê",
    ],
    pieces: ["Certificat de nationalité ou CNI", "2 photos (portrait + plein pied)", "Vidéo de présentation (obligatoire)"],
    zones: ["Guiglo", "Duékoué", "Bloléquin", "Toulépleu", "Taï", "Bangolo"],
  },
  recompenses: {
    intro: "Parce que l’excellence mérite d’être célébrée avec faste, Miss Wê offre des prix à la hauteur de l’ambition de ses candidates.",
    miss: {
      titre: "MISS WÊ 2027",
      montant: "1 500 000 FCFA",
      atouts: ["Un Terrain (Offert par LIMOBILIÉ)", "La Couronne Officielle"],
      avantages: ["Un voyage culturel", "Nombreux cadeaux partenaires", "Ambassadrice de la Culture Wê", "Contrats de sponsoring"],
    },
    dauphines: [
      { titre: "1re Dauphine", montant: "1 000 000 FCFA", avantages: ["Cadeaux des partenaires", "Attestation de participation", "Parure traditionnelle"] },
      { titre: "2e Dauphine", montant: "500 000 FCFA", avantages: ["Cadeaux des partenaires", "Attestation de participation", "Parure traditionnelle"] },
    ],
    finalistesTitre: "Pour nos 9 Finalistes malheureuses",
    finalistes:
      "Chaque finaliste recevra une enveloppe d’encouragement de 200 000 FCFA ainsi qu’un pack de cadeaux offerts par nos partenaires officiels. L’aventure Miss Wê récompense le mérite à chaque étape.",
  },
  galerie: {
    elements: [
      { image: "/images/G1.jpg", titre: "Grâce Infinie", categorie: "Robe de Gala" },
      { image: "/images/G2.jpg", titre: "Royauté d’Ébène", categorie: "Création Originale" },
      { image: "/images/G3.jpg", titre: "Éclat d’Or", categorie: "Haute Couture" },
      { image: "/images/G4.jpg", titre: "L’Essence du Wê", categorie: "Héritage" },
      { image: "/images/G5.jpg", titre: "Silhouettes Parfaites", categorie: "Défilé" },
      { image: "/images/G6.jpg", titre: "Souveraine", categorie: "Élégance Pure" },
      { image: "/images/G7.jpg", titre: "Héritage Prestigieux", categorie: "Tradition Wê" },
      { image: "/images/G8.jpg", titre: "Nuit Dorée", categorie: "Glamour" },
    ],
  },
  vote: {
    numeros: { orange: "", mtn: "", moov: "", wave: "" },
    beneficiaire: "",
    consigne:
      "Envoyez le montant exact par transfert Mobile Money au numéro indiqué, puis recopiez la référence de la transaction reçue par SMS. Vos voix sont comptées dès que le comité a vérifié le paiement.",
  },
};

/** Contenu d'une page : celui du serveur dès qu'il arrive, sinon les textes d'origine. */
export function useContenu<K extends CleContenu>(cle: K) {
  const r = useDonnees<Contenus[K]>(`contenu/${cle}`);
  return { ...r, contenu: r.donnees ?? CONTENU_PAR_DEFAUT[cle] };
}

// Photos d'origine de la galerie, fournies avec l'appli (affichage immédiat, même hors ligne)
const PHOTOS_LOCALES: Record<string, number> = {
  '/images/G1.jpg': require('@/assets/images/galerie-1.jpg'),
  '/images/G2.jpg': require('@/assets/images/galerie-2.jpg'),
  '/images/G3.jpg': require('@/assets/images/galerie-3.jpg'),
  '/images/G4.jpg': require('@/assets/images/galerie-4.jpg'),
  '/images/G5.jpg': require('@/assets/images/galerie-5.jpg'),
  '/images/G6.jpg': require('@/assets/images/galerie-6.jpg'),
  '/images/G7.jpg': require('@/assets/images/galerie-7.jpg'),
  '/images/G8.jpg': require('@/assets/images/galerie-8.jpg'),
};

/** Source d'une photo enregistrée dans le contenu (/images/… du site ou adresse https). */
export function sourcePhoto(chemin: string): ImageSource | number {
  return PHOTOS_LOCALES[chemin] ?? { uri: urlImage(chemin) };
}
