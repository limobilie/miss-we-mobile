import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ChoixMedia, useActionAdmin } from '@/components/admin-ui';
import { Bouton, C, Carte, Champ as ChampTexte, Chargement, Ecran, F, Message, SousTitre, Texte, espace } from '@/components/ui';
import { joindre, urlImage, type FichierLocal } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

/** Description d'un champ, envoyée par le serveur (même schéma que l'éditeur du site). */
type Champ =
  | { cle: string; libelle: string; type: 'texte' | 'texteLong' | 'image'; aide?: string }
  | { cle: string; libelle: string; type: 'liste'; long?: boolean; aide?: string }
  | { cle: string; libelle: string; type: 'groupe'; champs: Champ[]; aide?: string }
  | { cle: string; libelle: string; type: 'listeGroupes'; champs: Champ[]; titreElement: string; aide?: string };

type Valeur = Record<string, unknown>;
type Edition = { cle: string; titre: string; champs: Champ[]; valeur: Valeur; modifie: boolean };

/** Valeur vide d'un champ (pour « Ajouter »). */
function vide(c: Champ): unknown {
  if (c.type === 'liste' || c.type === 'listeGroupes') return [];
  if (c.type === 'groupe') return Object.fromEntries(c.champs.map((x) => [x.cle, vide(x)]));
  return '';
}

function deplacer<T>(liste: T[], i: number, sens: -1 | 1): T[] {
  const j = i + sens;
  if (j < 0 || j >= liste.length) return liste;
  const copie = [...liste];
  [copie[i], copie[j]] = [copie[j], copie[i]];
  return copie;
}

function Icone({ nom, onPress, actif = true, danger, libelle }: { nom: 'arrow-up' | 'arrow-down' | 'trash-outline'; onPress: () => void; actif?: boolean; danger?: boolean; libelle: string }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!actif}
      accessibilityLabel={libelle}
      hitSlop={6}
      style={({ pressed }) => ({ padding: 7, borderRadius: 8, borderWidth: 1, borderColor: C.bordLeger, opacity: !actif ? 0.3 : pressed ? 0.6 : 1 })}>
      <Ionicons name={nom} size={16} color={danger ? C.rouge : C.texte} />
    </Pressable>
  );
}

function BoutonsLigne({ i, n, onChange }: { i: number; n: number; onChange: (action: 'monter' | 'descendre' | 'supprimer') => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      <Icone nom="arrow-up" libelle="Monter" actif={i > 0} onPress={() => onChange('monter')} />
      <Icone nom="arrow-down" libelle="Descendre" actif={i < n - 1} onPress={() => onChange('descendre')} />
      <Icone nom="trash-outline" libelle="Supprimer" danger onPress={() => onChange('supprimer')} />
    </View>
  );
}

function Ajouter({ texte, onPress }: { texte: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: C.bord, opacity: pressed ? 0.6 : 1 })}>
      <Ionicons name="add" size={16} color={C.or} />
      <Text style={{ color: C.orClair, fontFamily: F.texteMoyen, fontSize: 13 }}>{texte}</Text>
    </Pressable>
  );
}

/** Photo : choisie dans le téléphone, envoyée tout de suite, puis son adresse est gardée dans le contenu. */
function ChampImage({ libelle, valeur, onChange }: { libelle: string; valeur: string; onChange: (v: string) => void }) {
  const { envoi, executer } = useActionAdmin();
  async function envoyer(f: FichierLocal) {
    const formulaire = new FormData();
    joindre(formulaire, 'file', f);
    await executer<{ success: boolean; url?: string; error?: string }>('admin/contenu-image', { formulaire }, { succes: (r) => r.url && onChange(r.url) });
  }
  return (
    <View style={{ gap: 4 }}>
      <ChoixMedia libelle={libelle} apercu={urlImage(valeur)} onChoisi={envoyer} aide={envoi ? 'Envoi de la photo…' : 'Touchez pour changer la photo · 5 Mo max'} />
    </View>
  );
}

function EditeurChamp({ champ, valeur, onChange }: { champ: Champ; valeur: unknown; onChange: (v: unknown) => void }) {
  switch (champ.type) {
    case 'texte':
    case 'texteLong':
      return (
        <ChampTexte
          libelle={champ.libelle}
          aide={champ.aide}
          value={String(valeur ?? '')}
          onChangeText={onChange}
          multiline={champ.type === 'texteLong'}
          maxLength={champ.type === 'texte' ? 200 : 3000}
        />
      );
    case 'image':
      return <ChampImage libelle={champ.libelle} valeur={String(valeur ?? '')} onChange={onChange} />;
    case 'liste': {
      const liste = Array.isArray(valeur) ? (valeur as string[]) : [];
      const changer = (l: string[]) => onChange(l);
      return (
        <View style={{ gap: espace.s }}>
          <SousTitre style={{ textAlign: 'left' }}>{champ.libelle}</SousTitre>
          {liste.map((t, i) => (
            <View key={i} style={{ gap: 6 }}>
              <ChampTexte
                libelle={`${i + 1}.`}
                value={t}
                onChangeText={(v) => changer(liste.map((x, j) => (j === i ? v : x)))}
                multiline={champ.long}
                maxLength={champ.long ? 3000 : 200}
              />
              <BoutonsLigne
                i={i}
                n={liste.length}
                onChange={(a) => changer(a === 'supprimer' ? liste.filter((_, j) => j !== i) : deplacer(liste, i, a === 'monter' ? -1 : 1))}
              />
            </View>
          ))}
          <Ajouter texte="Ajouter une ligne" onPress={() => changer([...liste, ''])} />
        </View>
      );
    }
    case 'groupe':
      return <Groupe champ={champ} valeur={(valeur as Valeur) ?? {}} onChange={onChange} />;
    case 'listeGroupes': {
      const liste = Array.isArray(valeur) ? (valeur as Valeur[]) : [];
      const changer = (l: Valeur[]) => onChange(l);
      return (
        <View style={{ gap: espace.m }}>
          <SousTitre style={{ textAlign: 'left' }}>{champ.libelle}</SousTitre>
          {liste.map((el, i) => (
            <Carte key={i} style={{ gap: espace.m, backgroundColor: 'rgba(0,0,0,0.18)' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ flex: 1, color: C.orClair, fontFamily: F.texteGras, fontSize: 14 }}>
                  {champ.titreElement} {i + 1}
                </Text>
                <BoutonsLigne
                  i={i}
                  n={liste.length}
                  onChange={(a) => changer(a === 'supprimer' ? liste.filter((_, j) => j !== i) : deplacer(liste, i, a === 'monter' ? -1 : 1))}
                />
              </View>
              {champ.champs.map((c) => (
                <EditeurChamp key={c.cle} champ={c} valeur={el[c.cle]} onChange={(v) => changer(liste.map((x, j) => (j === i ? { ...x, [c.cle]: v } : x)))} />
              ))}
            </Carte>
          ))}
          <Ajouter
            texte={`Ajouter : ${champ.titreElement.toLowerCase()}`}
            onPress={() => changer([...liste, Object.fromEntries(champ.champs.map((c) => [c.cle, vide(c)]))])}
          />
        </View>
      );
    }
  }
}

function Groupe({ champ, valeur, onChange }: { champ: Extract<Champ, { type: 'groupe' }>; valeur: Valeur; onChange: (v: unknown) => void }) {
  return (
    <View style={{ gap: espace.m }}>
      <SousTitre style={{ textAlign: 'left' }}>{champ.libelle}</SousTitre>
      {champ.champs.map((c) => (
        <EditeurChamp key={c.cle} champ={c} valeur={valeur[c.cle]} onChange={(v) => onChange({ ...valeur, [c.cle]: v })} />
      ))}
    </View>
  );
}

/** Modification des textes et photos d'une page (À Propos, Candidatures, Récompenses, Galerie). */
export default function EditeurContenu() {
  const { cle } = useLocalSearchParams<{ cle: string }>();
  const { envoi, executer, confirmer } = useActionAdmin();
  const { donnees, erreur, chargement, recharger } = useDonnees<Edition>(cle ? `admin/contenus/${cle}` : null, { protege: true });
  const [saisie, setSaisie] = useState<Valeur | null>(null);
  const valeur = saisie ?? donnees?.valeur ?? null;

  if (chargement && !donnees) return <Chargement />;
  if (!donnees || !valeur) return <Ecran>{erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}</Ecran>;

  async function enregistrer() {
    await executer(`admin/contenus/${cle}/enregistrer`, { corps: { valeur } }, { retour: true });
  }

  return (
    <Ecran>
      <Stack.Screen options={{ title: donnees.titre }} />
      <Texte faible>
        Les changements apparaissent sur le site et dans l’application dès l’enregistrement. Les icônes et la mise en page restent les mêmes.
      </Texte>
      {donnees.champs.map((c) => (
        <Carte key={c.cle} style={{ gap: espace.m }}>
          <EditeurChamp champ={c} valeur={valeur[c.cle]} onChange={(v) => setSaisie({ ...valeur, [c.cle]: v })} />
        </Carte>
      ))}
      <Bouton titre="Enregistrer" variante="plein" onPress={enregistrer} chargement={envoi} />
      {donnees.modifie ? (
        <Bouton
          titre="Revenir aux textes d’origine"
          variante="danger"
          onPress={() =>
            confirmer('Textes d’origine', 'Toutes les modifications de cette page seront effacées. Continuer ?', 'Revenir', () =>
              executer(`admin/contenus/${cle}/reinitialiser`, {}, { succes: () => router.back() })
            )
          }
        />
      ) : null}
    </Ecran>
  );
}
