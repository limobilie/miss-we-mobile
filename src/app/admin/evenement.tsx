import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { Selecteur, useActionAdmin } from '@/components/admin-ui';
import { Bouton, Carte, Champ, Ecran, espace } from '@/components/ui';
import { PHASES, type Evenement } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

/** « JJ/MM/AAAA » ⇄ date ISO */
const versSaisie = (iso: string) => {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? '' : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};
function versIso(saisie: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(saisie.trim());
  if (!m) return null;
  const d = new Date(`${m[3]}-${m[2]}-${m[1]}T12:00:00`);
  return isNaN(d.getTime()) || d.getDate() !== Number(m[1]) ? null : d.toISOString();
}
const masque = (v: string) => {
  const c = v.replace(/\D/g, '').slice(0, 8);
  return [c.slice(0, 2), c.slice(2, 4), c.slice(4)].filter(Boolean).join('/');
};

type Saisie = { phase: string; titre: string; dateLabel: string; date: string; lieu: string; description: string };

export default function FormulaireEvenement() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { envoi, executer, confirmer } = useActionAdmin();
  const liste = useDonnees<Evenement[]>(id ? 'admin/evenements' : null, { protege: true });
  const e = liste.donnees?.find((x) => x.id === id);
  const [saisie, setSaisie] = useState<Saisie | null>(null);
  const f: Saisie = saisie ?? {
    phase: e?.phase ?? '',
    titre: e?.titre ?? '',
    dateLabel: e?.dateLabel ?? '',
    date: e ? versSaisie(e.date) : '',
    lieu: e?.lieu ?? '',
    description: e?.description ?? '',
  };
  const maj = (k: keyof Saisie) => (v: string) => setSaisie({ ...f, [k]: k === 'date' ? masque(v) : v });

  async function enregistrer() {
    const date = versIso(f.date);
    if (!date) return Alert.alert('Date invalide', 'Indiquez la date au format JJ/MM/AAAA.');
    await executer(id ? `admin/evenements/${id}/modifier` : 'admin/evenements', { corps: { ...f, date } }, { retour: true });
  }

  return (
    <Ecran>
      <Stack.Screen options={{ title: id ? 'Modifier l’événement' : 'Ajouter un événement' }} />
      <Carte style={{ gap: espace.m }}>
        <Selecteur libelle="Phase" options={PHASES} valeur={f.phase} onChange={maj('phase')} vide="-- Sélectionner une phase --" />
        <Champ libelle="Titre de l’événement" obligatoire value={f.titre} onChangeText={maj('titre')} />
        <Champ libelle="Label de date" value={f.dateLabel} onChangeText={maj('dateLabel')} placeholder="ex : 15 Juin → 15 Juillet 2026" />
        <Champ libelle="Date (pour le tri)" obligatoire value={f.date} onChangeText={maj('date')} placeholder="JJ/MM/AAAA" keyboardType="number-pad" maxLength={10} />
        <Champ libelle="Lieu" obligatoire value={f.lieu} onChangeText={maj('lieu')} />
        <Champ libelle="Description" value={f.description} onChangeText={maj('description')} multiline />
      </Carte>
      <Bouton titre="Enregistrer" variante="plein" onPress={enregistrer} chargement={envoi} />
      {id ? (
        <Bouton
          titre="Supprimer l’événement"
          variante="danger"
          onPress={() => confirmer('Supprimer cet événement ?', f.titre, 'Supprimer', () => void executer(`admin/evenements/${id}/supprimer`, { corps: {} }, { retour: true }))}
        />
      ) : null}
    </Ecran>
  );
}
