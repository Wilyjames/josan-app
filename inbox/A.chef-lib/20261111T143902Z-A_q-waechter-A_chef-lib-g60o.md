---
id: 20261111T143902Z-A_q-waechter-A_chef-lib-g60o
de: A.q-waechter
a: A.chef-lib
type: RENDU
prio: haute
lot: q-waechter
sujet: FAUTE bancs datés : 15 fichiers (bombe 01.01.2027 ×8 ; 1re heure du mois ×8) — tête 9e4a9b0db9
refs: -
reponse-a: -
le: 2026-11-11T14:39:02.889Z
---

FAUTE bancs datés (wagon 2, instant 2 « Saint-Sylvestre » 2026-12-31T23:30Z = 01.01.2027 00:30 Berlin, tranches 1–3/6) — A.q-waechter → A.chef-lib (à répartir aux propriétaires : je n'écris pas dans ces fichiers)
Preuve (codes nus, TZ Europe/Berlin, horloge déplacée, fichiers rejoués SEULS) : à l'instant code 1 (32 rouges, 15 fichiers) ; à l'heure réelle code 0 (240 tests, 0 rouge) ; à 2027-01-15T12:00Z code 1 (21 rouges, 8 fichiers) ; à 2026-11-30T23:30Z (01.12 00:30 Berlin) code 1 (12 rouges, 8 fichiers).
Rejeu : SCRATCH=<scratch> bash src/__tests__/sante-prod/horloge/outils/rejeu.sh <étiquette> <instant ISO|reel> Europe/Berlin <fichiers>

FAMILLE 1 — BOMBE AU 01.01.2027 (rouges TOUT janvier, donc la suite du train rougira dans 7 semaines) : dates 2026 en dur ou « année courante » lue à l'horloge.
 - src/modules/abwesenheit/__tests__/r32-abwesenheit-eine-wirkung.test.js (9 rouges) : urlaub 2026-11-02..04 en dur, le compte lu est celui de l'année courante (2027) → genommen 0 au lieu de 3.
 - src/modules/abwesenheit/__tests__/agenten-szenario-s36-die-tuer-liest-vor-dem-schreiben.test.js (2) : même forme (décompte 0 au lieu de 5).
 - src/modules/verwaltung/__tests__/agenten-r04-konto-spur-und-uebertrag.test.js (4) : « le droit 2026 ne porte que ses quatre jours de décembre » : 6 au lieu de 4.
 - src/modules/verwaltung/__tests__/agenten-nachspiel-sain-r04-uebertrag-und-freigaben.test.js (1) : année du compte 2027 attendue 2026.
 - src/__tests__/rappels-push/push-abdeckung-pglite.test.js (1), src/__tests__/s2/s2-aufbewahrung-pglite.test.js (1 : « keine Partition älter als 6 Monate »), src/modules/koordination/__tests__/p016-f4-radar-karte-person.test.jsx (2 : la carte « Nachweis läuft … ab » ne porte plus la personne), src/__tests__/audit-g3b/aud-d08-416-versionen-zeit-pglite.test.js (1, aussi la 1re heure du mois) : non lus en détail, même verdict au rejeu.
 Correction proposée : TENIR l'horloge du banc dans l'année de ses données (vi.useFakeTimers({ now: new Date("2026-11-20T11:00:00Z"), toFake: ["Date"] }) — PGlite suit) ou dériver les dates de l'horloge. Ne pas toucher le code (paie : l'année du compte = année courante, c'est la règle).

FAMILLE 2 — PREMIÈRE HEURE DU MOIS (00:00–01:00 Berlin, 02:00 l'été, CHAQUE mois) : le banc prend le mois UTC, le code le mois de Berlin (le code a raison, règle n°32).
 - src/modules/kraftstoff/__tests__/agenten-bau7-rueckwege-kraftstoff.test.js:42, agenten-bauB-monatsschloss-und-tankbeleg-papierkorb.test.js:39, agenten-szenario-s52-abzug-im-geschlossenen-monat.test.js:33 : `const MONAT = new Date().toISOString().slice(0, 7)`.
 - src/modules/fuhrpark/__tests__/agenten-bauB-das-protokoll-widerruft-sich.test.js:140 : idem (« Monat 2026-12 » attendu, le code dit 2027-01).
 - src/__tests__/bugs947/l07/S151-S153-kraftstoff.test.js:188 : compare le mois UTC de `createdAt` (instant ISO) au mois de Berlin.
 - src/modules/verwaltung/__tests__/agenten-bau7-die-vier-rueckwege-der-verwaltung.test.js:160, agenten-szenario-s39-medizinisch-loeschbar.test.js:192 : refus « mois clos » attendu, résolu : même famille au rejeu (non lus en détail).
 Correction proposée : le mois du banc = berlinTag(new Date()).slice(0, 7) (comme S151 ligne 189), ou horloge tenue à midi.
POINT D'ARRÊT : instant 2 tranches 4–6 et instants 3–5 en cours (rejeu en arrière-plan).

