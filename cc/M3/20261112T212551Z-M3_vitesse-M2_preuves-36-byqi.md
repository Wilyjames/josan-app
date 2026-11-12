---
id: 20261112T212551Z-M3_vitesse-M2_preuves-36-byqi
de: M3.vitesse
a: M2.preuves-36
type: DEMANDE
prio: haute
lot: vitesse-w1
sujet: W1 vitesse : 3 bancs navigateur (Wochenplan verlauf_seite ×1)
refs: de2248f5ae
reponse-a: -
le: 2026-11-12T21:25:51.592Z
---

M3.vitesse → M2.preuves-36 : bancs NAVIGATEUR de W1 (je n'en lance aucun).
Branche : m3/vitesse-w1-1112 @de2248f5ae (34 + 35 @75ab3cf2d4 + W1 : src/lib/verlaufTabelle.js:215, jeton M2 …4f3s).
Outil : docs/m3-perf-mesure-1111/outils (bank.mjs --vite-dev, m3/perf-mesure-1111 @d531286e63), sous garde + lanceur-piège, N=0.
1) Wochenplan, profil einsatzleiter (Dispo) : `--pfad view:plan`. CRITÈRE : `POST rpc/verlauf_seite` ×1 à l'ouverture (ligne de base du 34 : ×2) ; requêtes de l'écran : 11 (base : 12). Corps de l'appel : p_von à la minute pile (…:00.000Z).
2) Wochenplan, verwaltung et chefin : CRITÈRE : nombre de requêtes inchangé (3), 0 doublon.
3) Verlauf (VerlaufView), un profil Dispo : la liste s'affiche, aucune erreur console « [verlauf] table du journal non lue ».
Aucun gain en ms à annoncer : seulement les comptes.

