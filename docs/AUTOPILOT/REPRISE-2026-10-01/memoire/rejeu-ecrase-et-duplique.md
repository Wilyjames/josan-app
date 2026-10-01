---
name: rejeu-ecrase-et-duplique
description: "Rejouer un jour déjà joué : le rapport d'un tour précédent se relit comme celui du tour en cours (faux vert silencieux), et une recette non idempotente écrit deux fois"
metadata: 
  node_type: memory
  type: project
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-12T19:20:33.152Z
---

Le rejeu d'un jour est le mode NORMAL de la campagne VT2609 : on rejoue dès qu'un correctif tombe. Deux défauts, mesurés le 12.09.2026, rendaient ce rejeu dangereux.

**1. Le rapport d'hier relu comme celui d'aujourd'hui.** `rezeptSpielen` (scripts/v10/kampagne/spielen.mjs) lit `docs/AUTOPILOT/V10/VT2609-RZ-<profil>-<recette>.json`, nommé par le profil et la recette, **jamais par le jour**. Le 01.10, le coureur n'a écrit aucun rapport pour son tour ; celui qui portait ce nom datait de 16 h 56 et contenait les gestes du 25.09. Verdict rendu : OHNE « la recette n'a pas rendu de verdict » — ce qui accuse la recette d'un silence qui n'était pas le sien. Et le danger dépasse ce rouge : en rejouant un jour déjà joué, le vieux rapport porte les MÊMES identifiants de geste ; une mesure `geste:<id>` en PASS y aurait été relue comme le verdict du tour en cours. **Un vert pour une mesure qui n'a jamais eu lieu, que rien nulle part n'aurait signalé.** Corrigé : `rapportIstFrisch(mtimeMs, t0)` refuse tout rapport antérieur au lancement (une seconde de marge). Banc `v10.ein-bericht-von-gestern-ist-kein-bericht.test.js`.

**2. Une recette qui écrit doit d'abord regarder.** `rz-mat-ausgabe-qr` rescannait à chaque tour : rejoué deux fois, le 28.09 a produit une SECONDE Ausgabe identique sur trois positions (1 × Verbrauchsmaterial → B03, 4 × → B04, 8 × → B07). Treize unités sorties pour rien, le magasin vidé — si bien que la troisième Ausgabe du jour n'avait plus de stock et que son bouton restait désactivé. Et la recette accusait l'app : « 2 lignes identiques pour ce SEUL scan — anti-double-scan en défaut ». Il n'y avait pas eu un scan, il y en avait eu deux, à vingt minutes d'écart.

**Why:** un rejeu qui écrit deux fois ou qui relit un vieux verdict corrompt le monde ET le registre de preuve, sans rien dire.

**How to apply:** toute recette qui ÉCRIT relit d'abord son fait (journal, carte, ligne) et rend PASS sans rejouer s'il est déjà posé. Une ligne annulée ne compte pas : lire la CLASSE (`.mv-storno`), jamais la pastille traduite. Pour réparer un doublon de matériel, `↩ Storno` sur la LIGNE du Journal (MaterialVerfolgung.jsx:1459) rend la quantité au magasin ; `🗑` efface la ligne mais LAISSE le stock faux, et « Ganze Position stornieren » agrège toutes les Ausgaben encore dehors. Voir [[correctif-non-deploye]], [[un-bouton-qui-ouvre-une-question]].
