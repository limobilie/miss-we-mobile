import { Ecran } from '@/components/ui';
import { VitrineAccueil } from '@/components/vitrine-accueil';
import type { Evenement, Medias } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

/**
 * Accueil : l'essentiel en un écran (photo, réseaux, boutons, « À la une », raccourcis,
 * prochain rendez-vous, galerie). La suite de la page d'accueil du site est dans l'onglet « Autres ».
 */
export default function Accueil() {
  const { donnees: medias, actualisation, recharger } = useDonnees<Medias>('media');
  const { donnees: evenements, recharger: rechargerAgenda } = useDonnees<Evenement[]>('evenements');

  return (
    <Ecran
      sansMarge
      actualisation={actualisation}
      onActualiser={() => {
        void recharger();
        void rechargerAgenda();
      }}>
      <VitrineAccueil medias={medias} evenements={evenements} />
    </Ecran>
  );
}
