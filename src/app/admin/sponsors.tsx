import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Switch, View } from 'react-native';

import { useActionAdmin } from '@/components/admin-ui';
import { Badge, Bouton, C, Carte, Chargement, Ecran, Ligne, Message, Texte, espace } from '@/components/ui';
import { urlImage, type SponsorAdmin } from '@/lib/api';
import { useDonnees } from '@/lib/use-donnees';

/** Sponsors (« Partenaires » affichés sur le site) : même gestion que /admin/partenaires. */
export default function AdminSponsors() {
  const { donnees, erreur, chargement, actualisation, recharger } = useDonnees<SponsorAdmin[]>('admin/sponsors', { protege: true });
  const { executer } = useActionAdmin();
  if (chargement && !donnees) return <Chargement />;

  return (
    <Ecran actualisation={actualisation} onActualiser={recharger}>
      <Bouton titre="+ Ajouter un partenaire" variante="plein" onPress={() => router.push('/admin/sponsor')} />
      {erreur ? <Message texte={erreur} erreur onReessayer={recharger} /> : null}
      {donnees?.length === 0 ? <Message texte="Aucun partenaire officiel." /> : null}
      {donnees?.map((s) => (
        <Carte key={s.id} onPress={() => router.push({ pathname: '/admin/sponsor', params: { id: s.id } })}>
          <Ligne>
            <View style={{ width: 64, height: 48, backgroundColor: '#fff', borderRadius: 8, padding: 4 }}>
              <Image source={urlImage(s.logoUrl)} style={{ flex: 1 }} contentFit="contain" />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Texte style={{ fontWeight: '700' }}>{s.nom}</Texte>
              {s.siteWeb ? <Texte faible style={{ fontSize: 12 }} >{s.siteWeb}</Texte> : null}
            </View>
            <View style={{ alignItems: 'center', gap: espace.xs }}>
              <Switch
                value={s.actif}
                onValueChange={(actif) => void executer(`admin/sponsors/${s.id}/basculer`, { corps: { actif } }, { succes: () => recharger() })}
                trackColor={{ true: C.or, false: C.carte2 }}
                thumbColor="#FFFFFF"
              />
              <Badge statut={s.actif ? 'actif' : 'inactif'} />
            </View>
          </Ligne>
        </Carte>
      ))}
    </Ecran>
  );
}
