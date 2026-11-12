# Mission I2 — INTÉGRATEUR LN / MATERIAL / VERWALTUNG : E3 (update 11), F1 (update 12) et W7 (Wortlaut 259) entrent dans App.jsx

Tu es INTÉGRATEUR : tu as le droit d'éditer src/legacy/App.jsx. Tête de départ : v2-socle e21fc26c (E3, F1, W7 y sont fusionnés, modules livrés et verts, rien n'est câblé dans App.jsx).

Lis d'abord, en entier : docs/AUTOPILOT/PHASE-E/RAPPORT-E3.md, docs/AUTOPILOT/PHASE-F/RAPPORT-F1.md (sections « API », « Ce qui reste ouvert »), docs/AUTOPILOT/PHASE-W/RAPPORT-W7-30-09.md (compilé par l'intégrateur : l'agent W7 a été coupé avant son rapport ; lis donc aussi les en-têtes de src/lib/funktionsliste.js, src/modules/verwaltung/funktionenRepository.js, src/modules/verwaltung/components/FunktionsListe.jsx) ; puis les clauses 219 (updates 11 et 12), 259, 264 (« l'Einsatzleiter a accès à tout ce qui concerne le matériel », posée : la vue « material » est dans son menu depuis e21fc26c) et 372 dans docs/ANFORDERUNGEN-WORTLAUT.md.

## Ce que tu livres

E3 (LN unifié + LN-Dossier) :
1. `LnDossier.jsx` est monté là où le rapport le dit (lignes 4492–4494 d'origine, à retrouver par leur contenu) ; `LnManagementView` reçoit et rend la prop `dossier` à côté de `klassisch` (une dizaine de lignes, dans le module ln : autorisé) ; le lien « Im Dossier öffnen » de Klassisch, sa clé en cinq langues.
2. Les SEPT écritures à fermer et les sept boutons à griser (avec motif, S38) dans l'onglet Klassisch ; la ligne 10686 d'origine à supprimer — tout nommé dans le rapport E3.
3. Le rapprochement facture lit `rechnungRepository` (branchement à poser : le dossier dit « nicht gemessen » tant qu'il manque — après toi il mesure).
4. Le délai contractuel (`fristTage`) n'a pas de source : DÉCISION de le propriétaire (un champ des Kunden-Stammdaten ?) → `offen`, tu ne devines rien.

F1 (Material et Material-QR, une seule source) :
5. `MaterialLageVerbrauch` entre dans `MaterialView` comme SIXIÈME segment « verbrauch » entre `bestand` et `verfolgung`, exactement comme le rapport F1 le décrit (l. 429 `faul(...)`, l. 11781–11787 la barre `seg2`, après l. 11929 le bloc, `useMemo` sur `[week,wi,mat.bewegungen,mat.verbrauch]`, `bedarf`, `bewegungen`, `verbrauchZeilen`, `schicht`, `storniert`, `lesen={!kannMaterial}`, `sperrGrund`, `onVerbrauchBuchen`, `onVerbrauchZuruecknehmen`) ; les numéros de ligne ont bougé depuis : retrouve les lignes par leur CONTENU.
6. La proposition 4A du rapport F1 (les deux entrées de menu « Material » et « Material-QR » qui rendent le même composant) est une décision de menu (n°60 : menus sacrés) → `offen`, tu ne touches pas au menu.
7. La contradiction du LN (le fait confirmé ne descend pas une quantité, `mengeAmTag`) : arbitrage à le propriétaire → `offen`.

W7 (tous les Mitarbeiter classés par fonction) :
8. `FunktionsListe.jsx` est monté dans la Verwaltung / les Stammdaten (là où la liste des Mitarbeiter vit), avec la porte `funktionenBestaetigen` de `funktionenRepository.js` ; les profils qui la voient sont ceux qui voient les Stammdaten des Mitarbeiter (lis `DISPO_ALLOW` dans src/lib/roles.js : ne donne aucun droit neuf, pose la vue dans les menus qui ont déjà les Stammdaten, et nomme-le).
9. La CELLULE du plan (les noms qualifiés d'abord, `namenVorschlaege(sd, text, { funktion })` de src/modules/einsatzsteuerung/namen.js) : NE LA TOUCHE PAS — c'est la mission W5 (l'intégrateur de la planification) qui tient cette région d'App.jsx. Nomme dans `api` ce qu'elle devra appeler.

Vérification : bancs de src/modules/ln, src/modules/material, src/modules/verwaltung, src/modules/einsatzsteuerung/__tests__/w7-* et w3-*, les bancs de source qui épinglent App.jsx (S01, n423, rezepte-dokumentation ⑫, u5 ⑥, p2.phasec-anker — s'ils rougissent, étends-les honnêtement, jamais affaiblir), interaktion.notif-cibles et notif-ziele-existent (les cibles de notification doivent rester ouvrables), i18n ×5, S38, Gate Sweep `--rot` à zéro, `npx eslint`, `npx vite build`. RAM courte : bancs ciblés.

RAPPORT (retour structuré) : branche, sha, fichiers, bancs, api (chaque ligne d'App.jsx changée, numéro, avant/après ; ce que W5 devra appeler pour la cellule), offen (décisions pour le propriétaire), resume.

Règles : arbre séparé, jamais `git push` ; aucune donnée personnelle ; les gardes existants ne s'affaiblissent jamais ; `x || {}` interdit, `null ≠ []` ; commits fréquents, WIP nommé « à reprendre, pas à refaire » si une limite approche. La mission I1 édite App.jsx en même temps dans les régions Lohn / Zeiterfassung / Koordination : reste dans LN, Material, Verwaltung, et n'y reformate rien.
