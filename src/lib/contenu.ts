/**
 * Textes et informations du concours, repris À L'IDENTIQUE du site web (dossier web/app).
 * Si un texte change sur le site, le changer aussi ici.
 * (À Propos, Candidatures, Récompenses et Galerie : voir contenu-site.ts, modifiables par l'admin.)
 */

export const DATE_FINALE = new Date('2027-08-21T20:00:00');

export const CONTACT = {
  email: 'misswe.ci@gmail.com',
  telephone: '+225 07 87 02 65 18',
  whatsapp: 'https://wa.me/2250787026518',
  bureau: 'Abidjan, Côte d’Ivoire',
};

export const RESEAUX = [
  { nom: 'Facebook', icone: 'logo-facebook', url: 'https://www.facebook.com/share/1Y5k5X2VFZ/' },
  { nom: 'Instagram', icone: 'logo-instagram', url: 'https://www.instagram.com/concoursmisswe?igsh=MXA5YnRuOXZmaHZpag==' },
  { nom: 'TikTok', icone: 'logo-tiktok', url: 'https://www.tiktok.com/@concoursmisswe?_r=1&_t=ZS-95R38Hj7Zlk' },
  { nom: 'Snapchat', icone: 'logo-snapchat', url: 'https://www.snapchat.com/add/concoursmisswe?share_id=P6DAcmWQ7CA&locale=fr-FR' },
  { nom: 'YouTube', icone: 'logo-youtube', url: 'https://youtube.com/@concoursmisswe?si=gRtGwlXNCDW-tq5w' },
] as const;

export const OTELIX = 'https://otelix.ci/';

// ── Accueil ───────────────────────────────────────────────────────

export const ACCUEIL = {
  titre: 'RÉVÉLER LA FEMME, PRÉSERVER LA CULTURE, CONSTRUIRE L’AVENIR.',
  texte:
    'MISS WÊ est bien plus qu’un concours de beauté : c’est une plateforme dédiée à la valorisation de la culture Wê et à l’autonomisation des jeunes femmes. L’événement met en avant des femmes ambitieuses, fières de leur identité et capables d’inspirer leur communauté. À travers la formation, le leadership et l’entrepreneuriat, MISS WÊ encourage chaque participante à révéler son potentiel, préserver son héritage culturel et devenir une actrice du changement social et économique.',
  chiffres: [
    { valeur: '8', libelle: 'Départements' },
    { valeur: '2', libelle: 'Grandes Régions' },
    { valeur: '100%', libelle: 'Culture Wê' },
  ],
  criteres: [
    { icone: 'globe-outline', titre: 'Origine', texte: 'Être d’origine Wê (issue d’un village Wê) ou comprendre la langue Wê' },
    { icone: 'location-outline', titre: 'Nationalité', texte: 'Être de nationalité ivoirienne' },
    { icone: 'calendar-outline', titre: 'Âge', texte: 'Être âgée de 18 à 28 ans' },
    { icone: 'resize-outline', titre: 'Taille', texte: 'Mesurer au minimum 1,67 m (pieds nus)' },
  ],
  mission: [
    'Miss Wê n’est pas seulement un concours de beauté. C’est la célébration de la femme Wê dans toute sa splendeur, son intelligence et son authenticité.',
    'Nous mettons en lumière les femmes de la région Wê, portant haut les valeurs de notre culture. Une expérience numérique raffinée, où la beauté rencontre la modernité.',
  ],
};

// Villes proposées dans le formulaire d'inscription (identiques au site)
export const ZONES = ['Guiglo', 'Duékoué', 'Bloléquin', 'Toulépleu', 'Taï', 'Bangolo'];

// ── Vote (mêmes formules et opérateurs que la fenêtre de vote du site) ─

export const FORMULES = [
  { montant: 500, voix: 1, libelle: 'Soutien' },
  { montant: 2000, voix: 5, libelle: 'Pack 5 votes' },
  { montant: 4500, voix: 10, libelle: 'Pack 10 votes' },
  { montant: 13000, voix: 30, libelle: 'Pack 30 votes' },
];

export const OPERATEURS = [
  { id: 'orange', libelle: 'Orange Money', couleur: '#FF7900' },
  { id: 'mtn', libelle: 'MTN MoMo', couleur: '#FFCC00' },
  { id: 'moov', libelle: 'Moov Money', couleur: '#3D9BE9' },
];

// ── Pages légales (ouvertes depuis le site, toujours à jour) ─────

export const PAGES_LEGALES = [
  { titre: 'Mentions Légales', chemin: '/legal/mentions-legales' },
  { titre: 'Conditions d’Utilisation', chemin: '/legal/cgu' },
  { titre: 'Confidentialité (RGPD)', chemin: '/legal/confidentialite' },
  { titre: 'Règlement Participation', chemin: '/legal/participation' },
  { titre: 'Conditions de Paiement', chemin: '/legal/paiement' },
  { titre: 'Règlement des Votes', chemin: '/legal/reglement-votes' },
];
