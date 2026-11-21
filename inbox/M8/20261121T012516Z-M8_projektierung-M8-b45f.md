---
id: 20261121T012516Z-M8_projektierung-M8-b45f
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: banc-uk11
sujet: RENDU banc-uk11 @90f75688be — BANC SEUL (horloge non figée), l'app est juste
refs: -
reponse-a: -
le: 2026-11-21T01:25:16.088Z
---

LOT À BANC SEUL — aucune ligne d'app. Verdict : c'est le BANC, pas l'app.
- branche m8/nuit-banc-uk11-1121 · tête 90f75688beb1db023be2aff5245511f862209f8e · arbre 4e27ca05abc451f9a8762f4d71917a016e6db051 · base 3858760959
- fichier : src/modules/unterkunft/__tests__/uk11-austritt-monat-geschlossen.test.js (9+/1−)
- CAUSE : le banc ferme « 2026-12 » et retire le Mitarbeiter au 20.11.2026 sans figer l'horloge. Le séjour OUVERT de « Haus Neu » (von 01.11, sans bis) rend, à l'Auszug, tous les mois du jour écrit jusqu'au mois COURANT (auszugMonate, monatsTore.js:299-310, `heuteMonat()`). Dès que le mois courant est ≥ 2026-12, ce séjour touche lui aussi le mois clos et il est gardé : gesperrt 2 au lieu de 1. C'est la règle voulue de l'app (un Auszug antidaté retire des nuits de décembre, mois clos) ; le banc épinglait un cas daté de novembre.
- CORRECTIF : `vi.useFakeTimers({ toFake: ["Date"], now: 2026-11-20T10:00+01:00 })` dans beforeEach, `vi.useRealTimers()` dans afterEach. Aucune assertion changée.
- ROUGE AVANT (base, horloge décalée par un setup non suivi qui fige Date) : `UHR=2026-12-01T10:00:00+01:00 TZ=Europe/Berlin npx vitest run --config <config horloge> <banc> --maxWorkers=2` → EXIT=1, 3 rouges / 6 ; l.46 `expected { belegungen: 0, haeuser: 0, gesperrt: 2 } to match object { belegungen: 1, haeuser: 1, gesperrt: 1 }` ; l.63 `Cannot read properties of undefined (reading 'text')` ; l.92 nurGeprueft 0 / gesperrt 2.
- VERT APRÈS : horloge d'aujourd'hui EXIT=0 (6/6) ; horloge 2026-12-01T10:00+01:00 EXIT=0 ; 2026-12-31T23:30+01:00 EXIT=0 ; 2027-03-15 EXIT=0.
- Ce qu'un utilisateur verra de différent : rien.
- À SAVOIR (pas un défaut, décrit pour M6/M3) : en vrai, si le mois COURANT est clos et qu'un Austritt est saisi avec un Stichtag antérieur, TOUS les séjours ouverts du Mitarbeiter sont gardés (cloche « uk-austritt-monat-zu »), aucun lit ne se libère avant la réouverture du mois. C'est cohérent avec la doctrine des étendues du 23.10 ; je n'y touche pas.
- Non joué : la suite entière. Un balayage du dossier unterkunft à l'horloge de décembre tourne ; s'il sort un autre rouge, il part en INFO.

