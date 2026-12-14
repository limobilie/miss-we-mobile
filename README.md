# Miss Wê – application mobile

Application iPhone et Android (React Native + Expo SDK 58), avec :

- **Public** : accueil, candidates, vote (500 F = 1 voix, 2 000 F = 5, 4 500 F = 10, 13 000 F = 30), agenda, contact.
- **Espace partenaire** : solde, gains, historique, demandes de retrait, mot de passe.
- **Administration** : statistiques, validation des votes, retraits, partenaires commerciaux, candidates.

## Comment l'application lit la base de données

L'application **ne se connecte pas directement** à la base Supabase : le mot de passe de la base
serait lisible par n'importe qui dans l'application. Elle passe par l'API du site
(`web/app/api/mobile`), qui utilise la **même base** et les **mêmes contrôles** que le site.

Il faut donc que le site soit en ligne **avec cette API** pour que l'application fonctionne.

## Lancer l'application sur ton téléphone

1. Installe **Expo Go** sur ton téléphone (App Store ou Play Store).
2. Choisis le site que l'application interroge dans le fichier `.env` :
   - le site en ligne : `EXPO_PUBLIC_API_URL=https://www.misswe.ci` ;
   - ou le site sur ton ordinateur (`npm run dev` dans `web`) : l'adresse Wi-Fi de l'ordinateur,
     par exemple `EXPO_PUBLIC_API_URL=http://192.168.1.20:3000` (commande `ipconfig` pour la trouver).
     Le téléphone et l'ordinateur doivent être sur le même Wi-Fi.
3. Dans ce dossier :
   ```
   npm install
   npx expo start
   ```
4. Scanne le QR code affiché avec l'appareil photo (iPhone) ou avec Expo Go (Android).

## Commandes utiles

```
npx expo start        # lancer en développement
npx tsc --noEmit      # vérifier le code
npx expo lint         # vérifier le style
npx expo-doctor       # diagnostic du projet
```

## Publier sur les stores

Avec EAS (service d'Expo, compte gratuit) :

```
npx eas-cli@latest build --platform android   # fichier pour le Play Store
npx eas-cli@latest build --platform ios       # nécessite un compte Apple Developer
```

Identifiant de l'application : `ci.misswe.app`.
