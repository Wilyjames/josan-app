# app:installieren_menue_1223 — « App installieren » dans le menu (MA-TELEFON, 23.12.2026)

**Clé** : `read_from["app:installieren_menue_1223"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration.
Modules : `src/modules/pwa/appInstallieren.js`, `src/modules/pwa/AppInstallieren.jsx`.
**Empfehlung: an.** Décision : `docs/plan-1217/compte4/DECISIONS-1223.md`.

**Retour / Rückweg** : « aus » ou absente → le menu d'hier, et l'invitation d'origine du navigateur.

## Clé AN

- Au bureau : une ligne en bas du menu de gauche. Chez le Mitarbeiter : la dernière ligne du menu de l'avatar.
- Android et ordinateur, Chrome ou Edge : le clic ouvre l'installation du navigateur.
- iPhone et autres navigateurs : le clic déplie les étapes de l'appareil, lisibles aussi sans réseau, et un lien vers `/download/`.
- App déjà installée : pas de ligne. L'app ouverte par son icône est reconnue ; dans le navigateur, une marque locale (`josan:pwa:installiert`) le dit. Elle part quand le navigateur propose de nouveau l'installation.

## Limite

Sur iPhone, Safari ne dit jamais si l'app est déjà installée : dans Safari la ligne reste, dans l'app elle disparaît.
