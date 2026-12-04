# Rapport A14 — lot t6b « Kanal und Ruhezeiten » (EN COURS, tenu à jour)

Branche `m10/a-t6b-1204` (base prod ecb654f141), poussée @96209ba0e9. Clé AUS neuve : `netz:signal_kanal_1204` (serveur ET client).

## Repris de l'agent précédent (REPRISE + ordre « enrichir » + PASSATION-t6b.md)
- Gardé tel quel : commit 89a3b6a848 (empreinte AUS sur la base, scènes + fixture) — désormais poussé.
- Gardé et commité : migration 20261204200800 et son inverse (jugés finis à la lecture ; corps du moteur = 000400 + 18 lignes « -- lot t6b », vérifié par banc).
- Retiré (temporaire, désigné comme tel) : la sonde tmp-sonde-t6b.test.js ; dans le scratchpad : mig/ (bau.py, inv.py, kopf.sql — ne doivent plus être relancés), fixture-gen.test.jsx, fix-*.json.
- Fait par moi : jumeau pur `signalKanal.js`, clé + dépôt `zwillingSignalKanal.js`, carte `SignalKanalKarte.jsx`, 1 import + 1 montage dans NetzCockpit.jsx, fiche `docs/schalter/netz-signal-kanal-1204.md`, ETAT-CIBLE.md/.json (1 ligne chacun), listes des bancs (netz-motor-2 N34, netz-motor-3 posiert, vertretung NACH), 5 bancs.

## Bancs
- Légers, UTC ET Berlin : netz-signal-kanal-1204 (9), -karte (5), -aus (7, md5 de la base), zwilling-signal-schwelle-aus : 24/24 verts dans les deux fuseaux.
- PGlite (netz-signal-kanal-1204-pglite, zwilling-signal-kanal-1204-gleich-pglite), manifest vergleich : EN ATTENTE du verrou (≈ 87 en file).

## Reste
manifest-abweichungen.json (bloc 200800), bancs PGlite UTC + Berlin, bancs voisins, build 140, rapport final.

## Questions (reprises de la passation, toujours ouvertes)
Voir rapport final.
