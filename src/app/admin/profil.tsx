import { ChangerMotDePasse } from '@/components/changer-mot-de-passe';
import { Bouton, Carte, Ecran, SousTitre, Texte } from '@/components/ui';
import { useSession } from '@/lib/session';

export default function AdminProfil() {
  const { session, deconnecter } = useSession();
  return (
    <Ecran>
      <Carte>
        <SousTitre>Administrateur</SousTitre>
        <Texte>{session?.email}</Texte>
        <Texte faible style={{ fontSize: 13 }}>
          Par sécurité, la session admin dure 12 heures sur le téléphone.
        </Texte>
      </Carte>
      <ChangerMotDePasse chemin="admin/mot-de-passe" />
      <Bouton titre="Se déconnecter" variante="danger" onPress={deconnecter} />
    </Ecran>
  );
}
