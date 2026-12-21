import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

import { EnTetePage } from '@/components/miss-we';
import { C, Carte, Chargement, Ecran, F, Message, Texte, TexteFleche, espace } from '@/components/ui';
import { formatDate, type Evenement } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

/**
 * Phase d'un événement : tous les castings en Phase 2, toutes les présélections en Phase 3
 * (d'après le titre), sinon la phase saisie, écrite « Phase N : … » comme le site.
 */
function phaseDe(e: Evenement): string {
  const titre = e.titre.toLowerCase();
  if (titre.includes('casting')) return 'Phase 2 : Castings';
  if (/pr[ée][\s-]?s[ée]lection/.test(titre)) return 'Phase 3 : Présélections';
  return (e.phase?.trim() || 'Programme').replace(/^(Phase \d+)\s*:\s*/i, '$1 : ');
}

const numeroPhase = (phase: string) => Number(/^Phase (\d+)/i.exec(phase)?.[1] ?? Infinity);

/** Regroupe les événements par phase, rangées dans l'ordre de leur numéro (Phase 1, 2, 3…). */
function parPhase(evenements: Evenement[]) {
  const groupes: { phase: string; evenements: Evenement[] }[] = [];
  for (const e of evenements) {
    const phase = phaseDe(e);
    let g = groupes.find((x) => x.phase === phase);
    if (!g) groupes.push((g = { phase, evenements: [] }));
    g.evenements.push(e);
  }
  return groupes.sort((a, b) => numeroPhase(a.phase) - numeroPhase(b.phase) || 0);
}

export default function Agenda() {
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<Evenement[]>('evenements');

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <EnTetePage titre="L’Agenda Miss Wê" texte="Suivez le chronogramme officiel de l’édition 2027." />
      {chargement && !donnees ? (
        <Chargement />
      ) : erreur && !donnees ? (
        <Message texte={erreur} erreur onReessayer={recharger} />
      ) : !donnees?.length ? (
        <Message texte="Le programme sera bientôt publié." />
      ) : (
        <View style={{ borderLeftWidth: 1, borderLeftColor: C.bord, marginLeft: 8, paddingLeft: espace.l, gap: espace.xl }}>
          {parPhase(donnees).map((g) => {
            const lieux = [...new Set(g.evenements.map((e) => e.lieu).filter(Boolean))];
            return (
              <View key={g.phase}>
                <View style={{ position: 'absolute', left: -espace.l - 7, top: 18, width: 13, height: 13, borderRadius: 7, backgroundColor: C.or, borderWidth: 3, borderColor: C.fond }} />
                <Carte style={{ gap: espace.m, padding: espace.l }}>
                  <Text style={{ color: C.orClair, fontFamily: F.titre, fontSize: 22, textTransform: 'uppercase' }}>{g.phase}</Text>
                  {lieux.length ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons name="location-outline" size={15} color={C.or} />
                      <Text style={{ color: C.texte2, fontFamily: F.sousTitre, fontSize: 13, flex: 1 }}>{lieux.join(' · ')}</Text>
                    </View>
                  ) : null}
                  {g.evenements.map((e) => (
                    <View key={e.id} style={{ gap: 6, paddingTop: espace.m, borderTopWidth: 1, borderTopColor: C.bordLeger }}>
                      <View style={{ alignSelf: 'flex-start', borderRadius: 999, borderWidth: 1, borderColor: C.or, backgroundColor: 'rgba(191,149,63,0.15)', paddingHorizontal: 12, paddingVertical: 3 }}>
                        <TexteFleche texte={e.dateLabel || formatDate(e.date)} style={{ color: C.orClair, fontFamily: F.sousTitreGras, fontSize: 11, letterSpacing: 1 }} />
                      </View>
                      <TexteFleche texte={e.titre} style={{ color: C.texte, fontFamily: F.texteGras, fontSize: 16 }} />
                      {e.description ? <Texte faible style={{ fontSize: 14 }}>{e.description}</Texte> : null}
                    </View>
                  ))}
                </Carte>
              </View>
            );
          })}
        </View>
      )}
    </Ecran>
  );
}
