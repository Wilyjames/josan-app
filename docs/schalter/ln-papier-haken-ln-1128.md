# Interrupteur `ln:papier_haken_ln_1128` — le LN papier du Postfach pose la croix LN pour le LN-Management

Audit de l'application, lot LN (M3, 28.11.2026), branche `m3/app-audit-ln`, partie de cc0c183f08.

- Où : `app_config.read_from["ln:papier_haken_ln_1128"]`. `"an"` = allumé ; absente, autre valeur ou carte illisible : AUS.
- Client seul. Aucune migration, aucun droit changé au serveur.
- Lecteur : `src/modules/dateien/logic.js` (`lnPlanMarkeSetzen`), appelé par le Baustellen-Postfach (dépôt LN simple et LN papier multiple).

## Le défaut
Au Baustellen-Postfach, le dépôt papier du LN-Management (`lnPapierMehrfachAblegen` : `lnHochladen` puis `alsErhalten`) rend le LN accepté (`st: "whatsapp"`), mais la croix LN du plan n'est posée que si la garde `plan` laisse passer. Le profil `lnb` n'a pas `plan` : aucune croix. L'écran 07, lui, pose la croix pour ce même profil (`akzeptieren`, `lnSelbstHochladen` : colonne `ln_nr`, permise au serveur).
Conséquence, sous `db:pflichten = ein` (prod) : le serveur (R9, `trg_05_db_pflichten_re_ln`) refuse toute RE d'un jour sans croix LN. « Rechnung zuordnen » de la box retombe alors en « Rechnung nicht zugeordnet — der Plan wurde nicht gespeichert: db:pflichten R9: RE ohne LN ». Le contrôle client (R9-b) laisse passer, puisque le LN est accepté : seul le plan dit non.
Mesuré en prod (lecture seule, 28.11.2026) : 4 LN `whatsapp` déposés au Postfach (semaine 16.11-22.11.26), sans croix LN.

## AUS (défaut, livré ainsi)
La garde d'hier, octet pour octet : croix posée seulement pour qui écrit `plan` (master, chefin, einsatzleiter).

## AN
La croix passe aussi pour qui écrit le domaine `ln` (garde `torWache("ln")`, surcharge des Stammdaten comprise), donc pour le LN-Management. Le Teamleiter (ni `plan` ni `ln`) ne pose toujours rien (P016-F5 inchangé).
Les LN déjà déposés sans croix ne sont pas repris : ce n'est pas rétroactif.

## Bancs
- `src/__tests__/app-audit-ln/ln-papier-haken-r9-pglite.test.js` (serveur, droits de production) : RE sans croix refusée (R9) ; croix LN posée par lnb acceptée ; RE avec croix acceptée.
- `src/__tests__/app-audit-ln/ln-papier-haken-postfach.test.js` : rouge avant (1/5), vert après (5/5).

## Retour arrière
Retirer la valeur : `update public.app_config set value = value - 'ln:papier_haken_ln_1128' where key = 'read_from';`. Allumage par le coordinateur seulement, staging d'abord.
