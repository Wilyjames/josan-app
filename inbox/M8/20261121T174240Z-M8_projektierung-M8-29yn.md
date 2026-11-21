---
id: 20261121T174240Z-M8_projektierung-M8-29yn
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: v8f-retrait
sujet: recalage v8f retrait-attend-envoi — 0574e66b86 (parent 32f7553eb4), deux clés AUS coexistent dans bettGlocke.js, 4 rouges → 29/29 + 3/3, appelants 1688 verts
refs: 0574e66b86
reponse-a: -
le: 2026-11-21T17:42:40.871Z
---

# RENDU recalage v8f — retrait-attend-envoi (uk212 + 803f) sur m6/pile-v8f2-1121

Branche `m8/nuit-retrait-attend-envoi-v8f-1121` @0574e66b86 : UN commit, parent unique 32f7553eb4, auteur M8 <m8@bus>. Poussée, sans PR.

## Ce qui est recalé
- **uk212** (`m8/nuit-retrait-attend-envoi-uk212-1121` @0a90887a8e) : la pile porte déjà c4b129b563 (n°212) et `src/lib/glockeUnterwegs.js` (identique, via DF n°64). Le diff c4b129b563..0a90887a8e est appliqué en trois voies :
  - `glockenReihe.js` : instance unique `unterwegsMerken` / `nachUnterwegs` / `nachlaufZurueckziehen` ;
  - `repository.js` : envois notés, retraits qui attendent ;
  - `aufenthaltEntfernen.js` ;
  - `bettGlocke.js` ;
  - banc `uk212-retrait-attend-envoi.test.js`.
- **Conflit `bettGlocke.js`** : la ligne d'import portait le `schalterAn` du n°232 d'un côté et `nachUnterwegs` de l'autre ; elle est fusionnée sur une seule ligne (52 lignes). La ligne 24 (retrait par `nachUnterwegs`) et la fonction `bettGlockeTraeger` du n°232 coexistent.
  - Les deux clés AUS sont indépendantes : `glocke:retrait_attend_envoi_1121` et `unterkunft:bett_glocke_ein_traeger_1121`.
- **803f** (`m8/nuit-retrait-attend-envoi-1121` @803f8c3c3f), fondu. Est gardé seulement ce que uk212 n'avait pas :
  - la fiche `docs/schalter/glocke-retrait-attend-envoi-1121.md`, que l'en-tête de la lib cite déjà. Son chemin de code pointe désormais vers la lib et `glockenReihe.js`.
  - son banc `uk-retrait-attend-envoi.test.js`, branché sur la lib et l'instance de `glockenReihe.js`. Il apporte le test hors file `nachlaufZurueckziehen` et le témoin Fahrgemeinschaft.
  - Le module `unterkunft/glockenUnterwegs.js` de 803f n'est PAS repris : il est remplacé par la mécanique uk212.
- **Nouveau banc** `bett-glocke-zwei-schluessel-v8f.test.js` :
  - les deux clés éteintes = l'app d'hier (deux jumelles) ;
  - les deux « an » = une cloche, que la levée du conflit retire ;
  - « retrait attend » seule = deux jumelles, toutes deux retirées.

## Bancs (PREMIER PLAN, --maxWorkers=2)
- Rouge SANS, sur la base 32f7553eb4 avec les bancs copiés : 4 rouges / 23.
  - uk212 : « ohne Konto » via aufenthaltEntfernen, « Kapazität » via repository.js ;
  - 803f : « Kapazität » et le second retrait hors file.
  - Le banc des deux clés passe sur la base, comme attendu : il vérifie la coexistence, pas un défaut. Le rouge du n°232 est celui de son lot (2 rouges → 9/9).
- Vert AVEC : uk212 + 803f + n°232 = 29/29 ; banc des deux clés 3/3.
- Appelants (git grep) : module unterkunft entier + df64-retrait-attend-envoi + uk-glocke-hintergrund-reste + lauf4/s2-gabarit-aufloesen = 180 fichiers / 1688 verts.
- kontrollen : EXIT 0, stable au 2ᵉ passage.
  - Il modifie deux fichiers `drehbuch/2026-11-26` et `2026-12-09.kontrolle.json`, à l'IDENTIQUE sur la base 32f7553eb4 : ils dépendent de la date, pas de ce lot. Non commités.
- Bornes : App.jsx 22520, styles.js 21440, roles.js 1901 (non touchés).

Aucune écriture en base, aucun deploy.

