# Interrupteur `planung:zutun_abgelehnt` (T44, 41 P44 — part « statusVon »)

`PlanungsPanel` sait depuis le train 41 compter les Schichten REFUSÉES dans « Zu tun » (`abgelehnteDerWoche`, `sollZuTun.js`), mais l'hôte ne lui passait pas `statusVon` : les 12 lignes d'`App.jsx` du dépôt `travail/M4/lignes/T41/P44.txt` n'étaient pas posées (0/12). La ligne 11322 l'est maintenant.

- Où : `app_config.read_from["planung:zutun_abgelehnt"]`. `"an"` = allumé ; absente ou toute autre valeur : AUS.
- Client seul. Aucune migration, aucun droit, aucune écriture.
- Porte unique : `abgelehnteDerWoche` (`src/modules/einsatzsteuerung/sollZuTun.js`), lue dans un `try`.

## AUS (défaut, livré ainsi)
`abgelehnteDerWoche` rend la liste vide — exactement ce qu'elle rendait, puisque personne ne lui passait `statusVon`. Le compteur de « Zu tun » affiche le même nombre qu'aujourd'hui et le panneau dit encore « nichts offen ». La clé est lue dans un `try` : si la carte est illisible, on reste AUS.

## AN
« Zu tun » compte AUSSI les Schichten refusées de la semaine et propose le remplacement (Wortlaut 378). Le nombre affiché change : c'est pour cela que la clé existe.

## Pourquoi la clé est chez le CONSOMMATEUR et pas dans la ligne d'App.jsx
La ligne 11322 est posée telle que M4 l'a préparée (remplacement seul, 0 insertion, 22520 lignes avant et après). Mettre la clé dans `abgelehnteDerWoche` garde `App.jsx` au mot près du dépôt de lignes et met la décision là où la fiche la demandait (`src/modules/einsatzsteuerung/`).

## Allumage / retour arrière
`read_from["planung:zutun_abgelehnt"] = "an"`, staging d'abord. Retour : retirer la clé.

## Banc
`src/modules/einsatzsteuerung/__tests__/ba02-abgelehnt-ersatz-zutun.test.jsx` — les essais d'origine décrivent la position ALLUMÉE, quatre essais neufs tiennent la position ÉTEINTE (clé absente, autre valeur, le panneau qui dit encore « nichts offen »).

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „plan“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5724` (`view==="plan"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
