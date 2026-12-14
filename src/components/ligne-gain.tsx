import { View } from 'react-native';

import { C, Ligne, Texte, espace } from '@/components/ui';
import { formatDate, formatF, type LigneGain } from '@/lib/api';

/** Une ligne du journal des gains (le numéro du votant est masqué par le serveur). */
export function LigneDeGain({ l }: { l: LigneGain }) {
  return (
    <Ligne style={{ paddingVertical: espace.s, borderBottomWidth: 0.5, borderBottomColor: C.bord }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Texte style={{ fontWeight: '600' }}>{l.candidate}</Texte>
        <Texte faible style={{ fontSize: 12 }}>
          {formatDate(l.createdAt, true)} · {l.votant} · {l.nombreVotes} voix
        </Texte>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Texte style={{ fontWeight: '700', color: l.montant < 0 ? C.rouge : C.vert, fontVariant: ['tabular-nums'] }}>
          {l.montant > 0 ? '+' : ''}
          {formatF(l.montant)}
        </Texte>
        {l.enValidation && l.type === 'gain' ? (
          <Texte style={{ fontSize: 11, color: C.orange }}>dispo. le {formatDate(l.disponibleLe, true)}</Texte>
        ) : null}
      </View>
    </Ligne>
  );
}
