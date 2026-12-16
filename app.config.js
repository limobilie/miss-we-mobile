// Complète app.json. Le fichier Firebase « google-services.json » (notifications Android)
// n'est ajouté que s'il est présent : sans lui, l'appli se fabrique quand même, mais
// le téléphone ne peut pas recevoir de notifications.
const fs = require('fs');
const path = require('path');

module.exports = ({ config }) => {
  if (fs.existsSync(path.join(__dirname, 'google-services.json'))) {
    config.android = { ...config.android, googleServicesFile: './google-services.json' };
  }
  return config;
};
