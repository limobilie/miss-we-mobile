import { Linking } from 'react-native';

/**
 * Message WhatsApp de confirmation à une candidate, envoyé depuis le WhatsApp du téléphone
 * de l'admin : l'appli ouvre WhatsApp avec le message déjà écrit, l'admin appuie sur « Envoyer ».
 * Gratuit, sans compte Meta, et la candidate peut répondre directement.
 */

/**
 * Numéro au format international sans « + » (ce qu'attend WhatsApp).
 * Côte d'Ivoire par défaut : « 07 07 12 34 56 » → « 2250707123456 ». Null si invalide.
 * (Même règle que le site : web/lib/accuse-candidature.ts.)
 */
export function numeroWhatsapp(saisie: string): string | null {
  let n = String(saisie ?? '').trim();
  const international = n.startsWith('+') || n.startsWith('00');
  n = n.replace(/\D/g, '');
  if (n.startsWith('00')) n = n.slice(2);
  if (!international && n.length === 10) n = `225${n}`; // numéro ivoirien saisi sans indicatif
  return /^[1-9]\d{7,14}$/.test(n) ? n : null;
}

export function messageConfirmation(prenoms: string, nom: string, ville: string) {
  const qui = `${prenoms} ${nom}`.replace(/\s+/g, ' ').trim();
  const pour = ville.trim() ? ` pour représenter ${ville.trim()}` : '';
  return (
    `Bonjour ${qui},\n\n` +
    `Nous vous confirmons que votre candidature${pour} au concours Miss Wê 2027 a bien été reçue.\n` +
    `Le comité d'organisation va étudier votre dossier et reviendra vers vous.\n\n` +
    `Merci pour votre confiance et bonne chance !\nLe comité Miss Wê`
  );
}

/** Ouvre WhatsApp sur la conversation avec ce numéro, message prérempli. Faux si le numéro est inutilisable. */
export async function ouvrirWhatsapp(telephone: string, message: string): Promise<boolean> {
  const numero = numeroWhatsapp(telephone);
  if (!numero) return false;
  await Linking.openURL(`https://wa.me/${numero}?text=${encodeURIComponent(message)}`);
  return true;
}
