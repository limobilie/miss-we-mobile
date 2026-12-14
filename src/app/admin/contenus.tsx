import { router } from 'expo-router';
import { View } from 'react-native';

import { C, Carte, Chargement, Ecran, Ligne, Message, Texte } from '@/components/ui';
import { formatDate } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

type PageContenu = { cle: string; titre: string; modifieLe: string | null; modifiePar: string | null };

/** Liste des pages dont l'admin peut modifier les textes et les photos. */
export default function Contenus() {
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<PageContenu[]>('admin/contenus', { protege: true });
  if (chargement && !donnees) return <Chargement />;

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <Texte faible>
        Modifiez les textes et les photos de ces pages. Les changements apparaissent sur le site et dans l’application.
      </Texte>
      {erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}
      {donnees?.map((p) => (
        <Carte key={p.cle} onPress={() => router.push({ pathname: '/admin/contenu', params: { cle: p.cle } })}>
          <Ligne>
            <View style={{ flex: 1, gap: 2 }}>
              <Texte style={{ fontWeight: '700' }}>{p.titre}</Texte>
              <Texte faible style={{ fontSize: 13 }}>
                {p.modifieLe ? `Modifié le ${formatDate(p.modifieLe, true)}${p.modifiePar ? ` par ${p.modifiePar}` : ''}` : 'Textes d’origine'}
              </Texte>
            </View>
            <Texte style={{ color: C.or, fontSize: 22 }}>›</Texte>
          </Ligne>
        </Carte>
      ))}
    </Ecran>
  );
}
