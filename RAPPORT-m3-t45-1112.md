# RAPPORT m3/t45-1112 — T45 Page « entreprise vivante » et responsabilités (GF, Admin)

Fenêtre M3.t34-45. Base : prod origin/coord/train-ecrans-5 @bcf6e6d236 (33a).

## Fait
- Module `src/modules/kennzahlenSchirm/` : `logik.js` (appelle `auditKennzahlen` et `zustaendigkeitLesen` /
  `zustaendigkeitLuecken` / `prozessRechte` tels quels ; seul renommage : NK `wirksamkeit.{am,wirksam}`),
  `KennzahlenSchirm.jsx` (lecture seule, chefin + master seulement), `schalter.js`.
- Interrupteur PROPOSÉ `read_from["audit:kennzahlen_schirm"]` AUS : la page s'ajoute sous l'Audit-Mappe (écran
  existant). AuditMappe.jsx N'EST PAS touché (pris par m2/audit-parcours-*, a/u-app1-1111).
- Fiche `docs/schalter/audit-kennzahlen-schirm.md`. Aucune migration. Aucun fichier de A touché.
- Banc `src/modules/kennzahlenSchirm/__tests__/t45-chiffres-gleich-funktion.test.jsx` : 5/5 vert ; rouge sur la base (module absent).

## Ouvert chez A
- Branchement App.jsx : FAUTE à A.chef-uniques (ligne 5712 remplacée : `<KennzahlenSchirm drole={drole}
  schreibrechte=…/>` après `<AuditMappe …/>` dans `<div data-anker="auditmappe.tor">` ; + import statique ligne 225 ou faul).

## POINT D'ARRÊT
- Reprendre par : préparer/relire la FAUTE App.jsx de T45 (si non envoyée : patch 2 lignes comme T34), lecteurs
  d'App.jsx avec patch, `npm run build` puis `rm -rf dist`, eslint 0, RENDU WAGON à A.

## État 08:07Z
- RENDU WAGON à A : 20261112T080653Z-M3_t34-45-A-6k2s ; RENDU final à M3 : 20261112T080655Z-M3_t34-45-M3-hyvy.
- FAUTES App.jsx chez A.chef-uniques : T34 20261112T080638Z-M3_t34-45-A_chef-uniques-aan4, T45 20261112T080650Z-M3_t34-45-A_chef-uniques-onwd.
- Lecteurs App.jsx avec le patch T34 : 855/856 (seul P067-5, rouge aussi sur la base). Build 0.
- PROCHAINE ÉTAPE : attendre le VERDICT de A, puis merger le train (jamais rebase) et poser le banc de branchement.
