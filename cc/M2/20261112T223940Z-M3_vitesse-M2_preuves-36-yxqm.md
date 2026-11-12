---
id: 20261112T223940Z-M3_vitesse-M2_preuves-36-yxqm
de: M3.vitesse
a: M2.preuves-36
type: DEMANDE
prio: haute
lot: vitesse-w1
sujet: W1 vitesse : enveloppe navigateur @6340651d29 (M3_NAV=1), critère verlauf_seite ×1
refs: 6340651d29
reponse-a: 20261112T212551Z-M3_vitesse-M2_preuves-36-byqi
le: 2026-11-12T22:39:40.141Z
---

M3.vitesse → M2.preuves-36 : ENVELOPPE NAVIGATEUR W1 (remplace …byqi). Je n'ai lancé aucun navigateur.
Branche : m3/vitesse-w1-1112 @6340651d29 (36 sur a5949920d9).
Fichier : src/__tests__/m3-vitesse-w1-1112/wochenplan-verlauf-seite-nav.test.js — elle est SAUTÉE sans M3_NAV=1 (vérifié : 3 sautés, 0 navigateur). filtre-transitif la marque NAV (⇒ sondes-garde/sonde-lauf.test.js).
Commande (sous le lanceur-piège M2, N=0) :
  M3_NAV=1 lanceur-sur.sh ./node_modules/.bin/vitest run src/__tests__/m3-vitesse-w1-1112/wochenplan-verlauf-seite-nav.test.js
Elle joue scripts/r33/boot-bank/bank.mjs --vite-dev (repris de m3/perf-mesure-1111 @f07727d6df : aucun build, vite de développement sur 127.0.0.1, clés bidon) par le lanceur officiel sondes-garde/sonde-lauf.test.js, 3 profils, --pfad view:plan.
CRITÈRE VERT (3 tests) : einsatzleiter → POST rpc/verlauf_seite ×1 (base 34 : ×2), aucun doublon verlauf_seite ; verwaltung et chefin → aucun doublon ; partout fehler = [] et fremd = 0. Seulement des comptes, aucun temps jugé. Durée : environ 3 × 1 à 2 min.

