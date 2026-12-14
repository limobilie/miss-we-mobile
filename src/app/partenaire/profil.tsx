import { ChangerMotDePasse } from '@/components/changer-mot-de-passe';
import { Bouton, Carte, Chargement, Ecran, Texte, espace } from '@/components/ui';
import type { Config, TableauPartenaire } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useDonnees } from '@/lib/use-donnees';

export default function Profil() {
  const { deconnecter } = useSession();
  const { donnees } = useDonnees<TableauPartenaire>('partenaire/tableau', { protege: true });
  const config = useDonnees<Config>('config');
  if (!donnees) return <Chargement />;
  const p = donnees.profil;

  return (
    <Ecran>
      <Carte style={{ gap: espace.xs }}>
        <Texte style={{ fontWeight: '700', fontSize: 18 }}>{p.nom}</Texte>
        <Texte faible>{p.email}</Texte>
        <Texte faible>
          Retraits sur {config.donnees?.operateurs[p.operateurRetrait] ?? p.operateurRetrait} · {p.telephoneRetrait}
        </Texte>
        <Texte faible style={{ fontSize: 13, marginTop: espace.s }}>
          Pour changer ces informations, contactez le comité : c’est une sécurité contre les détournements de vos gains.
        </Texte>
      </Carte>
      <ChangerMotDePasse chemin="partenaire/mot-de-passe" />
      <Bouton titre="Se déconnecter" variante="danger" onPress={deconnecter} />
    </Ecran>
  );
}
