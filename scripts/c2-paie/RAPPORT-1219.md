# C2-PAIE-GARDE (I11) · contrôle du graphe d'import vers la paie, toutes les branches `reprise/c2-*-1219`

Généré par `node scripts/c2-paie/graphe.mjs --toutes` contre `origin/reprise/pose-1217-l`, le 18.12.2026. Aucun fichier de paie ouvert : arrêt au chemin.

Verdicts : **fautif** = « banc keine-paie » (v2/*.js hors bancs, le banc existant serait rouge), « import direct nouveau », « paie touchée ». Signalé (non fautif) = « nouvelle hors banc » (.jsx, bancs ou hors v2, passage par un module partagé de l'app : styles.js, roles.js, woche…) et « préexistante ».

| branche | fichier c2 | chaîne | résultat |
|---|---|---|---|
| reprise/c2-168-appelant-1219 | — | aucune chaîne | **propre** |
| reprise/c2-arbitrages-1219 | — | aucune chaîne | **propre** |
| reprise/c2-archi-1219 | — | aucune chaîne | **propre** |
| reprise/c2-audit-00-01-1219 | — | aucune chaîne | **propre** |
| reprise/c2-audit-02-03-1219 | — | aucune chaîne | **propre** |
| reprise/c2-audit-04-05-1219 | — | aucune chaîne fautive (8 signalée(s) : 1 nouvelle(s) hors banc, 7 préexistante(s)) | **propre** |
| reprise/c2-audit-06-1219 | — | aucune chaîne fautive (33 signalée(s) : 28 nouvelle(s) hors banc, 5 préexistante(s)) | **propre** |
| reprise/c2-audit-07-1219 | — | aucune chaîne | **propre** |
| reprise/c2-audit-08-1219 | — | aucune chaîne | **propre** |
| reprise/c2-audit-11-1219 | — | aucune chaîne fautive (1 signalée(s) : 1 nouvelle(s) hors banc, 0 préexistante(s)) | **propre** |
| reprise/c2-audit-13-1219 | — | aucune chaîne fautive (3 signalée(s) : 2 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-audit-14-15-1219 | — | aucune chaîne | **propre** |
| reprise/c2-audit-18-20-1219 | — | aucune chaîne | **propre** |
| reprise/c2-besoins-1219 | — | aucune chaîne | **propre** |
| reprise/c2-chat-ereignis-1219 | src/modules/v2/kanal/chatEreignis.js | src/modules/v2/kanal/chatEreignis.js → src/modules/zwillingZustand/assistenten.js → src/data/backendFlag.js → src/lib/lohnEntscheide1111.js | **fautif** (banc keine-paie) |
| reprise/c2-chiffres-1219 | — | aucune chaîne | **propre** |
| reprise/c2-citations-1219 | — | aucune chaîne fautive (1 signalée(s) : 0 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-ecran-choix-1219 | — | aucune chaîne fautive (5 signalée(s) : 4 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-ecran-nutzen-1219 | — | aucune chaîne fautive (6 signalée(s) : 5 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-ecran-tafel-1219 | — | aucune chaîne fautive (4 signalée(s) : 3 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-ecran-zeit-1219 | — | aucune chaîne fautive (3 signalée(s) : 2 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-einstellen-a-1219 | — | aucune chaîne | **propre** |
| reprise/c2-einstellen-b-1219 | — | aucune chaîne | **propre** |
| reprise/c2-equipe-1219 | — | aucune chaîne | **propre** |
| reprise/c2-equipes-1219 | — | aucune chaîne | **propre** |
| reprise/c2-events-factures-1219 | — | aucune chaîne | **propre** |
| reprise/c2-faisable-1219 | — | aucune chaîne | **propre** |
| reprise/c2-fichen-1219 | src/modules/v2/kanal/chatEreignis.js | src/modules/v2/kanal/chatEreignis.js → src/modules/zwillingZustand/assistenten.js → src/data/backendFlag.js → src/lib/lohnEntscheide1111.js | **fautif** (banc keine-paie) |
| reprise/c2-getestet-1219 | — | aucune chaîne fautive (21 signalée(s) : 15 nouvelle(s) hors banc, 6 préexistante(s)) | **propre** |
| reprise/c2-integration-1219 | src/modules/v2/kanal/chatEreignis.js | src/modules/v2/kanal/chatEreignis.js → src/modules/zwillingZustand/assistenten.js → src/data/backendFlag.js → src/lib/lohnEntscheide1111.js | **fautif** (banc keine-paie) |
| reprise/c2-inverse-1219 | — | aucune chaîne fautive (3 signalée(s) : 2 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-krise-1219 | — | aucune chaîne | **propre** |
| reprise/c2-langsam-1219 | — | aucune chaîne fautive (1 signalée(s) : 1 nouvelle(s) hors banc, 0 préexistante(s)) | **propre** |
| reprise/c2-lernen-1219 | — | aucune chaîne | **propre** |
| reprise/c2-liste-karte-1219 | — | aucune chaîne fautive (29 signalée(s) : 23 nouvelle(s) hors banc, 6 préexistante(s)) | **propre** |
| reprise/c2-ma-optionen-1219 | — | aucune chaîne fautive (2 signalée(s) : 1 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-maquette-1219 | — | aucune chaîne fautive (38 signalée(s) : 32 nouvelle(s) hors banc, 6 préexistante(s)) | **propre** |
| reprise/c2-maxalter-1219 | — | aucune chaîne | **propre** |
| reprise/c2-modell-1219 | — | aucune chaîne fautive (1 signalée(s) : 0 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-modes-1219 | — | aucune chaîne fautive (1 signalée(s) : 1 nouvelle(s) hors banc, 0 préexistante(s)) | **propre** |
| reprise/c2-niveau4-1219 | — | aucune chaîne | **propre** |
| reprise/c2-nutzen-1219 | — | aucune chaîne | **propre** |
| reprise/c2-perf-1219 | — | aucune chaîne | **propre** |
| reprise/c2-pilot-1219 | — | aucune chaîne fautive (4 signalée(s) : 3 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-pilot-profil-1219 | — | aucune chaîne fautive (6 signalée(s) : 5 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-population-1219 | — | aucune chaîne fautive (38 signalée(s) : 32 nouvelle(s) hors banc, 6 préexistante(s)) | **propre** |
| reprise/c2-rechte-1219 | — | aucune chaîne fautive (4 signalée(s) : 4 nouvelle(s) hors banc, 0 préexistante(s)) | **propre** |
| reprise/c2-referenzen-1219 | — | aucune chaîne | **propre** |
| reprise/c2-registre-1219 | — | aucune chaîne | **propre** |
| reprise/c2-relecture-1219 | — | aucune chaîne fautive (8 signalée(s) : 5 nouvelle(s) hors banc, 3 préexistante(s)) | **propre** |
| reprise/c2-relecture-ecrans-1219 | — | aucune chaîne fautive (40 signalée(s) : 34 nouvelle(s) hors banc, 6 préexistante(s)) | **propre** |
| reprise/c2-reprise4-1219 | — | aucune chaîne fautive (1 signalée(s) : 1 nouvelle(s) hors banc, 0 préexistante(s)) | **propre** |
| reprise/c2-ressource-retour-1219 | — | aucune chaîne | **propre** |
| reprise/c2-ressources-1219 | — | aucune chaîne fautive (4 signalée(s) : 3 nouvelle(s) hors banc, 1 préexistante(s)) | **propre** |
| reprise/c2-rueckweg-1219 | — | aucune chaîne | **propre** |
| reprise/c2-signale-1219 | — | aucune chaîne | **propre** |
| reprise/c2-signale-cycle-1219 | — | aucune chaîne | **propre** |
| reprise/c2-solveur-1219 | — | aucune chaîne | **propre** |
| reprise/c2-solveur-schnell-1219 | — | aucune chaîne | **propre** |
| reprise/c2-stammqualitaet-1219 | — | aucune chaîne fautive (2 signalée(s) : 2 nouvelle(s) hors banc, 0 préexistante(s)) | **propre** |
| reprise/c2-vergleich-1219 | — | aucune chaîne fautive (1 signalée(s) : 1 nouvelle(s) hors banc, 0 préexistante(s)) | **propre** |
| reprise/c2-verstehen-1219 | — | aucune chaîne | **propre** |
| reprise/c2-zeit-1219 | — | aucune chaîne | **propre** |
| reprise/c2-zugang-1219 | — | aucune chaîne fautive (26 signalée(s) : 20 nouvelle(s) hors banc, 6 préexistante(s)) | **propre** |
| reprise/c2-zwilling-reel-1219 | — | aucune chaîne fautive (15 signalée(s) : 12 nouvelle(s) hors banc, 3 préexistante(s)) | **propre** |

**65 branches contrôlées · 3 avec chaîne fautive** : reprise/c2-chat-ereignis-1219, reprise/c2-fichen-1219, reprise/c2-integration-1219.
Les trois portent la MÊME chaîne (chatEreignis.js, arrivé par fusion de c2-chat-ereignis dans c2-fichen et c2-integration) : cas confié à C2-RELECTURE, non refait ici. Aucune autre branche n'a le défaut → rien à corriger sur `reprise/c2-paie-garde-1219`.

## Signalés hors banc (non fautifs) — cibles de paie atteintes par des modules partagés de l'app

| dernier maillon | occurrences |
|---|---|
| src/modules/fahrgemeinschaft/logic.js → src/lib/woche.js | 129 |
| src/lib/roles.js → src/lib/lohnKontoProfile.js | 90 |
| src/styles/refonte/index.js → src/styles/refonte/lohn.js | 81 |
| src/modules/bestaetigung/hooks.js → src/lib/woche.js | 9 |
| src/modules/einsatzsteuerung/wochePruefen.js → src/lib/woche.js | 8 |
| src/data/backendFlag.js → src/lib/lohnEntscheide1111.js | 7 |
| src/modules/zwillingRegler/stundenKette.js → src/lib/woche.js | 4 |
| src/modules/zwillingRegler/leitstand/kette.js → src/lib/woche.js | 3 |

Ces chaînes passent par des écrans (.jsx) ou des bancs, hors du périmètre du banc keine-paie ; elles existaient déjà sous la même forme pour les écrans V2 posés (V2Krise, V2Vergleich, V2LageKopf…).
