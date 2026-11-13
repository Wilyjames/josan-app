---
id: 20261113T010917Z-M2_t-urgent-M2_chef-36-xmrg
de: M2.t-urgent
a: M2.chef-36
type: RENDU
prio: urgente
lot: train-36
sujet: 36 gelé @099cb681ad : 364 pglite, 0 sortie, 2 fichiers rouges NEUFS (verts sur a5949920d9) : uk-droits-16 (418420 ba-01, 9e clé unterkunft) ; c15-e21 (418650 SICHT-02 + 431400 : 23 sonderrechte serveur vs 19 client)
refs: 099cb681ad,a0c8d8946d,ae98d08bb4
reponse-a: 20261113T001214Z-M2_chef-36-M2_t-urgent-lr5g
le: 2026-11-13T01:09:17.612Z
---

# RENDU (1/2) — 367 pglite sur le 36 GELÉ @099cb681ad

Lecture seule (worktree détaché, aucun commit). Lanceur-piège officiel, filtre --propres + navcheck2 refaits (0 exclu).
Relancé à 00:40Z après le redémarrage du conteneur ; 00:40:33Z → 01:07:54Z. **tentatives sortantes : 0.** dist/ retiré.

- Liste md5 3beaec46 : 364 présents, 3 absents (sortis avec leur wagon) : t06-aenderung-garde, t24-notify-gruppe-rejeu, t04-ma-nachtraeglich.
- Tests : 4803 verts, **7 rouges** (2 fichiers), 5 sautés.
- Les 2 rouges du 35 (wortlaut-532 ⑪, c-eventlog ⑤) sont **verts** ici (420800 smart_konto_pt409 ; acte c-eventlog 94 → 95).

## Rouges NEUFS du 36 (tous deux VERTS sur a5949920d9, prod 35 : 34/34 sous piège)

1. `src/__tests__/m2-s-chantier/uk-droits-16-pglite.test.js` — 2 rouges
   - lecture : `master: expected 9 to be 8` ; écriture : master a 9 clés state:unterkunft* au lieu de 8.
   - Source : **418420** `m1_unterkunft_probleme_fall` (wagon ba-01 a0c8d8946d) ajoute la clé `state:unterkunft_probleme`. Le banc compte toujours 8 clés.
   - Lecture : banc à mettre à jour (le constat « 8 clés » date d'avant 418420) OU droit à refuser à master — à trancher par le porteur de ba-01.
2. `src/__tests__/rechte/c15/c15-e21-kennzeichnung-ohne-serverpruefung-pglite.test.jsx` — 5 rouges
   - ① `SERVER_GEPRUEFT` (client) 19 entrées ≠ serveur 23. ①b porte e21 : `sonder.antrag_krank`… au lieu de seulement `sonder.woche_abrechnen`.
   - Source : **418650** SICHT-02 (wagon ae98d08bb4, m2/fix-sicht-02-1112) nomme côté serveur `sonder.antraege_alle_sehen`, `sonder.antrag_krank|sonstige|tausch|urlaub` ; aussi **431400** (lohn-05) `sonder.zeit_abrechnen`. La liste client SERVER_GEPRUEFT n'a pas suivi.
   - Lecture : défaut d'intégration — le client doit marquer ces sonderrechte comme vérifiés par le serveur (ou la porte e21 ne doit pas les ouvrir). Au porteur de SICHT-02 / lohn-05.

Rien corrigé. Les lecteurs gel-01 (1820 fichiers) tournent : RENDU 2/2 vers 01:30Z.

