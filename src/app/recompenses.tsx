import { BlocRecompenses, EnTetePage } from '@/components/miss-we';
import { Ecran, SeparateurOr, SousTitre, Texte, TitreOr } from '@/components/ui';
import { useContenu } from '@/lib/contenu-site';

export default function Recompenses() {
  const { contenu, actualisation, recharger } = useContenu('recompenses');
  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <EnTetePage titre="Récompenses d’Exception" texte={contenu.intro} />
      <SeparateurOr />
      <TitreOr style={{ fontSize: 28 }}>Le Couronnement 2027</TitreOr>
      <SousTitre style={{ textAlign: 'center' }}>Répartition des dotations pour le top 3</SousTitre>
      <BlocRecompenses contenu={contenu} finalistesLong />
      <Texte faible centre style={{ fontSize: 13 }}>
        Miss Wê 2027
      </Texte>
    </Ecran>
  );
}
