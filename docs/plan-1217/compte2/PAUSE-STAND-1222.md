**REPRISE le 23.12., 01:25 (Berlin), ordre du Chef.** Les missions sont dans `../planspiel-direkt-1223/CONTRAT-DIRECT-1223.md`. Ce tableau garde ce qui attend.

# Stand de chaque fenêtre du compte 2 à l'ARRÊT (22.12.2026, 14:37 à 14:45, Berlin)
Ordre du Chef : rien ne reprend avant la validation de la maquette. Pour reprendre : partir d'ici.

| Fenêtre | Branche @ sha | Reste |
|---|---|---|
| PLAN-MOTOR | c2/plan-motor-1222 @ e0f8852b8cd (P8 retenu) ; c2/plan-motor-werte-1222 @ 14d93e2f3aa (PRÊT) | suite complète P8 ; un rouge alte-iphones-1222 chez K9 |
| PLAN-EINSTELLEN | c2/plan-einstellen-p3-1222 @ 0ae95acc12a, pas PRÊT | 4 rouges UTC, suite Berlin, balayage des mots |
| INNEN-W1 | c2/planspiel-innen-w1-1222 @ 2262c49912d (contient l'apparence d'INTERIEURS-3) | règle commune Projektmanager / Projekte / Finanzen ; cinq parcours à revérifier sur innen-inhalt |
| INTERIEURS-3 | c2/planspiel-innen-inhalt-1222 @ 738c6fc36ba (contenus sans apparence, pas PRÊT) ; c2/planspiel-innen-modell-1222 @ 6494241ec98 (apparence gelée) | tour des lieux, suite, lot_fini |
| INNEN-W2 | c2/planspiel-innen-w2-1222 @ 4df15fcbf05, pas PRÊT | Unterkunft vide sur la vraie base (l'intérieur ne lit ni unterkunft_entscheidungen ni kandidaten), Fahrgemeinschaft 32 × « Ohne Fahrt » à vérifier, permis, mehrereFahrzeuge, 390 |
| INNEN-W3 | c2/planspiel-innen-w3-p3-1222 @ 2e9aca3731d ; dernier passé par la suite : f24ddbb8eca ; PRÊT : cc5228fda54 | suite, relevé, AU-4.2d, 4.2i, 4.2l, 4.6 ; « ResizeObserver loop » à isoler |
| PLAN-ABLAEUFE | c2/plan-leben-1222 @ 0f75772becf | conflit Fiche.jsx avec plan-hand ; AU-3b.9, 5.17 ; après VALIDÉ : rattrapage, Letzte Änderung, Warum? |
| ABNAHME | c2/plan-abnahme-1222 @ add6f25c4cd ; fiches sur le bus @ 3aef44ee80f | lot 0 sur la nouvelle base, 14 métiers, lundi 05:40 |
| LUECKEN-A | c2/montag-0540-1222 @ 37efbbb7ae3 ; c2/fix-ln-frisch-1222 @ b6e861b1d45 ; PRÊT c2/fix-klingel-1222 @ a288182f51e | banc du lundi, correction LN perdue sans message |
| PLAN-DESIGN | c2/plan-design-1222 @ 59fa60d80a9 (non livrée) ; PRÊT c2/plan-design-defauts-1222 @ 1be2f74671f | comparer à la maquette validée |
| PLAN-PROFILE | c2/plan-profile-kopf-1222 @ e7956e85951 ; PRÊT P5 ecc2398a841 | AU-5.15 Unterkunft, 13 profils ; rang de la direction et T5 après VALIDÉ |
| KONZEPT-RESTE | c2/konzept-reste-p13-1222 @ e116b21f29e | AU-6.18, retrait de P10 |
| KONZEPT-RECHTE | c2/konzept-rechte-audit-1222 @ 6497488dc34, pas PRÊT | matrice à rejouer ; hors Planspiel : fix:neuladen_nur_fehlende_datei_1222 (neuladung.js) |
| PLAN-DINGE | c2/plan-dinge-audit-1222 @ 750df021a97, pas PRÊT | deux bancs, suites ; fiche courte après VALIDÉ |
| PLAN-QUELLEN | c2/plan-abweichung-1222 @ a6649cca962, pas PRÊT ; PRÊT : c2/fix-lesung-prod-1222 @ feb1247af8b (h93), c2/fix-lesung-vollstaendig-1222 @ f3a4b2452d3 (h94) | AU-2.8, états globaux |
| ROUGES-SUITE | c2/h94-rouges-1222 @ 490dadadb4d ; c2/planspiel-tempo-1222 @ 5abc9dc98a6 | passe finale ; ma-optionen-1219 |
| KONZEPT-ABDECKUNG | c2/konzept-fiche-inventar-1222 @ 4cb3b873570 (PRÊT) | rond « J » sur « Fragen » au téléphone |
| PLAN-STUNDE | c2/plan-stunde-p2-1222 @ 29652e9ec57 (dernier connu) | semaine entière 300/360, 450/435 |
| UEBERNEHMEN | c2/plan-hand-1222 @ 7749bad2d98 (PRÊT) | Nachtrag, LN, personne ; Ketten du Kompass |
| Réunion h94 (COORD2) | reprise/c2-hotfix-h94-1222 @ b9a53bf7539 « EN PAUSE » ; build passe, P1 à P4 = 0 ; ni posé ni allumé | suite entière et app montée pas faites sur ce sha ; LIENS à régénérer ; pas réunis : tout ce qui attend VALIDÉ, RECHTE, K9 c2cb3002d09 (conflit) |

## Complété à 15:55 (Berlin) : derniers états reçus, tout est arrêté
| Fenêtre | Branche @ sha | Reste |
|---|---|---|
| PLAN-REGLER | c2/regler-audit-1222 @ 1e23e7d4643 (tout est poussé) ; c2/plan-regler-1222 | livraison pas terminée |
| NICHT-GELESEN | c2/nicht-gelesen-p12-1222 @ fe999817da7 | voir sa fiche |
| UEBERNEHMEN | c2/plan-hand-1222 @ 134006a11be ; dernier PRÊT 7749bad2d98 | voir sa fiche |
| PS-WENN-EINS | c2/planspiel-wenn-eins-p11-1222 @ 358152be09c ; P8 @ 9c71a4501df PRÊT | voir sa fiche |
| VITESSE-SERVEUR | c2/vitesse-serveur-p12-1222 @ 3186a85de8f | |
| VITESSE | reprise/c2-hotfix-css-start-1222 @ 58fa295256e ; c2/vitesse-planspiel-schnell-1222 @ 0be8eeb447f | vraie correction de l'écran de démarrage |
| SIM-KERN | c2/plan-simkern-1222 @ e9811ca365b | |
| CSS-RESSOURCEN | c2/planspiel-zugang-1222 @ 854ac657025 ; c2/css-v2-titres-1222 @ 9f524114c68 | |
| ENTSCHEIDUNG-2 | c2/ps-konzept-daten-stadt-1222 @ ab884546cf6 ; dernier contrôlé a5d6e6c9d16 | |
| PLAN-BILD | c2/plan-bild-ruhe-1222 @ 6e4aaa5a77b ; c2/plan-bild-lesen-1222 @ b7d66dff516 | |
| KONZEPT-OPTIMUM | c2/konzept-optimum-1222 @ 0798ea5c4a1 | |

Compte 4 : 17 fenêtres sur 17 arrêtées (`compte4/ETAT-COORD4.md`, 13:58Z).

## Mise à jour du soir (22.12.2026, après l'audit V2 du Chef)
- **Production = h93c** `c38833ce6b3`, `index-DcEA9gKU.js`, inscription n°194 : les deux défauts ci-dessous sont posés (Ersatz + horaire du collègue, Material de demain). h94 reste en pause.
- **Maquette** : l'envoi de 15:41 n'a pas été validé (audit V2 du Chef : « on ne peut pas valider »). Tout l'audit V2 est corrigé en place dans la maquette ; l'état est dans `maquette-1222/ATTENTE-VALIDATION.md`. L'ARRÊT reste en vigueur pour toutes les fenêtres.
- **Moteur plan1222** : trois règles d'horloge corrigées dans le noyau de la maquette, à porter dans h94 avec leurs tests : `compte2/MOTEUR-HORLOGE-1222.md` et `.diff`.
- **Réglages** : état réel relevé (lecture seule) et lot à faire après validation : `compte2/REGLAGES-ETAT-1222.md`. Aucune valeur n'a été écrite en production.

## Défauts de l'app en service, à poser dès que le Chef dit oui au hotfix
1. « Ersatz vorbereiten » : l'horaire changé par un collègue revient à l'ancien. c4/fix-ersatzkette-horaire-1222 @ 0eb7b468bd0, à porter sur h93b (de45199782f).
2. Téléphone des Mitarbeiter, après 13:00 : pour demain il montre le Material d'aujourd'hui. c4/fix-mappe-morgen-h93-1222 @ e818d807ead, un commit sur h93, prêt.
