# zwilling:ablaeufe_neu_1214 — l'onglet « Abläufe » devient « Entscheidungen & Abläufe » (HF-TEXTE, 14.12.2026)

Mission DOK (14.12, 11:59Z), d'après l'inventaire d'AUTO-TERRAIN (bus be21732483, `travail/AUTO-TERRAIN/ETAT-1214.md`,
section INVENTAIRE, 19 blocs). Base POSE 2 961d6bef98. Clé client seule (pas dans ETAT-CIBLE, pas de migration, pas de RPC neuve).

## AN (« an » dans `read_from`)

Pour un profil qui atteint Regler › Übersicht › Erweitert (`eineSeiteRueckbauAn(drole)` : page unique + rückbau + menu « Regler ») :

- **(a)** « Steuern » (bloc 6) et « So entscheidet das Netz » (Stufen, bloc 7), doublés au Regler, cèdent la place à une carte
  « Einstellungen des Netzes » avec deux liens clairs :
  - « Steuerung öffnen » → Zwilling-Steuerung › Übersicht › Erweitert ;
  - « Selbstständigkeit öffnen » → Zwilling-Steuerung › Selbstständigkeit.
  Restent dans cette carte : l'Expertenansicht (même geste), « Automatik fortsetzen » et l'ancienne Pause s'ils sont là
  aujourd'hui (même bouton, même confirmation), la ligne « N neue Abläufe einstufen » et « Lohn entscheidest immer du ».
  « Was ist das hier? » est réécrit, sans « Testbetrieb ».
- **(b)** « Wartet auf dich » est regroupé par nature :
  - une proposition du Netz par sa source (`quelle`, par exemple « 24 × Tankbeleg-Mahnungen ») ;
  - un geste du moteur par son action (« 23 × Schritte abschließen », « 17 × Erinnerungen ») ;
  - une nature d'une seule carte reste une carte seule, comme hier.
  - « Alle ansehen » déplie la liste ; chaque ligne garde ses propres Ja / Nein (les mêmes gestes).
  - « Alle bestätigen » demande d'abord confirmation, puis fait EXACTEMENT ce que ferait « Ja » ligne par ligne : `annehmen` pour
    une proposition, `netz_leitung_entscheiden(ref, 'ja')` pour un geste du moteur. Une décision à la fois ; au premier refus,
    il s'arrête et dit combien restent.
  - Une nature « Lohn » ne se confirme jamais en bloc : seulement ligne par ligne.
- L'onglet et la bande du module s'appellent « Entscheidungen & Abläufe ».
- **(c)** Les renvois ouvrent vraiment l'onglet (ils tombaient sur l'onglet par défaut) : « Zu den Vorschlägen »
  (q2rest/EreignisStartKarte.jsx, `zuSchirm("tagesberichte_team","ablauf")`) et « Was wäre, wenn? — im Netz »
  (ZwillingModulBand, SIM_NETZ). `useNetzReiter` lit la cible à l'ouverture, sur `josan:modul-suchziel` et sur `popstate`.

Rien n'est caché ni perdu : un profil sans accès à Erweitert garde l'écran d'hier (sauf le nom de l'onglet et les renvois).
Le compteur de décisions reste celui de l'écran (Vorschläge + gestes du moteur). Cockpit › Entscheidungen est une autre file :
il ne contient pas les propositions du Netz (schlangeSchirme.js:1-12), donc il n'y a pas de second compteur concurrent ici.

## AUS (absente, « aus », autre valeur, carte illisible)

L'écran d'aujourd'hui, au caractère près. Les gardes d'hier sont complétées sur leur propre ligne (`cond ? <Neu/> : <div …>`),
aucune ligne n'est ajoutée à NetzCockpit.jsx ni à TagesberichteTeam.jsx.

## Fichiers

- `src/modules/zwillingRegler/ablaeufeNeu/schalter.js` : clé, regroupement, « Alle bestätigen », renvois, liens.
- `src/modules/zwillingRegler/ablaeufeNeu/AblaeufeNeu.jsx` : ReglerLinks, NaturKarte.
- `NetzCockpit.jsx` : import (l. 32), eintraege, « Was ist das hier? », la carte par nature, Steuern et Stufen.
- `TagesberichteTeam.jsx` : l. 49 (import) et l. 309/310 (nom de l'onglet).
- `q6/netzReiter.js`, `q6/simAbsicht.js`, `etape5/ZwillingModulBand.jsx` : les renvois et l'onglet du Regler à ouvrir.
- Banc : `src/modules/zwillingRegler/ablaeufeNeu/__tests__/ablaeufe-neu-1214.test.jsx` (UTC et Europe/Berlin).

## Hors de cette clé

- Le filtre « wartet » sous `zwilling:autopilot_1214` : AUTO, POSE 3.
- L'import `fehlerKlartext` de NetzVorschlaege.jsx : FUSION, POSE 2.

## Retour

`read_from["zwilling:ablaeufe_neu_1214"]` ≠ « an ».
