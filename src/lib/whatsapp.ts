import { startActivityAsync } from 'expo-intent-launcher';
import { Linking, Platform } from 'react-native';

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
  // Les symboles de mise en forme de WhatsApp (* _ ~) sont retirés du texte saisi par la candidate
  const propre = (t: string) => String(t ?? '').replace(/[*_~`]/g, '').replace(/\s+/g, ' ').trim();
  const qui = propre(`${prenoms} ${nom}`);
  const lieu = propre(ville);
  const pour = lieu ? ` pour représenter *${lieu}*` : '';
  // Même présentation que l'e-mail de confirmation : *gras*, _italique_
  return [
    '*Miss Wê 2027*',
    '━━━━━━━━━━━━━━',
    '',
    `Bonjour *${qui}*,`,
    '',
    `Nous vous confirmons que votre candidature${pour} au concours *Miss Wê 2027* a bien été reçue.`,
    '',
    "Le comité d'organisation va étudier votre dossier et reviendra vers vous par téléphone ou par e-mail.",
    '',
    'Merci pour votre confiance et bonne chance !',
    '',
    'Le comité Miss Wê',
    '',
    '_Vous recevez ce message car un dossier de candidature a été envoyé avec ce numéro sur misswe.ci._',
  ].join('\n');
}

/** Application WhatsApp Business sur Android : celle du numéro officiel Miss Wê (07 87 02 65 18). */
const WHATSAPP_BUSINESS_ANDROID = 'com.whatsapp.w4b';

/**
 * Ouvre WhatsApp sur la conversation avec ce numéro, message prérempli. Faux si le numéro est inutilisable.
 * Sur Android, WhatsApp Business est ouvert en priorité, même si le WhatsApp simple est installé
 * et réglé par défaut. S'il n'est pas installé, c'est le WhatsApp habituel qui s'ouvre.
 * L'appli ne peut pas choisir le compte qui envoie : WhatsApp Business doit être connecté au 07 87 02 65 18.
 */
export async function ouvrirWhatsapp(telephone: string, message: string): Promise<boolean> {
  const numero = numeroWhatsapp(telephone);
  if (!numero) return false;
  const lien = `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
  if (Platform.OS === 'android') {
    try {
      await startActivityAsync('android.intent.action.VIEW', { data: lien, packageName: WHATSAPP_BUSINESS_ANDROID });
      return true;
    } catch {
      // WhatsApp Business absent : on retombe sur le lien normal
    }
  }
  await Linking.openURL(lien);
  return true;
}
