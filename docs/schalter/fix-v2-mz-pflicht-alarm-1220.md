# fix:v2_mz_pflicht_alarm_1220 — Heute zuerst : ein dringender Pflicht-Alarm bleibt vorne, trotz der Grenze von 3

**Clé** : `read_from["fix:v2_mz_pflicht_alarm_1220"] = "an"` — livrée **AUS**. Clé `fix:` : aucune ligne dans `plan.js`.
Lue par le client seulement : `src/modules/v2/audit104/pflichtAlarm.js` (`v2MzPflichtAlarmAn`, `mitPflichtAlarm`), appelée par
`HeuteZuerst.jsx` sur le premier écran que calcule `ersterSchirm` (`erster.js` et `schalter.js` restent à l'octet). N'agit que dans le bloc « Heute zuerst », donc seulement avec `concept:v2_audit_10_4_1219` AN
(et `concept:v2_ecran_mz_1217` AN) ; règle : aucune clé V2 AN sans `concept:v2_echte_daten_1217` AN.

**Profil** : alle Büro-Profile mit „Mein digitaler Zwilling“ (Geschäftsführung, Administrator, Teamleitung, Einsatzleitung,
Verwaltung, Disposition …). Jeder sieht nur seine eigenen Signale (die Lesung `tagesbericht_mein_zwilling_lesen` gibt nur die
Signale seiner Funktionen). Kein neues Recht. Ein Mitarbeiter sieht weiterhin nur sich selbst, kein Planspiel.

**Retour** : concept V2 §10.4 (l. 789) — « Une alerte obligatoire urgente conserve sa priorité indépendamment de cette limite
d'affichage » ; relevé `docs/plan-1217/audit/RESTE-CONCEPT-1220.tsv` (partie A, §10.4, l.789, « pas codé ») ; AUDIT-10-4 E-6.

**Pourquoi** : « Heute zuerst » montre au plus 3 actions (`PRIO_MAX`). Les étapes, ordres et actions V2 urgents gardaient déjà
leur place, mais les alertes (« Meine Signale ») n'entraient jamais dans ce calcul : une alerte obligatoire urgente pouvait
rester cachée sous la limite.

## Ce que fait la clé
- AN : `pflichtAlarme(daten, heute)` (`pflichtAlarm.js`) lit `daten.signale` (la réponse de l'écran). Une alerte dont `pflicht === true`
  entre dans la liste « Meine Aufgaben » comme « Pflicht-Alarm » (nom de la fonction, « Frist TT.MM.JJJJ », Ergebnis
  « Alarm bearbeitet », ancre `mein-zwilling.signale`). Si son échéance est passée ou aujourd'hui, elle est **urgente** : triée
  AVANT tout le reste et toujours gardée dans la tête, même devant 3 éléments ou plus ; elle ne disparaît jamais à cause de la
  limite. Une obligatoire non urgente reste comptée (« Weitere »). Une alerte non obligatoire ne change rien.
- AN : `pflichtEinordnen` range ces alertes dans la tête déjà calculée (exact : la tête de `erster.js` est le début de sa liste
  triée, les éléments cachés viennent après) ; « Weitere », la phrase, le bouton et « Wo werde ich gebraucht? » suivent la règle
  de `erster.js`. L'alerte se lit « dringend · Pflicht-Alarm » (ou « überfällig · Pflicht-Alarm »).
- AN : une ligne « Pflicht-Alarme: … » dit ce qui a été lu (bloc d'hier : à la suite de la ligne de lecture `data-v2hz="liste"` ;
  bloc SUITE : sa ligne `data-v2hz="pflicht"`) : nombre, « keine », ou **« nicht gelesen »** :
  - `signale` absent, lecture tombée → « Pflicht-Alarme: nicht gelesen » ;
  - une alerte sans `pflicht` booléen → « nicht gelesen (Pflicht) » : rien n'est deviné, elle n'entre pas dans la liste ;
  - une obligatoire sans `frist` → « nicht gelesen (Frist) », listée avec « Frist: nicht gelesen », jamais urgente.
- **État réel aujourd'hui** : la lecture serveur (`20261208021500_zwilling_mein_profil_schritte.sql`, bloc ④) ne rend que `typ`,
  `funktion_id`, `funktion`. Avec la clé AN, l'écran écrit donc « Pflicht-Alarme: nicht gelesen (Pflicht) » et la tête est celle
  d'hier. La règle agira dès que la lecture portera `pflicht` et `frist` (BESOIN ci-dessous, migration écrite par COORD2 seulement).
- Aucun code technique (`typ`, `funktion_id`) à l'écran. Aucune écriture, aucun réseau, aucune paie, aucun motif d'absence.

## BESOIN (lecture serveur, migration par COORD2 seulement)
`tagesbericht_mein_zwilling_lesen()` bloc ④ : ajouter à chaque signal `pflicht` (booléen, alerte obligatoire) et `frist`
(date `YYYY-MM-DD`, échéance de l'alerte active). `tagesbericht_signale` (typ, funktion_id, thema_id, aktiv) ne porte aujourd'hui
ni l'un ni l'autre : la source de ces deux valeurs est à décider (table ou règle), elle n'existe pas dans la base.

## Empfehlung: an
Avec `concept:v2_audit_10_4_1219` (déjà AN) : sans danger aujourd'hui (seule la ligne « Pflicht-Alarme: nicht gelesen (Pflicht) »
s'ajoute), et la règle du concept est en place pour le jour où la lecture porte les deux champs.

## Rückweg
Remettre la clé à « aus » (ou la retirer) : `mitPflichtAlarm` rend l'objet reçu de `ersterSchirm` (même référence), ne lit pas
`signale` → « Heute zuerst » identique à l'octet (la ligne `data-v2hz="pflicht"` n'existe que si `pflichtText` est posé). Rien n'est écrit en base : rien à défaire.

## À allumer avec
`concept:v2_echte_daten_1217`, `concept:v2_ecran_mz_1217`, `concept:v2_audit_10_4_1219` (tous trois déjà AN en prod). Fonctionne
avec ou sans `concept:v2_audit_10_4_suite_1219` (les deux blocs rendent la ligne et l'alerte).

## Fichiers
- `src/modules/v2/audit104/pflichtAlarm.js` (neuf) — clé, `pflichtAlarme`, `pflichtEinordnen`, `mitPflichtAlarm`.
- `src/modules/v2/audit104/HeuteZuerst.jsx` — 4 compléments EN LIGNE (même nombre de lignes) : l'import, les 2 calculs du schirm
  enveloppés par `mitPflichtAlarm`, la ligne « Pflicht-Alarme » du bloc SUITE ; une seule ligne de la version du compte 1 change
  (garde `audit-10-4-suite` : ≤ 2).
- `src/__tests__/c3-mz01-1219/_mz01Komplemente.js` — ces 4 compléments ajoutés à la liste fermée `HZ_KOMPLEMENTE` (à la fin).
- `erster.js`, `schalter.js` : inchangés (= f66f78b5fa, garde `mz-audit104-1218`). Aucun fichier épinglé, aucune migration.

## Bancs
`src/modules/v2/audit104/__tests__/pflicht-alarm-1220.test.jsx` (UTC et Europe/Berlin, sous `scripts/bank-wache.mjs`) :
① AUS à l'octet (référence = clé absente, calculée dans le même processus ; « aus », « AN », true, "", « ein », carte
illisible ; bloc d'hier et bloc SUITE ; identité de l'enveloppe éteinte, `toBe`) ; ② AN : alerte du jour en tête devant
7 éléments, jamais coupée, rien ne disparaît ; ③ forme réelle de la lecture → « nicht gelesen » ; ④ aucun code technique à
l'écran, dates TT.MM.JJJJ, aucune lecture appelée au rendu. Plus les bancs qui gardent ces fichiers (mz01-komplemente,
audit-10-4-suite, mz-audit104-1218 …), relancés dans les 2 fuseaux. Données inventées pour le banc seulement.

## Standardwerte
| Valeur | Défaut | Source |
|---|---|---|
| Limite de la tête | 3 (`PRIO_MAX`, inchangée) | concept §10.4 « jusqu'à trois actions » |
| Alerte urgente | obligatoire ET échéance passée ou aujourd'hui | même règle que les étapes et ordres de `erster.js` (`zugewiesen`) |
| Tri | l'alerte obligatoire urgente d'abord, puis le tri de `erster.js` (copie exacte de `ordnen`) | `erster.js` |
| `pflicht` / `frist` absents | « nicht gelesen », jamais devinés | règle « rien d'inventé » |

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.

**Hinweis** : `fichenIndex.json` et `schalterManifest.json` à régénérer au train (scripts C) ; non touchés ici.
