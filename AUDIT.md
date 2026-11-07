# AUDIT — Vorschläge de l'Einsatzsteuerung + TeamleiterBereich (LAUF 4, auditeur adverse C.aud-vorschl)

Cible : prod = `origin/coord/hotfix-accueil` @ 9af5ce11f (contient 220b6a87b). Recontrôle sur le train 24
`origin/k3/deploy-t24d` @ 8b38f205d : **les trois constats y restent ROUGES** (rien de corrigé).
Données inventées, PGlite seulement. Aucune correction (B corrige).
Exclu (déjà constaté) : Aufgabe réattribuée sans cloche = audit-notifications **A7**.

## Tableau

| # | Gravité | Où | Constat | Banc |
|---|---|---|---|---|
| T1 | **MAJEUR (droits)** | `supabase/migrations/20261031160200_c15_e18_schreibmatrix_luecken.sql:138-144` (seule garde serveur de `state:koordination` : la part `ziele`) ; `src/modules/koordination/repository.js:241-290` (todoSpeichern), `:413` (todoStatus), `:572-582` (todoOrganisation : la garde ne joue que si l'appelant NOMME `rolle`) | Les règles de l'Aufgabe (validation finale « geprueft » réservée au donneur ou à `sonder.koordination_ueber` ; organisation par la seule Abteilung porteuse ; suppression motivée) ne vivent que dans le client. Les 15 profils ont `schreiben.koordination` en prod : n'importe lequel (ex. Kraftstoff) réécrit le blob — valide une tâche que le Teamleiter a donnée à la Verwaltung, ou efface TOUTES les tâches des autres profils. La surveillance du Teamleiter/GF (Wortlaut §82, §147-149 « überwachen jusqu'à ce que tout soit fait ») repose donc sur un état que tout profil peut falsifier. | `bancs/t1-koord-pruefung-serverseitig-pglite.test.js` (2 rouges) |
| V1 | **MAJEUR (Wortlaut 157)** | `src/lib/assistent/assistCtx.js:65-76 et :96-150` (assistentCtx ne transmet aucune `zuverlaessigkeit`) ; `src/lib/planungsAssistent.js:380-383` (`notenPunkte = 0` sans elle) ; `src/legacy/App.jsx:7872` | « le vorschlag … des personnes qui ont une bonne note dans la fonction » : la note ne pèse JAMAIS dans le classement. Aucun appelant en prod (Wochenplan, écran Assistent, wochenVorschlag, wochenLots, faktenraum) ne fournit `ctx.zuverlaessigkeit` — même quand `bascheVergleich` (App.jsx:10642-10666 (bascheVergleich l.10650)) mesure une couverture suffisante (`dimensionAktiv`). Deux candidats identiques sauf la note (100 vs 40) ont le même score. De plus la note est par Mitarbeiter, jamais « dans la fonction ». | `bancs/v1-v2-vorschlag-note-naehe.test.js` (V1 : 2 rouges + 1 témoin vert : le moteur sait faire peser la note quand on la lui donne) |
| V2 | Mineur | `src/modules/einsatzsteuerung/logic.js:1484` et `:1496` (scoreBeitraege : `naehe()` par code postal) vs `src/lib/planungsAssistent.js:394` + `:725-732` (kandidatScore : `naeheStufe`, matrice mesurée d'abord) | La Begründung du candidat (planungsErklaerung → scoreBeitraege) ne lit pas la même proximité que le score : matrice 8 km (« nah », +40 dans le score) mais PLZ de régions différentes → l'écran explique « fern −8 ». `erklaerungSumme ≠ kandidatScore` (écart 48 pts), alors que le contrat (planungsErklaerung.js « elle DOIT retomber sur kandidatScore ») et n°321 l'exigent. | `bancs/v1-v2-vorschlag-note-naehe.test.js` (V2 : 1 rouge) |

**Bilan : B 0 / M 2 / m 1.** Tous OUVERTS (prod et train 24).

## Recettes

Placer les bancs : `bancs/v1-v2-*.test.js` → `src/lib/__tests__/` ; `bancs/t1-*.test.js` + `bancs/_welt.js` → `src/__tests__/aud-vorschl/`
(le décor `_welt.js` est celui de coord/audit-droits : toutes les migrations, droits de PRODUCTION `supabase/baseline/rollenrechte-produktion.json`).
`npx vitest run src/lib/__tests__/v1-v2-vorschlag-note-naehe.test.js src/__tests__/aud-vorschl/` — attendu aujourd'hui : 5 rouges, 1 vert (témoin).

- **T1** : `state:koordination` posé avec une tâche `{besitzerRolle:"verwaltung", zugewiesenVon:"teamleiter", status:"erledigt"}` ;
  session `kraftstoff` → `update app_state set value = …status:"geprueft"…` passe (aucune 42501) ; puis `todos: []` passe aussi.
  Correctif attendu (à B) : garde serveur sur la part `todos` (et `berichte`) comme pour `ziele` — au minimum : passage à
  `geprueft`/`verworfen` réservé au `zugewiesenVon`/`gesetztVon` ou à `sonder.koordination_ueber` ; suppression d'une tâche
  d'autrui refusée hors donneur/porteur/sur-droit. (Le mécanisme `kv_droits_schreibregeln` du train 24 ne couvre pas cette clé.)
- **V1** : `assistentCtx({...noten:{m1:5,m2:0}...})` → `ctx.zuverlaessigkeit === undefined` ; `kandidatScore` A = B = 0.
  Correctif attendu : construire la dimension (`zuverlaessigkeitsDimension` sur `notation.bewertungEreignisse` des candidats
  du jour, filtrés par fonction quand l'événement la porte) dans `assistentCtx`/`assistentCtxFuer` et App.jsx:7872, ce qui
  allume aussi la Begründung (scoreBeitraege lit le même champ).
- **V2** : faire lire à `scoreBeitraege` la même `naeheStufe(ctx, …)` que `kandidatScore` (l'exporter ou la déplacer).

## Lu sans constat

- Porte `darfEingeplantWerden` (logic.js:434-549) : absence (Urlaub/Krank), Schulung, « nein », documents par `maPlanbar`
  (verwaltung/logic.js:271 — Ablaufdatum `tageBis >= 0`, Prüfung « geprueft », règle `auch_fehlend`) — cohérente ; `tuerLage`
  l'applique à chaque candidat ; ventilation des verrous affichée (App.jsx ~10680).
- `qualifikationFuer` / `SCHEIN_GEWICHT` (titre expiré −500, manquant −400, nachgereiht et nommé).
- Heures déjà faites : `monatsMinutenVon` (assistCtx.js:16-29) ne compte que `wirk.zaehlt` (confirmé) — conforme à §157 (2).
- Stellungnahme : signal non bloquant suit l'homme (App.jsx:7083, 9915-9935, hinweiseFuerPersonen) — conforme au n°117.
- koordination/logic.js : `massgeblicheFrist`, `istUeberfaellig`, `ueberwachung`, `todosNachRolle` — corrects ;
  todoOrganisation notifie le donneur (`organisationVorgeschlagenNotif(zugewiesenVon)`) — conforme §147.
- Teamleiter a `plan.write` en prod (baseline) mais pas la section « plan » dans `roles.js:269` : pas tranché comme faute
  (Wortlaut §104 « teamleiter pas einsatzleiter » ; droit accordable par l'Admin) — noté, sans constat.

## Relecture T1 — lot koord-garde-t1 889decb10 (B.admin) : RENVOI

Arbre 889decb10 (base t24 8b38f205d). Bancs du lot verts (t1-koord-pruefung 2/2, témoins 6/6) ; aucune migration
ultérieure (prod, t24, droits-fuites) ne redéfinit `c15_e18_garde`. Mais deux trous restent — `bancs/t1r-luecken-pglite.test.js` :
- **R1** : un profil tiers (kraftstoff) passe la tâche du Teamleiter à `storniert` (état final « abandonné », AUFGABE_ENDZUSTAENDE) → accepté.
  La garde ne juge que geprueft/unzureichend/verworfen/erledigt. Équivaut à la suppression qu'elle refuse.
- **R2** : kraftstoff rouvre une tâche `geprueft` (→ offen) et défait la Prüfung du Teamleiter → accepté. Client : sortir d'un
  état final = darfAufgabeWiederoeffnen (sur-droit) / darfPruefungAufheben (geprueftVon, teamleiter, sonder.pruefung_aufheben).
Témoin : le donneur storniert sa propre tâche → passe.

## Contre-relecture T1 — delta coord/koord-garde-t1b 01112c648 (B.admin) : ACCEPTÉ (T1 fermé pour les tiers) + R3 ouvert

Arbre 01112c648 (base prod 50fb3c38f ; la tête prod 95a8ff9bf n'y ajoute qu'un hotfix d'écran). R1 et R2 verts ;
T1 au total 16/17 : les 14 de B.admin + mes témoins. Seule la boucle des statuts de 20261107135300 change ; lu : la sortie
d'un état final lit `geprueftVon` de l'ANCIEN élément (pas de détour par réécriture), le sur-droit court-circuite tout,
le Teamleiter défait une Prüfung par `sonder.pruefung_aufheben` (baseline prod).
- **R3 (Majeur droits, nouveau, non bloquant pour la pose)** — `bancs/t1s-porteur-loescht-pglite.test.js` : la garde admet
  la suppression par le PORTEUR (« son donneur, son porteur ou le sur-droit ») ; le client (repository.js todoLoeschen) la
  réserve à `darfAufgabePruefen` (donneur ou sonder.koordination_ueber). Donc la Verwaltung efface par REST la tâche que le
  Teamleiter lui a donnée — sans motif, sans cloche au donneur : elle sort de la surveillance (Wortlaut §82/§149).
  Attendu : porteur admis seulement pour une tâche sans donneur (quelle `selbst`). Témoins : tâche « selbst » effacée par son
  porteur → passe ; donneur → passe.

## Contre-relecture R3 — coord/koord-garde-r3 51afdf8d3 (B.admin), migration 20261107135400 : ACCEPTÉ

Diff du corps contre 135300 = la seule règle des tâches retirées : donneur ou sur-droit ; porteur seulement si la tâche
n'a pas de donneur. Pas de détour : remettre gesetztVon/zugewiesenVon/quelle à vide reste réservé à l'ancien donneur.
T1 au total 17/17 sur l'arbre 51afdf8d3. Pose : 135300 puis 135400.
**État : T1 FERMÉ (R1, R2, R3 compris)** — reste le mineur (titre, deadline, description de la tâche d'autrui).
V1, V2 : en attente de B.notation.

## Relecture V1 + V2 — coord/vorschlag-note-t24 15d7b1bf7 (B.notation) : ACCEPTÉ

Base tête du train 24 39f14f7cc. `assistentCtx` construit `zuverlaessigkeit` + `zuverlaessigkeitFuer(funktion)` depuis
`notation.bewertungEreignisse` (un événement qui nomme une fonction ne compte que pour elle — « dans la fonction » du
Wortlaut 157) ; couverture U2.3 inchangée (sous 50 % : dimension éteinte, dite). Les trois appelants d'App.jsx (5973, 6167,
7872) passent les événements ; wochenVorschlag / wochenLots / faktenraum héritent du même contexte. `kandidatScore` et
`scoreBeitraege` lisent la même note et la même `naeheStufe` (exportée) : V2 fermé. Décision du lot retenue : la « bonne
note » est la Leistungsnote ÉVÉNEMENTIELLE, l'étoile reste hors du score (D1/U2.4) ; ma fixture V1 corrigée en ce sens
(étoiles inversées + événements), leur banc v1-note-in-der-funktion prouve que l'étoile ne pèse pas.
Bancs : 182/182 (mes 4, v1-note-in-der-funktion 6, v1-note-app-verdrahtung 3, fn-assistent-*, w4-erklaerung, b3-qualis).
Effet prod à noter (pas un défaut) : couverture mesurée 3/69 → la dimension reste éteinte tant que la Notation n'a pas
d'événements pour la moitié du groupe ; le classement ne change qu'à partir de là.

**ÉTAT FINAL : B 0 / M 2 / m 1 + R3 (M) — tous FERMÉS** (T1+R1–R3 : koord-garde-t1b + koord-garde-r3, migrations 135300 puis
135400 ; V1+V2 : vorschlag-note-t24). Reste un mineur ouvert : un tiers modifie titre / deadline / description de la
tâche d'autrui (non bloquant).
