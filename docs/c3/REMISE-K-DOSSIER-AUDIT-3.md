# REMISE — K-DOSSIER-AUDIT-3 (compte 3, 19.12.2026, 14:4xZ)

Fenêtre K-DOSSIER-AUDIT-3 rendue (contexte saturé ; ordre n°18 de COORD3 : « tu rends la main »).

## État
- Branche `c3/dossier-audit-3-1219` @ 0768c29bff (+ ce commit de remise), base = PROD **ancienne** 96a863913d.
- Clé AUS `fix:dossier_audit_3_1219`, fiche `docs/schalter/fix-dossier-audit-3-1219.md`, lecteur `src/lib/dossierAudit3_1219.js`.
- Corrigés sous la clé (lignes complétées, 0 ajoutée) : `chat/components/DispoPosteingang.jsx`, `datencenter/components/DatencenterDossiers.jsx`
  (+ prop dans `DatencenterView.jsx`), `ln/components/LnDossier.jsx`, `dispoteam/komm/KommTeam.jsx` (Kontakte).
- Audité sans changement : `smart/components/DossierSchirm.jsx`. NON corrigé : `chat/components/DispoChatFaeden.jsx` (garde
  ma-chat-sprache-ui ⑥, non affaiblie). Non couverts : Stammdaten (clé déclarée dans un fichier de paie), « Keine Chats » archive.
- Bancs : `src/__tests__/c3-dossier-audit-3-1219/dossier-audit-3-aus-1219.test.jsx` et `dossier-audit-3-1219.test.jsx`.

## Ce qui N'EST PAS valable (à refaire)
1. **Wache** : tous les bancs ont tourné sous la wache de C (début de nom) ET avec la config d'attrape
   `scripts/paie-attrappe/vitest.config.mjs` (interdite depuis 13:13Z) → aucun vert n'est prouvé. Relancer sous la wache
   STRICTE locale journalisée (règles 13:08Z, 13:18Z, 13:20Z, 13:22Z, 13:27Z), sans attrape ; grep 13:58Z avant chaque banc.
   Un banc qui ne se charge pas sans l'attrape = NON PROUVÉ (probable pour KommTeam/LnDossier/DispoPosteingang : leurs
   imports atteignent la paie).
2. **Octet AUS** : la fixture `dossier-audit-3-aus-1219.json` est une empreinte figée sur 96a863913d = BASIS déguisée (interdit
   13:24Z/13:35Z). Remplacer par un rendu « avant » calculé au moment du test : `vi.mock` identité de
   `src/lib/dossierAudit3_1219.js` (leerText → texte d'hier, auditQuellen → null, dossierAudit3An → false) comparé au rendu clé
   absente/aus/AN/ja/true/vide ; contre-épreuve clé « an » + panne → Datencenter et Posteingang changent.
3. **fichenIndex.json** : régénéré à 12:2xZ avec la version 6389f71fe3 (interdite à ce moment). Après les fusions, régénérer
   avec la version 2c01fd6ff6 (ordre n°27) ; schalterManifest : « à régénérer (scripts C) ».

## Reste demandé par COORD3 (14:34Z)
- Fusionner (merge --no-edit, pas de rebase) la prod **1aa1542ff2**, puis l'essai **de552e4534** (contient la garde C 2c01fd6ff6).
- Ordre n°28 : `dossier-audit-1219` ④ ROUGE sur l'essai (MaHeute.jsx, ligne attendue `const n = tage.reduce… ohneId`) — corriger
  sans affaiblir : une ligne attendue qui n'existe plus sort de la liste, avec sa justification.
- pilot-173-174 si présent ; ligne de la fiche dans `src/modules/v2/pilot/plan.js` si elle y manque.
- lot_fini (clé fix:dossier_audit_3_1219) sur le sha final ; push ; sha → COORD3 ; A9 relira.
- NOUVEAU LOT P2 « Schichten prüfen » (c3/schichten-pruefen-1219, sur la tête de l'essai) : **non commencé**.

## Déclarations (faites à COORD3, 14:3xZ)
- 12:01Z : `grep -r src/lib/*.js` hors pathspec a ouvert `src/lib/lohnsaetze.js` (1 ligne affichée, valeur non utilisée).
- zwilling-fichen-index.mjs (6389f71fe3) : ~12:18-12:22Z, 4 lancements (et 4 dans le lot WARUM, ~11:15-11:31Z).
- messung-schalter-manifest.mjs : 3 lancements dans le lot WARUM (~11:15-11:31Z), 0 ici.
- Config d'attrape : tous les bancs des deux lots (~360 passes ici, 12:20Z-14:30Z).
- PGlite : hotfix-profil-1213-transversal-pglite.test.js, 2 passes (~13:00Z) dans la série des 192 voisins.
- Build vite factice : 2 fois, sans wache.
