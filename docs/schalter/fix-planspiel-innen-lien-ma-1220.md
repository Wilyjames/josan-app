# fix:planspiel_innen_lien_ma_1220

**Clé** : `read_from["fix:planspiel_innen_lien_ma_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js.
**Profil** : jedes Büro-Profil mit Planspiel, das das Innere „Mitarbeiter“ öffnet und die Ansicht der Quelle hat (Tagesberichte : `berichte` + `stamm` ; Nachrichten : `msgs`). Wirkt nur mit `planspiel:innen_quellen_1218` UND `fix:planspiel_innen_quellen_1220`.
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innenQuellen1220.js#jeQuellen1220` rend `JE_QUELLEN_1220` lui-même, celui de 769ffb5d03 (même objet, même liste exacte, même lecture : banc `host/__tests__/innen-lien-ma-1220.test.js`, clé absente puis « aus »). Le `profil` que l'hôte passe désormais aux entrées (`innen.js` → `innenQuellenJe` → `f({ rechte, basis, profil })`) n'est lu que par les entrées de cette clé : sans effet quand elle est AUS (même banc).

**Pourquoi** : ordre n°91 (COORD2), BESOIN « lien compte ↔ Mitarbeiter » : l'intérieur Mitarbeiter disait « nicht gelesen » pour tagesberichte, ln et nachrichten. Relevé : `docs/plan-1217/compte3/P-INNEN-LIEN-MA.md`.

**Le lien** (existant, aucune migration) : `profiles.mitarbeiter_id`, l'id KV de la fiche (règle de l'app `lib/profil-laden.js#eigeneAkte`), lu par `admin-accounts` « list » (la lecture de l'écran Konten prüfen), réduit à `{ id, mitarbeiter_id }`.

**Ce que fait la clé** : ajoute `JE_LIEN_MA_1220.mitarbeiter` au point d'accroche :

| source | lecture (lecture seule, droit de l'écran) | écart déclaré |
|---|---|---|
| tagesberichte | `tagesberichtRepository.team(standFenster())` (RPC `tagesbericht_team`, Leitung seulement : le serveur refuse les autres) × `admin-accounts` « list » par `profiles.mitarbeiter_id` → `[{ ma, datum, status }]` ; vues « berichte » ET « stamm », et les fiches de l'hôte | fenêtre fixe de 35 jours (comme tbStand : le point d'accroche ne reçoit pas la KW) ; sans le repli par e-mail d'`eigeneAkte` (les fiches de l'hôte n'ont pas d'adresse) ; une fiche visée par deux comptes ne sort pas ; « tagesberichte_team » n'est pas dans `ansichtenVon` : « berichte » sert de garde, comme pour tbStand |
| nachrichten | `state:msgs` (le fil MA ↔ Disposition, écran « Mitteilungen » ; chaque message porte `maId`) par `sGet` → `[{ ma, profil, datum, richtung }]` ; vue « msgs », sujets du profil (`roles.js#themenVon`) | `profil` = le profil du sujet (`ln` → `lnb`, sinon le nom du sujet), pas un compte ; le sujet de la paie ne sort JAMAIS ; ni texte, ni nom, ni auteur |
| ln | NON branchée → BESOIN | le rec de `state:ln` ne porte qu'une clé de Kasten et un nom (`wer`) : voir P-INNEN-LIEN-MA.md § 3 |

Lecture refusée, tombée ou illisible → source non posée → « <source>: nicht gelesen » (jamais 0).

**Ce que la clé ne fait PAS** : aucune écriture (seuls `team()`, `admin-accounts` « list » et `sGet("state:msgs")` sont appelés — banc « le fichier »), aucune minuterie, aucune paie, aucun Projekte, aucun droit ajouté.

**Fichiers** : `src/modules/planspiel1215/host/innenQuellen1220.js` (`LIEN_MA_SCHALTER`, `lienMaAn`, `jeQuellen1220`, `JE_LIEN_MA_1220`, `kontoZuMa`, `tagesberichteFlach`, `nachrichtenFlach`) ; `innenQuellenJe.js` (le point d'accroche effectif, `profil`) ; `innen.js` (passe `profil`).
**Bancs** : `host/__tests__/innen-lien-ma-1220.test.js` ; `innen-quellen-a-1220.test.js` (liste exacte des méthodes Tagesbericht du fichier : + `team`).
**Valeurs par défaut posées** : aucune (aucune ligne écrite en base ; aucune migration).

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture.
**Rückweg** : `update public.app_config set value = value - 'fix:planspiel_innen_lien_ma_1220' where key = 'read_from';`
**Paie/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant de paie ; ni projet.
