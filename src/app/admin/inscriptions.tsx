import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Selecteur } from '@/components/admin-ui';
import { C, Carte, Champ, Chargement, Chiffre, Ecran, F, Ligne, Message, Texte, espace } from '@/components/ui';
import { formatDate, type InscriptionListe } from '@/lib/api';
import { useMarquerVu } from '@/lib/pastilles';
import { useDonnees } from '@/lib/use-donnees';

/** Sans accents ni majuscules, pour la recherche. */
const simple = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Dossiers de candidature reçus par le formulaire d'inscription (même liste que sur le site). */
export default function AdminInscriptions() {
  useMarquerVu('dossiers');
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<InscriptionListe[]>('admin/inscriptions', { protege: true });
  const [recherche, setRecherche] = useState('');
  const [ville, setVille] = useState('');

  const dossiers = donnees ?? [];
  const villes = [...new Set(dossiers.map((d) => d.villeRepresentee).filter(Boolean))].sort();
  const q = simple(recherche.trim());
  const visibles = dossiers.filter((d) => (!ville || d.villeRepresentee === ville) && (!q || simple(`${d.prenoms} ${d.nom} ${d.telephone} ${d.email}`).includes(q)));

  if (chargement && !donnees) return <Chargement />;
  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      {erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}
      <View style={{ flexDirection: 'row', gap: espace.m }}>
        <Chiffre libelle="Dossiers reçus" valeur={dossiers.length} couleur={C.or} />
        <Chiffre libelle="Jamais ouverts" valeur={dossiers.filter((d) => !d.vuLe).length} couleur={dossiers.some((d) => !d.vuLe) ? C.orange : undefined} />
      </View>
      <Champ libelle="Rechercher" value={recherche} onChangeText={setRecherche} placeholder="Nom, téléphone, e-mail…" autoCorrect={false} />
      {villes.length > 1 ? (
        <Selecteur libelle="Ville" options={[{ valeur: '', libelle: 'Toutes les villes' }, ...villes.map((v) => ({ valeur: v, libelle: `Miss ${v}` }))]} valeur={ville} onChange={setVille} vide="Toutes les villes" />
      ) : null}

      {donnees && dossiers.length === 0 ? (
        <Message texte="Aucun dossier pour l’instant. Les candidatures envoyées à partir de maintenant apparaîtront ici ; les plus anciennes restent dans les e-mails du comité." />
      ) : null}
      {dossiers.length > 0 && visibles.length === 0 ? <Message texte="Aucun dossier ne correspond à la recherche." /> : null}

      {visibles.map((d) => (
        <Carte key={d.id} onPress={() => router.push({ pathname: '/admin/inscription', params: { id: d.id } })}>
          <Ligne>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: espace.s, flexWrap: 'wrap' }}>
                <Texte style={{ fontWeight: '700' }}>
                  {d.prenoms} {d.nom}
                </Texte>
                {!d.vuLe ? (
                  <Text style={{ color: '#000', backgroundColor: C.orange, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 1, fontSize: 10, fontFamily: F.texteGras, overflow: 'hidden' }}>NOUVEAU</Text>
                ) : null}
              </View>
              <Texte faible style={{ fontSize: 13 }}>
                Miss {d.villeRepresentee}
                {d.age ? ` · ${d.age} ans` : ''} · {d.telephone}
              </Texte>
              <Texte faible style={{ fontSize: 12 }}>Reçu le {formatDate(d.createdAt, true)}</Texte>
            </View>
            <Texte style={{ color: C.or, fontSize: 22 }}>›</Texte>
          </Ligne>
        </Carte>
      ))}
    </Ecran>
  );
}
