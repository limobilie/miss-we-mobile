// Publie une mise à jour à distance de l'application (EAS Update) : les téléphones qui ont
// l'APK la reçoivent sans rien réinstaller.
//
//   npm run mise-a-jour -- "Ce qui change"
//
// L'adresse du site est forcée sur le site EN LIGNE : sans cela, la mise à jour reprendrait
// l'adresse Wi-Fi de l'ordinateur écrite dans .env, inaccessible depuis les autres téléphones.
//
// Rappel : une mise à jour ne contient que le code JavaScript et les images. Si un module
// natif a été ajouté (npx expo install …), changez "version" dans app.json et refaites un APK.
import { spawnSync } from "node:child_process";

const SITE = "https://www.misswe.ci";
const message = process.argv.slice(2).join(" ").trim();
if (!message) {
  console.error('Indiquez ce qui change, par exemple : npm run mise-a-jour -- "Correction de la page Agenda"');
  process.exit(1);
}

// Sous Windows la commande passe par cmd.exe : le message doit être entre guillemets,
// sinon chaque mot devient un argument séparé (« Unexpected arguments »).
const argument = (texte) => (process.platform === "win32" ? `"${texte.replace(/["%^&|<>]/g, " ")}"` : texte);

const canal = process.env.CANAL || "preview"; // « preview » = les APK installés ; « production » = Play Store
console.log(`Publication sur le canal « ${canal} » avec le site ${SITE}…`);

const r = spawnSync(
  "npx",
  ["eas-cli@latest", "update", "--channel", canal, "--environment", canal, "--platform", "android", "--message", argument(message)],
  { stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, EXPO_PUBLIC_API_URL: SITE } }
);
process.exit(r.status ?? 1);
