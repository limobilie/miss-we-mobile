/**
 * Vote en ligne payé par Mobile Money, SANS agrégateur de paiement.
 *
 * Fonctionnement :
 *  1. l'admin enregistre dans « Contenus des pages › Vote en ligne » le numéro qui reçoit
 *     les paiements pour chaque opérateur (un opérateur sans numéro n'est pas proposé ;
 *     aucun numéro = vote fermé) ;
 *  2. la votante envoie elle-même le montant à ce numéro (transfert depuis son téléphone),
 *     puis recopie la référence de la transaction reçue par SMS ;
 *  3. le vote est enregistré « en attente » avec cette référence ; l'admin la retrouve
 *     sur le relevé de son compte Mobile Money et confirme le vote (espace Votes).
 *
 * Copie de web/lib/paiement-vote.ts (mêmes règles des deux côtés ; le serveur revérifie tout).
 */

export const OPERATEURS_VOTE = [
  { id: "orange", libelle: "Orange Money", couleur: "#FF7900" },
  { id: "mtn", libelle: "MTN MoMo", couleur: "#FFCC00" },
  { id: "moov", libelle: "Moov Money", couleur: "#3D9BE9" },
  { id: "wave", libelle: "Wave", couleur: "#1DC8FF" },
] as const;

export type IdOperateurVote = (typeof OPERATEURS_VOTE)[number]["id"];
export type NumerosVote = Record<IdOperateurVote, string>;

export const estOperateurVote = (v: unknown): v is IdOperateurVote =>
  typeof v === "string" && OPERATEURS_VOTE.some((o) => o.id === v);

/** Numéro ivoirien à 10 chiffres (espaces, points, tirets et +225 tolérés). */
export function normaliserNumero(v: string): string {
  return String(v ?? "").replace(/[\s.-]/g, "").replace(/^(\+225|00225)/, "");
}
export const numeroValide = (v: string) => /^\d{10}$/.test(normaliserNumero(v));

/** Affichage lisible : 07 07 12 34 56 */
export const numeroLisible = (v: string) => normaliserNumero(v).replace(/(\d{2})(?=\d)/g, "$1 ");

/**
 * Référence de la transaction telle qu'écrite dans le SMS de l'opérateur
 * (ex. Orange « MP241216.1530.C12345 », MTN « 1234567890 », Wave « T_ABCD1234 »).
 * Mise en majuscules et sans espaces, pour qu'une même référence ne puisse pas être
 * renvoyée deux fois en changeant juste la casse ou les espaces.
 */
export function normaliserReference(v: string): string {
  return String(v ?? "").replace(/\s+/g, "").toUpperCase();
}
export const referenceValide = (v: string) => /^[A-Z0-9][A-Z0-9._-]{5,39}$/.test(normaliserReference(v));

/** Ce que la fenêtre de vote affiche : opérateurs ouverts avec leur numéro, bénéficiaire, consigne. */
export type PaiementVote = {
  operateurs: ReturnType<typeof operateursOuverts>;
  beneficiaire: string;
  consigne: string;
};

/** Opérateurs proposés aux votantes : ceux pour lesquels l'admin a mis un numéro valide. */
export function operateursOuverts(numeros: Partial<NumerosVote> | undefined) {
  return OPERATEURS_VOTE.filter((o) => numeroValide(numeros?.[o.id] ?? "")).map((o) => ({
    ...o,
    numero: normaliserNumero(numeros![o.id]!),
  }));
}
