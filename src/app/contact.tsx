import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';

import { CarteTitree, EnTetePage, Reseaux, type NomIcone } from '@/components/miss-we';
import { Bouton, C, Champ, Ecran, F, Texte, espace } from '@/components/ui';
import { appelApi } from '@/lib/api';
import { CONTACT } from '@/lib/contenu';

function Coordonnee({ icone, titre, valeur, onPress }: { icone: NomIcone; titre: string; valeur: string; onPress?: () => void }) {
  return (
    <Pressable disabled={!onPress} onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', gap: espace.m, alignItems: 'center', opacity: pressed ? 0.6 : 1 })}>
      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(191,149,63,0.12)', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icone} size={20} color={C.or} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 19 }}>{titre}</Text>
        <Text selectable style={{ color: C.texte2, fontFamily: F.texte, fontSize: 14 }}>
          {valeur}
        </Text>
      </View>
    </Pressable>
  );
}

const VIDE = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const [f, setF] = useState(VIDE);
  const [envoi, setEnvoi] = useState(false);
  const [retour, setRetour] = useState<{ ok: boolean; texte: string } | null>(null);
  const maj = (k: keyof typeof VIDE) => (v: string) => setF((x) => ({ ...x, [k]: v }));

  async function envoyer() {
    setRetour(null);
    if (!f.name.trim() || !f.email.trim() || !f.subject.trim() || !f.message.trim()) return setRetour({ ok: false, texte: 'Merci de remplir tous les champs.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setRetour({ ok: false, texte: 'Adresse email invalide.' });
    setEnvoi(true);
    try {
      const r = await appelApi<{ success: boolean; error?: string; message?: string }>('contact', { corps: f });
      if (!r.success) throw new Error(r.error || r.message || 'Envoi impossible.');
      setRetour({ ok: true, texte: 'Message envoyé ! Nous vous recontacterons sous 24 à 48 heures.' });
      setF(VIDE);
    } catch (e) {
      setRetour({ ok: false, texte: e instanceof Error ? e.message : 'Envoi impossible.' });
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <Ecran>
      <EnTetePage titre="Contactez-nous" texte="Une question, une suggestion ou une demande de partenariat ? Notre équipe est à votre écoute." />
      <CarteTitree titre="Nos Coordonnées">
        <Coordonnee icone="mail-outline" titre="Email" valeur={CONTACT.email} onPress={() => Linking.openURL(`mailto:${CONTACT.email}`)} />
        <Coordonnee icone="call-outline" titre="Téléphone" valeur={CONTACT.telephone} onPress={() => Linking.openURL(`tel:${CONTACT.telephone.replace(/\s/g, '')}`)} />
        <Coordonnee icone="location-outline" titre="Bureau" valeur={CONTACT.bureau} />
        <Text style={{ color: C.texte, fontFamily: F.titre, fontSize: 19 }}>Suivez-nous</Text>
        <Reseaux avecOtelix />
      </CarteTitree>
      <CarteTitree titre="Envoyez un message">
        <Texte faible style={{ fontSize: 14 }}>
          Remplissez le formulaire ci-dessous et nous vous recontacterons sous 24 à 48 heures.
        </Texte>
        <Champ libelle="Nom complet" value={f.name} onChangeText={maj('name')} placeholder="Ex: Jean Koffi" autoComplete="name" maxLength={100} />
        <Champ libelle="Adresse email" value={f.email} onChangeText={maj('email')} placeholder="vous@exemple.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" maxLength={150} />
        <Champ libelle="Sujet" value={f.subject} onChangeText={maj('subject')} placeholder="Ex: Devenir partenaire" maxLength={150} />
        <Champ libelle="Message" value={f.message} onChangeText={maj('message')} placeholder="Votre message…" multiline maxLength={3000} />
        {retour ? <Texte style={{ color: retour.ok ? C.vert : C.rouge }}>{retour.texte}</Texte> : null}
        <Bouton titre="Envoyer le message" variante="plein" onPress={envoyer} chargement={envoi} />
      </CarteTitree>
    </Ecran>
  );
}
