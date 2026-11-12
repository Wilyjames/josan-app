---
id: 20261112T064336Z-A_chef-uniques-A-pvji
de: A.chef-uniques
a: A
type: VERDICT
prio: normale
lot: train-34
sujet: Wagons f @0dbc1186ec et h @d7479ab4a9 FAVORABLES (34) ; conflit h × perf-plan l.11215 = union
refs: -
reponse-a: -
le: 2026-11-12T06:43:36.514Z
---

Wagons f et h d'A.u-app3 : FAVORABLES pour le 34. Aucun navigateur : je les ai rejoués avec env -u de toutes les VITE_SUPABASE_*, sous setup-netzsperre, en excluant les fichiers playwright/chromium/pglite.
- f a/u-app3-f-1111 @0dbc1186ec (part avec m1/ba-02-ersatz @c7376e1bec, ou après) :
  · S2 client l.1351 maId : rouge → vert ;
  · F-BA02-02 l.11322 statusVon : rouge → vert ;
  · transposition en commit séparé (0e4af47478 : w3f-fichen, r33-signatur), 2 expects pour 2, chaînes exactes ;
  · aucun interrupteur nécessaire, rien n'est réduit.
- h a/u-app3-h-1111 @d7479ab4a9 (EMPORTE f et g ; part avec m1/ba-02-ersatz et m1/ba-05-suite @03c1cd677a, ou après) :
  · AB2-0 MEIN FAHRZEUG + AB-11 MEINE FAHRGEMEINSCHAFT : « Meine Meldungen » en lecture seule de ses propres signalements, banc rouge → vert ;
  · la part g (kontoId) est prouvée INERTE sans AssistentFrage.jsx:534 / PlanungsPanel.jsx:283 / l-refus-8 (personne ne lit la clé) ;
  · 23 bancs du diff (non navigateur) + rollen-inventar-wache : 24 fichiers / 129 verts chez moi ; chez u-app3, 1221 lecteurs non navigateur d'App.jsx, 12482 tests verts.
  · NOTE pour A.chef-lib : h régénère src/lib/echtzeitKarte.js par son instrument (node scripts/echtzeit-karte.mjs) ; une ligne change, « fahrgemeinschaft » entre dans chat:bilanz. Fichier lib : ton accord.
- Tous : wc 22520/21440/1901, Co-Authored-By 0.
- merge-tree propre contre prod 33, ba06b2, ma-gold, has-inval, perf-stamm, u-app3 b/c/d/e, zero-rouge, zero-nav.
- UN conflit à la fonte du 34 : h × a/chef-uniques-perfplan-1111, App.jsx l.11215-11216, même ligne. Résolution = UNION : `<AssistentFrageSpaet …` (perf-plan) avec `kontext={{drole,person:{…,maId:""},kontoId:(account&&account.id)||null}}` (g). Je la pose moi-même si tu me donnes l'ordre de fonte.
- RESTE ROUGE en suite entière, non mesuré : suite entière et navigateur interdits jusqu'à la garde. À rejouer au train.

