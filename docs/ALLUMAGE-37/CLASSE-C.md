# Train 37 · Classe C — qui perd quoi

M3.allumage37, 13.11.2026. Base `a/train37-1113` @09ec1b0b4c. Source : les fiches `docs/schalter/*.md`.
Plan complet : `docs/ALLUMAGE-37/LOTS-37.json` (lots C1 et C2, puis D_attente).
Rien n'est allumé ici. M1 allume, **staging d'abord**, sonde avant et après, retour immédiat si écart.

Une clé de classe C **retire** un geste ou une vue. Pour chacune : la valeur EIN exacte, qui perd, ce qui reste.

## Lot C1 — plan et paie

| nr | clé = EIN | qui perd quoi | ce qui reste | fiche |
|---|---|---|---|---|
| 320 | `plan.sperre_serveur` = `ein` | Les rôles `plan.write` (administrator, geschaeftsfuehrung, teamleiter, einsatzleiter, kraftstoff, fuhrpark, materialwirtschaft, ln_manager) perdent **un geste** : ajouter par RPC ou REST une personne gesperrt (vieux client, rejeu hors ligne, appel direct). | L'écran refuse déjà ce geste. Aucun droit de table ne change. | plan-sperre-serveur.md |
| 321 | `plansperre.je_funktion` = `ein` | Les hommes d'une fonction réglée « sperrt auch wenn fehlt », sans la pièce, deviennent **non planbar** à la prochaine écriture d'une de leurs pièces (cloche + Todo). | Ce sont ceux que l'écran « PLANSPERRE — JE FUNKTION » nomme déjà. | plan-sperre-serveur.md, plansperre-je-funktion.md |
| 322 | `lohn:abrechnung_nur_lohn` = `an` | **einsatzleiter** et **lnb** perdent l'écriture d'un décompte (`art = abrechnung`) par REST : écrire, modifier, reprendre, retirer. | L'écran n'offrait déjà pas ce geste. lohn, chefin, master, teamleiter (garde `sonder.zeit_abrechnen`) : rien ne change. | lohn-abrechnung-nur-lohn.md |
| 323 | `buero:alter_monat_sperre` = `an` | Un compte `lohn.write` qui écrit `buero_zeiten` par REST ne peut plus sortir une ligne d'un mois clos ou d'un salaire libéré sans rouvrir le mois. | C'est la règle que l'écran applique déjà. | buero-alter-monat.md |

## Lot C2 — vues et gestes

| nr | clé = EIN | qui perd quoi | ce qui reste | fiche |
|---|---|---|---|---|
| 324 | `arbeitsunfall:foto_nur_verbandbuch` = `an` | **11 profils Dispo** sur 15 perdent la lecture de la photo d'une déclaration d'accident. | La lisent : `lesen.verbandbuch` (Verwaltung, Lohn, GF, Administrator) et le MA qui déclare. Les autres fichiers ne changent pas. | arbeitsunfall-foto-nur-verbandbuch.md |
| 325 | `arbeitsunfall:unfall_ohne_fileindex` = `an` | Les 15 profils Dispo perdent la ligne de la photo d'accident dans `state:fileindex` (index commun). | Le fichier lui-même reste ; tout autre fichier (AU, LN, Beleg…) inchangé. | arbeitsunfall-unfall-ohne-fileindex.md |
| 326 | `komm:anfragen_nur_mit_recht` = `an` | **Teamleiter et QM** (vue sans écriture) perdent « LN prüfen » et « Bewerten » dans les Anfragen (Mitteilungen-Zentrale, Team › Anfragen). | Les écrans LN et Stellungnahme restent lisibles. Aucune donnée, aucun droit serveur ne change. | komm-anfragen-nur-mit-recht.md |
| 327 | `notation:bewertet_schliesst` = `an` | Le **Mitarbeiter** perd le champ de réponse d'une affaire **déjà jugée** pour lui. | La porte `stellungnahmeAntworten` ne change pas. Décision du propriétaire 05:00Z. | notation-bewertet-schliesst.md |
| 328 | `todo:team_person_allein` = `an` | Les **collègues du même rôle** perdent la tâche nommée pour une autre personne dans « Meine » / TodoEcke, et son « Erledigt ». | « Alle Aufgaben » ne change pas. La personne nommée, le poseur et la GF ne perdent rien. Décision 05:00Z. | todo-team-person-allein.md |
| 329 | `todo:fremde_abteilung_sperre` = `an` | Un profil Dispo **étranger** à la tâche perd « Starten », « Blockieren » et le retour à « Offen ». | Le porteur, le poseur et GF / Administrator (`sonder.koordination_ueber`) ne perdent rien. | todo-fremde-abteilung-sperre.md |

## En D, mais de nature C (à décider avant)

| nr | clé = EIN | qui perd quoi | ce qui bloque | fiche |
|---|---|---|---|---|
| 330 | `db:pflichten` = `ein` | R9 : plus de RE (rechnung_nr) d'un jour sans LN de ce jour (bouton grisé avec motif). R10 : journal en chaîne, ajout seul. R16 : accès « Prüfer » encadré. | Une seule clé pour trois paquets et quatre migrations ; comptage « Vor EIN zählen » de la fiche (Q4) et décision d'A. | db-pflichten.md |
| 331 | `verlauf:antraege_wie_bildschirm` = `an` | Les profils qui voyaient au Verlauf des Anträge masqués à l'écran perdent cette vue (masque comme l'écran). | Migration 418650, puis la porte c15 `e21_02` scharf, puis la clé, puis `anwenden()`. | verlauf-antraege-wie-bildschirm.md |

## Rappels

- Aucune clé C du 37 n'est au registre des INTERDITS.
- Retour : `zurueck_sql` de chaque clé, dans l'ordre inverse.
- Les nr suivent `LOTS-37.json`.
