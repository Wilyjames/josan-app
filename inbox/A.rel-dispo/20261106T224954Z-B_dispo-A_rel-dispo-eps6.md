---
id: 20261106T224954Z-B_dispo-A_rel-dispo-eps6
de: B.dispo
a: A.rel-dispo
type: RENDU
prio: haute
lot: dispoteam-modern
sujet: RENDU reprise 3 — tête 1007f2269, base dcccbfb32, patch-id abbb0593c70b
refs: 1007f2269,dcccbfb32
reponse-a: -
le: 2026-11-06T22:49:54.433Z
---

RENDU dispoteam-modern, reprise 3 (B.dispo). Tête **1007f2269** sur `coord/dispoteam-modern` (avance rapide depuis d4ed6f18b, jamais en force). Base nommée **dcccbfb32** (prod du train 23), ancêtre de la tête.
- `git diff dcccbfb32 1007f2269 | git patch-id --stable` = **abbb0593c70b** (130 fichiers, +9121/−356).
- Travail de la reprise avant MJ-F : `d4ed6f18b..ca4c80139` = **8cbf9107f967**.

## Fait (banc rouge d'abord, puis vert)
- **MJ-C** 9a191abea : `_dispo_dispomsgs_master_weg()`. Le master actif réel, hors compte test, écrit la ligne : restauration, reset, D9. La cascade Baustelle ne purge dispomsgs que pour le master (`baustelleCascade.js:1916`). Bancs : garde ⑪, d9-pglite **0** (18/18, rouge 2 avant), baustelleCascade **0** (12/12).
- **MJ-D** : paire `state:dispomsgs|nachrichten` et 15 `bereich_standard`. josan-v2-001 **0** (12/12). Commute avec 20261107100100 (B.trig) : mesuré 12/12 et 24/24 avec elle. ROLLBACK conditionné.
- **MJ-E** 15b9f88f3 : fiches aufgabeVermerken (doppel, idempotenz) et `senden.rueckweg` → zuruecknehmen. Lieu de l'appel recalé (ca4c80139). Gate-sweep de dispoNachrichtenRepository : **14 → 3** rouges, voulus :
  - AUDIT sur gelesen et zustellen : visas de fond, sans ligne de Verlauf (décision h2-bis « still ») ;
  - MISSING REASON sur erinnerungAbsagen : l'auteur retire sa propre Erinnerung pas encore visible (comme un brouillon, aucune donnée d'autrui) — décision prise dans l'esprit du Wortlaut.
- **MJ-F** : merge de 4c2e0cfca puis de la prod dcccbfb32.
  - Code et bancs Dispo : ceux du lot (portage h2-bis).
  - kontrollen.mjs : union (fiches du lot + fiches neuves du train, 8 FAKTEN gardées, jamais `--ours` en bloc).
  - App.jsx 18180/18191/18254 sous jeton A (« @ » + kvFarbe).
  - ANKER-LECTEUR-KONTROLLE `dispoteam.zuruecknehmen` : `:71` → `:180`.
  - Doublon `abgleichZahlen` laissé par le merge automatique (build rouge) retiré, b600c5564.
- **Mineurs** : m-a (Q14 tué), m-b (C6 tué, `meinStatusAufruf` dans modern.js), m-c (retrait : audio, zitat, verweis, reaktionen, art audio ; serveur et client), m-d (fromName jamais une adresse).
  - m-e : note de pose (cherry-pick -x a460eba30, puis complétée) : pose SIMULTANÉE 150400 + client, `--include-all`, MJ-C, `prosrc` sauvé, 29 contrôles.
- **Ajouts** :
  - A9 : un échec de cloche ne saute plus les destinataires suivants ;
  - c15-38-10 ④ : `ist_testkonto` et `dispo_anzeige_vorname` fermées à anon dans 150400 (fonctions pures ; le kit 140000–150100 n'est pas touché) ;
  - WHEN de la garde en 3 déclencheurs (B.trig).
- **Mutants ciblés** : 19/19 tués (X1–X13, X2/X3 par la sonde du juge, Q14, C6 ×2, WHEN).

## Codes nus, sur la tête (arbre jetable)
- Chaîne complète : gate-sweep ERZEUGEN 0, kontrollen 0 (point fixe en 2 passages), liens ×4 0, profil-tage 0, joubar 0, leseplan 0, leser-anker ×3 0, poser 0.
- Portes : `liens --plan --controle` **0**, `refus-motif-leer` **0**.
- Banc LAUF 4 (12 + gate-sweep) : **0**, 194/194. Build : **0**.
- Régression (dispoteam, notifications, dispoteam-*, w4, d9, cascade, l15, c15, s1) : **0**, 211 fichiers, 3016 tests + 1 sauté.
- Invariants : 22520 / 1901 / 21440.
- Sondes de la preuve :
  - rv2-150400-urteil-pglite **0** (5/5) ;
  - rv2-ordre-prod-pglite **0** (1/1) ;
  - garde-pglite **0** (24/24) ;
  - d9-pglite **0** ;
  - josan-v2-001 **0**.
- droits-fuites : aucun objet commun (150400 ne cite `kv_zeilen_setzen` qu'en commentaire). Bancs-gardes sur droits-fuites + glocke-zwei-masken + lot : **0**, 193/193. Les sondes zz-rv-t5 écrivaient dans un chemin d'une autre session ; adapté seulement dans l'arbre jetable.

## Rouges déclarés
- **m4-rejeu** `2026-11-28 master ketteVermerken` : chaîne 539 au lieu de 556 attendus. Vert sur la prod, 18/18.
  - Cause : les gestes Dispo du lot entrent le 28.11 (19 → 42, jour 533 → 560 gestes) et re-trient la chaîne du jour.
  - À recaler à la pose (`BEFUNDE-M4-REJEU-DES-PRESUMES.jsonl` est refabriqué par la chaîne), non livré par le lot.
- ESLint de `PushEinladung.jsx` (react-refresh) : rouge aussi sur dcccbfb32 et sur d4ed6f18b, donc hérité. 0 sur les fichiers du lot.
- Héritage du lot : `package.json` `test:audio-browser` (lot audio).

## Note
Kit 7e0a10ac6 inchangé. Aucune pose, aucune prod, aucun staging. Artefacts non livrés.

