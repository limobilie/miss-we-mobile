import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback } from 'react';
import { Text, View } from 'react-native';

import { Bouton, C, Carte, Chargement, Chiffre, Ecran, Ligne, Message, SousTitre, Texte, espace } from '@/components/ui';
import { formatF, type StatsAdmin } from '@/lib/api';
import { usePastilles, type TypePastille } from '@/lib/pastilles';
import { useDonnees } from '@/lib/use-donnees';

const MENU: { titre: string; detail: string; href: Href; pastille?: TypePastille }[] = [
  { titre: 'Statistiques', detail: 'Classement, 7 derniers jours, activité récente', href: '/admin/statistiques' },
  { titre: 'Votes', detail: 'Confirmer ou rejeter les paiements, exporter en CSV', href: '/admin/votes', pastille: 'votes' },
  { titre: 'Dossiers de candidature', detail: 'Inscriptions reçues : réponses, photos, vidéo, dossier PDF', href: '/admin/inscriptions', pastille: 'dossiers' },
  { titre: 'Candidates', detail: 'Ajouter, modifier, masquer ou supprimer', href: '/admin/candidates' },
  { titre: 'Retraits', detail: 'Payer ou refuser les demandes des partenaires', href: '/admin/retraits', pastille: 'retraits' },
  { titre: 'Partenaires commerciaux', detail: 'Créer, modifier, activer, envoyer un lien', href: '/admin/partenaires' },
  { titre: 'Agenda', detail: 'Ajouter, modifier ou supprimer un événement', href: '/admin/agenda' },
  { titre: 'Partenaires (sponsors)', detail: 'Logos affichés sur la page Partenaires', href: '/admin/sponsors' },
  { titre: 'Médias du site', detail: 'Images et vidéos du site et de l’application', href: '/admin/medias' },
  { titre: 'Contenus des pages', detail: 'Textes et photos des pages, numéros Mobile Money du vote', href: '/admin/contenus' },
  { titre: 'Mon compte', detail: 'Mot de passe, déconnexion', href: '/admin/profil' },
];

/** Pastille rouge avec le nombre de nouveautés, comme sur l'icône de Facebook. */
function Pastille({ nombre }: { nombre: number }) {
  if (nombre <= 0) return null;
  return (
    <View
      style={{ minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, backgroundColor: '#E41E3F', alignItems: 'center', justifyContent: 'center' }}
      accessibilityLabel={`${nombre} nouveauté${nombre > 1 ? 's' : ''}`}
    >
      <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '700' }}>{nombre > 99 ? '99+' : nombre}</Text>
    </View>
  );
}

export default function AdminAccueil() {
  const { compteurs, actualiser } = usePastilles();
  // Chiffres à jour à chaque retour sur le menu
  useFocusEffect(useCallback(() => actualiser(), [actualiser]));
  const { donnees: s, erreur, chargement, actualisation, recharger } = useDonnees<StatsAdmin>('admin/stats', { protege: true });
  if (chargement && !s) return <Chargement />;

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      {erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}
      {s ? (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espace.m }}>
            <Chiffre libelle="Recettes confirmées" valeur={formatF(s.votes.revenus)} couleur={C.or} />
            <Chiffre libelle="Voix confirmées" valeur={s.votes.confirmed} />
            <Chiffre libelle="Voix aujourd’hui" valeur={s.votes.todayVotes} />
            <Chiffre libelle="Paiements en attente" valeur={s.votes.pending} couleur={s.votes.pending ? C.orange : undefined} />
          </View>
          <Carte>
            <SousTitre>Commissions partenaires</SousTitre>
            <Ligne>
              <Texte faible style={{ flex: 1 }}>Total des commissions</Texte>
              <Texte>{formatF(s.commissions.totalCommissions)}</Texte>
            </Ligne>
            <Ligne>
              <Texte faible style={{ flex: 1 }}>Déjà payé</Texte>
              <Texte>{formatF(s.commissions.payees)}</Texte>
            </Ligne>
            <Ligne>
              <Texte faible style={{ flex: 1 }}>Retraits en attente</Texte>
              <Texte style={{ color: s.commissions.enAttente ? C.orange : C.texte }}>{formatF(s.commissions.enAttente)}</Texte>
            </Ligne>
            <Ligne>
              <Texte faible style={{ flex: 1 }}>Reste dû</Texte>
              <Texte style={{ fontWeight: '700' }}>{formatF(s.commissions.restantDu)}</Texte>
            </Ligne>
          </Carte>
        </>
      ) : null}

      {MENU.map((m) => (
        <Carte key={m.titre} onPress={() => router.push(m.href)}>
          <Ligne>
            <View style={{ flex: 1, gap: 2 }}>
              <Texte style={{ fontWeight: '700' }}>{m.titre}</Texte>
              <Texte faible style={{ fontSize: 13 }}>
                {m.detail}
              </Texte>
            </View>
            {m.pastille ? <Pastille nombre={compteurs[m.pastille]} /> : null}
            <Texte style={{ color: C.or, fontSize: 22 }}>›</Texte>
          </Ligne>
        </Carte>
      ))}
      <Bouton titre="Rafraîchir" variante="secondaire" onPress={recharger} />
    </Ecran>
  );
}
