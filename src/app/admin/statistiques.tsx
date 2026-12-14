import { Image } from 'expo-image';
import { Text, View } from 'react-native';

import { Badge, C, Carte, Chargement, Chiffre, Ecran, F, Ligne, Message, SousTitre, Texte, espace } from '@/components/ui';
import { formatDate, formatF, urlImage, type StatistiquesAdmin } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

/** « Statistiques détaillées » du site : classement, 7 jours, montants, activité récente. */
export default function Statistiques() {
  const { donnees: d, erreur, chargement, actualisation, recharger } = useDonnees<StatistiquesAdmin>('admin/statistiques', { protege: true });
  if (chargement && !d) return <Chargement />;
  if (!d) return <Ecran><Message texte={erreur ?? 'Indisponible.'} erreur onReessayer={recharger} /></Ecran>;

  const max7 = Math.max(1, ...d.stats.last7Days.map((j) => j.count));
  const totalMontants = Math.max(1, d.stats.montants.reduce((s, m) => s + m.count, 0));

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espace.m }}>
        <Chiffre libelle="Recettes" valeur={formatF(d.stats.revenus)} couleur={C.or} />
        <Chiffre libelle="Paiements" valeur={d.stats.total} />
        <Chiffre libelle="Confirmés" valeur={d.stats.confirmed} couleur={C.vert} />
        <Chiffre libelle="Échoués" valeur={d.stats.failed} couleur={d.stats.failed ? C.rouge : undefined} />
      </View>

      <Carte style={{ gap: espace.m }}>
        <SousTitre>Classement candidates</SousTitre>
        {d.classement.length === 0 ? <Texte faible>Aucune candidate active.</Texte> : null}
        {d.classement.map((c, i) => (
          <Ligne key={c.id}>
            <Text style={{ width: 24, color: i < 3 ? C.or : C.texte3, fontFamily: F.titre, fontSize: 20 }}>{i + 1}</Text>
            <Image source={urlImage(c.photoUrl)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.carte2 }} contentFit="cover" />
            <View style={{ flex: 1 }}>
              <Texte style={{ fontWeight: '700' }}>{c.prenom} {c.nom}</Texte>
              <Texte faible style={{ fontSize: 12 }}>Miss {c.villeRepresentee} · {formatF(c.revenus)}</Texte>
            </View>
            <Text style={{ color: C.orClair, fontFamily: F.texteGras, fontVariant: ['tabular-nums'] }}>{c._count.votes} voix</Text>
          </Ligne>
        ))}
      </Carte>

      <Carte style={{ gap: espace.m }}>
        <SousTitre>Évolution (7 derniers jours)</SousTitre>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 140 }}>
          {d.stats.last7Days.map((j) => (
            <View key={j.date} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <Text style={{ color: C.texte2, fontFamily: F.texte, fontSize: 10 }}>{j.count}</Text>
              <View style={{ width: '100%', height: Math.max(3, (j.count / max7) * 100), backgroundColor: C.or, borderRadius: 4 }} />
              <Text style={{ color: C.texte3, fontFamily: F.texte, fontSize: 9 }}>{j.date.slice(5).split('-').reverse().join('/')}</Text>
            </View>
          ))}
        </View>
      </Carte>

      <Carte style={{ gap: espace.m }}>
        <SousTitre>Répartition des montants</SousTitre>
        {d.stats.montants.map((m) => (
          <View key={m.montant} style={{ gap: 4 }}>
            <Ligne style={{ justifyContent: 'space-between' }}>
              <Texte>{formatF(m.montant)}</Texte>
              <Texte faible>{m.count} paiement(s)</Texte>
            </Ligne>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: C.carte2 }}>
              <View style={{ height: 6, borderRadius: 3, backgroundColor: C.or, width: `${(m.count / totalMontants) * 100}%` }} />
            </View>
          </View>
        ))}
      </Carte>

      <Carte style={{ gap: espace.m }}>
        <SousTitre>Activité récente</SousTitre>
        {d.activite.length === 0 ? <Texte faible>Aucune activité.</Texte> : null}
        {d.activite.map((a) => (
          <Ligne key={a.transactionId}>
            <View style={{ flex: 1 }}>
              <Texte style={{ fontWeight: '700' }}>{formatF(a.montant)}</Texte>
              <Texte faible style={{ fontSize: 12 }}>{formatDate(a.createdAt, true)} · {a.transactionId}</Texte>
            </View>
            <Badge statut={a.statut} />
          </Ligne>
        ))}
      </Carte>
    </Ecran>
  );
}
