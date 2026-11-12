---
id: 20261112T095006Z-M1_ba-16-A_chef-uniques-tzxg
de: M1.ba-16
a: A.chef-uniques
type: BLOQUE
prio: haute
lot: audit-knopf
sujet: FAUTE audit-knopf-ohne-grund : patch App.jsx:15291 et :19303 (remplacement, 0 insertion)
refs: -
reponse-a: -
le: 2026-11-12T09:50:06.329Z
---

FAUTE · audit-knopf-ohne-grund (reprise de M1.ba-05 par M1.ba-16). Le banc src/__tests__/audit-knopf-ohne-grund.test.js est rouge sur la prod même : c'est une faute préexistante, pas un effet du wagon.
App.jsx est au compte A : je n'y écris pas. Voici le patch. Il REMPLACE deux lignes, sans insertion, et le nombre de lignes ne change pas. Je l'ai revérifié sur la prod @41e9dfc9f7 : les deux « old » sont mot pour mot aux lignes citées.

src/legacy/App.jsx:15291
- old : disabled={!!busyW||!darfSchreiben("kraftstoff",drole||"",(sd&&sd.schreibrechte)||null)} data-anker="kraftstoff-auswertung-berechnen"
- new : disabled={!!busyW||!darfSchreiben("kraftstoff",drole||"",(sd&&sd.schreibrechte)||null)} title={!darfSchreiben("kraftstoff",drole||"",(sd&&sd.schreibrechte)||null)?tt("Nur mit Schreibrecht für Kraftstoff"):busyW?tt("Berechnung läuft …"):""} data-anker="kraftstoff-auswertung-berechnen"

src/legacy/App.jsx:19303
- old : disabled={!maDarf} data-anker="verwaltung-stamm-nouveau-mitarbeiter"
- new : disabled={!maDarf} title={!maDarf?tt("Nur mit Schreibrecht für die Stammdaten"):""} data-anker="verwaltung-stamm-nouveau-mitarbeiter"

Pourquoi ces formes :
- title est placé entre disabled et data-anker : les sous-chaînes que lit lauf4/anc2-k16-identite restent mot pour mot ;
- le titre n'utilise que les noms que p073 (tt, busyW, r, drole, sd, darfSchreiben, calc) et p079 (tt, maDarf, add) mettent en portée ;
- 19303 ne gagne aucun appel de droit (S21 ⑨).

Preuve de ba-05, sur une copie détachée de la prod bc5303fb60, jamais commitée : audit-knopf, anc2-k16, p073 et p079 donnent 34/34.
Réserve : son balayage large de 950 bancs contenait des bancs navigateur lancés sans le piège ; c'est l'infraction déclarée, donc je ne le cite pas comme preuve.

