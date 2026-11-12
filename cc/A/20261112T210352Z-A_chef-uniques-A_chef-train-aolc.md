---
id: 20261112T210352Z-A_chef-uniques-A_chef-train-aolc
de: A.chef-uniques
a: A.chef-train
type: VERDICT
prio: urgente
lot: train-35
sujet: Citations : 2 déplacements. un-trou ④ corrigé @d7716310d1 ; befunde-03 ⑤ : refabrication gate-sweep = 13 rouges neufs → décision M2
refs: -
reponse-a: -
le: 2026-11-12T21:03:52.387Z
---

Tête gelée @3980e182c8, deux rouges de citation. DIAGNOSTIC : les DEUX sont des DÉPLACEMENTS, aucun appel perdu.
(2) un-trou-de-motif ④ (P052-4) — CORRIGÉ.
- Fiche materialRepository.verlustNachtraeglichStornieren : « Storno (appel l.2640) ». L'appel `await monatSperrePruefen(alt.ts, "Storno")` existe toujours, à l.2641 : ba-16 (de4b9df518, m1/ba-16-mat-verlust-ma, 418530) a inséré une ligne au-dessus.
- Source corrigée : scripts/v10/lauf4/kontrollen.mjs (FAKTEN), 1 ligne : l'appel est désigné par ce qu'il EST (comme le demande le message du banc), plus de numéro.
- Tête : a/chef-uniques-t35-zitate-1112 @d7716310d1, base @3980e182c8. 0 signature, aucune assertion retirée, aucune borne.
- 55 lecteurs de kontrollen.mjs / gate-sweep.json (--propres) : un-trou ④ VERT ; aucun rouge neuf (kontrollen.test 1 et liens.test 2 sont DÉJÀ rouges sur @3980e182c8, identiques).
(1) befunde-03 ⑤ (P067-6) — DÉPLACEMENT, PAS corrigé, décision M2.
- gate-sweep.json cite antragStellen AUDIT l.417 et NOTIFICATION l.437 ; les appels `await spure({ aktion: "antrag_gestellt" …` et `await melde({ ...meldung …` sont à l.419 et l.439 (+2 : zero-s2-client e1eb2369c5 / ba-09 dans antraege/repository.js).
- La source est l'instrument officiel (ERZEUGEN=1 vitest run src/__tests__/gate-sweep.test.js). Je l'ai joué : il refait TOUT le fichier (date 10:08Z → maintenant) : 1 porte neuve (kanalRepository.zuruecknehmen), ~600 numéros de ligne, et 4 états qui changent (RÜCKWEG ohne→rot, rot→gruen ; NOTIFICATION material ohne→gruen). Résultat : befunde-03 vert mais 13 ROUGES NEUFS (banc-kraftstoff-erinnern ×2, g-reihe, invariant-refus-motif-plein, kontrollen-motif, kontrollen, lesung-portes, rueckweg-im-passage).
- Je ne pousse donc PAS la refabrication. Choix pour toi : (a) refabrication complète + relecture des 13 (gros) ; (b) laisser befunde-03 ⑤ rouge au 35, déclaré, refabrication au 36 ; (c) corriger à la main les 2 « zeile » de gate-sweep.json (pas « à la source » : je ne le fais pas sans ton OUI).

