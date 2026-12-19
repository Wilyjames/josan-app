# planspiel:pupitre_1217

**Clé** : `read_from["planspiel:pupitre_1217"]` = "an". AUS par défaut, côté client seulement (aucune fonction serveur neuve, aucune migration).
Retour : clé absente ou différente de "an" → le Steuerpult n'est pas rendu, son morceau n'est pas téléchargé, aucune lecture de plus : l'onglet Planspiel d'hier, à l'octet (rendu).
N'agit que là où `concept:planspiel_1215` est « an » (onglet « Planspiel » de « Mein Zwilling », profils du bureau).

**Profil** : Büro-Profile mit Planspiel — Steuerpult unter der Stadt, nur lesend; Autopilot-Stufen nur für die Leitung (Geschäftsführung `chefin`, Administrator `master`). Rechte unverändert.

**Pourquoi** : ordre de la Chefin (17.12, plan 1217, fenêtre P) — « Tout doit se faire selon l'autonomie la plus élevée, sauf la paie. On doit le voir sur le Planspiel, et depuis le Planspiel régler tout le système, tout le moteur. »

**Ce que fait la clé** (lot P1, VOIR) : sous la ville, le panneau « Steuerpult des Zwillings ».
- Par domaine de la Vernetzung (verw, plan, terrain, res, komm, netz, geld, ln, projekte, notation) et pour chaque Ablauf du catalogue unique : la Stufe réglée et sa source (lecteur unique `src/lib/vernetzung/stufe.js` : ligne propre de l'Ablauf, chaîne, Selbstständigkeit du Bereich, défaut), le plafond que le code donne à ses pas (`gesteDeckel`, relevé `src/modules/planspiel1215/lesen/pupitre.gen.json` écrit par `node scripts/pupitre-1217/bauen.mjs`), ce qui tourne seul (ordres du Zwilling : Vorschlag, wartet auf Ja, Einspruchsfrist, ausgeführt, Rückgängig ; suites V7 ; trous comblés V8 ; chaîne), le signal de fin et ses destinataires.
- Les clés du moteur (Vernetzung, Ausführer, Folgen, Ketten-Regler, Ausführer et Lücken par Bereich) sont montrées telles que la carte les donne.
- Lohn : un onglet à part, « Lohn: manuell », en lecture seule ; aucun fichier de paie n'est lu (seulement le catalogue).
- Lectures (portes existantes, chacune peut tomber seule → « nicht gemessen ») : `zwilling_ablauf_stufen_lesen` (comme « Ketten », clé `vernetzung:kette_1217` AN seulement), `autopilot_stufen_lesen` (comme le Planspiel A3, Leitung seulement), `zwilling_auftraege_lesen` (`AUFTRAG_PORTEN.lesen`, clé des exécuteurs AN seulement), `steuerungRepository.verlauf(28)`.

- Purge des anciens « Modelle » v1 (ordre K8 de la Chefin, « complètement effacés ») : clé AN, l'hôte (`PlanspielTor.jsx`, `altLaden`) pose `app.ohneAlt` = la liste générée `src/lib/altWeg1217.gen.json` (`node scripts/alt-weg-1217/alt-weg.mjs`) avant de démarrer la ville ; la ville (`docs/planspiel-1215/adapter.js`, reprise dans `planspiel.gen.js` par `node scripts/planspiel-1215/app-bauen.mjs`) retire ces Abläufe des listes, des starters, du rattachement, du registre et du moteur. Clé AUS : rien chargé, rien posé, la ville d'hier.

**Ce que la clé ne fait PAS** : aucune clé du moteur allumée ou éteinte, aucune écriture au lot P1, jamais la paie.

**Bancs** : `src/modules/planspiel1215/lesen/__tests__/pupitre.test.js`, `src/modules/planspiel1215/host/pupitre/__tests__/pupitre-1217.test.jsx`, gardes `planspiel-1215-garde/*` et `host/__tests__/planspiel-1215-sicherheit.test.js`, en `TZ=UTC` et `TZ=Europe/Berlin`. Relevé : `node scripts/pupitre-1217/bauen.mjs --check`.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — Steuerpult en lecture seule. Verdict PLANSPIEL VERT après le correctif TEXTE : sans mesure, « 0 / 628 am Maximum » devient « nicht gemessen ». Le correctif est dans l'essai (fusion 9a442e6c0d, Pupitre.jsx l. 151 vérifiée). L'onglet Lohn est en lecture seule (« Lohn: manuell »), aucun fichier de paie lu ; hors R3.
**À allumer avec** : rien d'obligatoire ; elle porte `planspiel:pupitre_regeln_1217`, `_motor_1217`, `_stopp_1217`, `planspiel:pupitre_probe_1218`. N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'planspiel:pupitre_1217' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Paie jamais réglée ; le Bereich projekte est montré, pas réglé par cette clé.

## Ergänzung K-FICHES (compte 3, 19.12.2026)
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
