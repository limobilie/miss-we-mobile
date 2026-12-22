import { isRunningInExpoGo } from 'expo';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Device from 'expo-device';
import type * as ModuleNotifications from 'expo-notifications';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { appelApi } from '@/lib/api';

/**
 * Notifications des admins : nouveau dossier de candidature, vote en attente, demande
 * de retrait. Le site les envoie (web/lib/notifications-admin.ts) aux téléphones
 * enregistrés ici. Toucher une notification ouvre l'écran concerné.
 */

const CANAL = 'admin'; // même nom que côté site
const CLE_JETON = 'misswe-notifications-jeton';

/** Pas de notifications sur le web, sur un émulateur sans Google, ni dans Expo Go. */
export const notificationsPossibles =
  Platform.OS !== 'web' && Device.isDevice && !isRunningInExpoGo() && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

/**
 * Le module des notifications n'est chargé QUE dans l'appli installée : dans Expo Go, le simple
 * fait de le charger affiche des avertissements (« Push notifications are unavailable in Expo Go »).
 */
const Notifications: typeof ModuleNotifications | null = notificationsPossibles
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require('expo-notifications') as typeof ModuleNotifications)
  : null;

if (Notifications) {
  // Appli ouverte : la notification s'affiche quand même en bannière
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
  });
}

export type EtatNotifications = { actives: boolean; message: string };

/** Demande l'autorisation, récupère l'adresse de ce téléphone et l'envoie au site. */
export async function activerNotifications(jetonSession: string): Promise<EtatNotifications> {
  if (!Notifications) return { actives: false, message: 'Les notifications ne fonctionnent que dans l’application installée (APK), pas dans Expo Go.' };

  if (Platform.OS === 'android') {
    // Canal Android des notifications admin (son, vibration, priorité haute)
    const canal = await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Administration Miss Wê',
      description: 'Nouveaux dossiers, votes en attente, demandes de retrait',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#D4AF37',
    }).catch(() => null);
    if (!canal) return { actives: false, message: 'Cette version de l’application ne gère pas encore les notifications : installez le nouvel APK.' };
  }

  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== 'granted') return { actives: false, message: 'Notifications refusées. Autorisez-les dans les réglages du téléphone (Applications → Miss Wê → Notifications).' };

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  let jeton: string;
  try {
    jeton = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  } catch {
    return { actives: false, message: 'Ce téléphone ne peut pas encore recevoir de notifications (configuration Firebase manquante dans l’application).' };
  }

  await appelApi('admin/notifications/inscrire', { jeton: jetonSession, corps: { jeton, plateforme: Platform.OS } });
  await SecureStore.setItemAsync(CLE_JETON, jeton).catch(() => {});
  return { actives: true, message: 'Notifications activées sur ce téléphone.' };
}

/** Ce téléphone ne reçoit plus les notifications (déconnexion, ou choix de l'admin). */
export async function desactiverNotifications(jetonSession: string): Promise<void> {
  if (!notificationsPossibles) return;
  const jeton = await SecureStore.getItemAsync(CLE_JETON).catch(() => null);
  if (!jeton) return;
  await appelApi('admin/notifications/retirer', { jeton: jetonSession, corps: { jeton } }).catch(() => {});
  await SecureStore.deleteItemAsync(CLE_JETON).catch(() => {});
}

/** Ce téléphone est-il enregistré pour recevoir les notifications ? */
export async function notificationsEnregistrees(): Promise<boolean> {
  if (!notificationsPossibles) return false;
  return Boolean(await SecureStore.getItemAsync(CLE_JETON).catch(() => null));
}

const ECRANS = new Set(['/admin/inscriptions', '/admin/votes', '/admin/retraits']);

/** Toucher une notification ouvre l'écran concerné (appli ouverte, en arrière-plan ou fermée). */
export function useOuvertureNotifications() {
  useEffect(() => {
    if (!Notifications) return;
    const N = Notifications;
    function ouvrir(notification: ModuleNotifications.Notification) {
      const url = notification.request.content.data?.url;
      if (typeof url === 'string' && ECRANS.has(url)) {
        router.push(url as '/admin/inscriptions' | '/admin/votes' | '/admin/retraits');
        N.clearLastNotificationResponse();
      }
    }
    const derniere = N.getLastNotificationResponse();
    if (derniere?.notification) ouvrir(derniere.notification);
    const abonnement = N.addNotificationResponseReceivedListener((r) => ouvrir(r.notification));
    return () => abonnement.remove();
  }, []);
}

export type EcranNotifie = '/admin/inscriptions' | '/admin/votes' | '/admin/retraits';

/** Chiffre rouge sur l'icône de l'application (0 = la pastille disparaît). */
export async function mettreChiffreIcone(nombre: number): Promise<void> {
  if (!Notifications) return;
  await Notifications.setBadgeCountAsync(Math.max(0, nombre)).catch(() => false);
}

/** L'admin a regardé cet écran : ses notifications quittent le volet du téléphone. */
export async function retirerNotificationsDe(ecran: EcranNotifie): Promise<void> {
  if (!Notifications) return;
  const N = Notifications;
  const affichees = await N.getPresentedNotificationsAsync().catch(() => []);
  await Promise.all(
    affichees
      .filter((n) => n.request.content.data?.url === ecran)
      .map((n) => N.dismissNotificationAsync(n.request.identifier).catch(() => {}))
  );
}

/** Appelé à chaque notification reçue pendant que l'application est ouverte. */
export function quandNotificationRecue(rappel: () => void): () => void {
  if (!Notifications) return () => {};
  const abonnement = Notifications.addNotificationReceivedListener(() => rappel());
  return () => abonnement.remove();
}

/**
 * Ce téléphone vient de regarder un écran : le site le note, pour que la prochaine notification
 * porte le bon chiffre sur l'icône (indispensable sur iPhone, l'appli étant fermée).
 */
export async function signalerVu(jetonSession: string, type: 'dossiers' | 'votes' | 'retraits', date: string): Promise<void> {
  if (!notificationsPossibles) return;
  const jeton = await SecureStore.getItemAsync(CLE_JETON).catch(() => null);
  if (!jeton) return;
  await appelApi('admin/notifications/vu', { jeton: jetonSession, corps: { jeton, type, date } }).catch(() => {});
}
