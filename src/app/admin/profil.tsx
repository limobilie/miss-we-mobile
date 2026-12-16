import { useEffect, useState } from 'react';

import { ChangerMotDePasse } from '@/components/changer-mot-de-passe';
import { Bouton, C, Carte, Ecran, SousTitre, Texte } from '@/components/ui';
import { activerNotifications, desactiverNotifications, notificationsEnregistrees, notificationsPossibles } from '@/lib/notifications';
import { useSession } from '@/lib/session';

export default function AdminProfil() {
  const { session, deconnecter } = useSession();
  const [actives, setActives] = useState<boolean | null>(null);
  const [message, setMessage] = useState('');
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    notificationsEnregistrees().then(setActives).catch(() => setActives(false));
  }, []);

  async function basculer() {
    if (!session) return;
    setEnvoi(true);
    try {
      if (actives) {
        await desactiverNotifications(session.jeton);
        setActives(false);
        setMessage('Notifications désactivées sur ce téléphone.');
      } else {
        const r = await activerNotifications(session.jeton);
        setActives(r.actives);
        setMessage(r.message);
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Action impossible.');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Ecran>
      <Carte>
        <SousTitre>Administrateur</SousTitre>
        <Texte>{session?.email}</Texte>
        <Texte faible style={{ fontSize: 13 }}>
          Par sécurité, la session admin dure 12 heures sur le téléphone.
        </Texte>
      </Carte>
      <Carte>
        <SousTitre>Notifications</SousTitre>
        <Texte faible style={{ fontSize: 13 }}>
          Nouveau dossier de candidature, vote en attente de confirmation, demande de retrait d’un partenaire.
        </Texte>
        {notificationsPossibles ? (
          <>
            <Texte style={{ color: actives ? C.vert : C.texte3 }}>{actives === null ? '…' : actives ? 'Activées sur ce téléphone' : 'Désactivées sur ce téléphone'}</Texte>
            {message ? <Texte faible style={{ fontSize: 13 }}>{message}</Texte> : null}
            <Bouton titre={actives ? 'Désactiver les notifications' : 'Activer les notifications'} variante="secondaire" onPress={basculer} chargement={envoi} />
          </>
        ) : (
          <Texte faible style={{ fontSize: 13 }}>Disponibles uniquement dans l’application installée (APK), pas dans Expo Go.</Texte>
        )}
      </Carte>
      <ChangerMotDePasse chemin="admin/mot-de-passe" />
      <Bouton titre="Se déconnecter" variante="danger" onPress={deconnecter} />
    </Ecran>
  );
}
