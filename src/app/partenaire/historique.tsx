import { useState } from 'react';

import { LigneDeGain } from '@/components/ligne-gain';
import { Bouton, Carte, Chargement, Ecran, Ligne, Message, Texte } from '@/components/ui';
import type { LigneGain } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

export default function Historique() {
  const [page, setPage] = useState(1);
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<{ lignes: LigneGain[]; total: number; pages: number }>(
    `partenaire/historique?page=${page}`,
    { protege: true }
  );
  if (chargement && !donnees) return <Chargement />;

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      {erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}
      {donnees ? (
        <>
          <Texte faible>
            {donnees.total} opération{donnees.total > 1 ? 's' : ''} · 150 F par vote confirmé
          </Texte>
          <Carte>
            {donnees.lignes.length === 0 ? <Texte faible>Aucune opération.</Texte> : donnees.lignes.map((l) => <LigneDeGain key={l.id} l={l} />)}
          </Carte>
          {donnees.pages > 1 ? (
            <Ligne>
              <Bouton titre="‹ Précédent" variante="secondaire" style={{ flex: 1 }} desactive={page <= 1} onPress={() => setPage(page - 1)} />
              <Texte faible>
                {page} / {donnees.pages}
              </Texte>
              <Bouton titre="Suivant ›" variante="secondaire" style={{ flex: 1 }} desactive={page >= donnees.pages} onPress={() => setPage(page + 1)} />
            </Ligne>
          ) : null}
        </>
      ) : null}
    </Ecran>
  );
}
