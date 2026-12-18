# AUDIT PROFOND · concept §04 et §05 (compte 2, fenêtre C2-AUDIT-04-05, lot F20)

Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` lignes 239–369. Base : `origin/reprise/pose-1217-l` @ 6a43136fc0.
Branches lues en plus : `reprise/c2-reprise4-1219` (4.1–4.3), `reprise/c2-modell-1219` et `reprise/c2-integration-1219` (5.1, 5.2),
`reprise/c2-solveur-1219` (5.1 inventaire), `reprise/v2-warum-1218` (5.2 écran, compte 1).
Méthode (FILE-LOTS « AUDIT ») : chaque exigence → fichier:ligne ou « fehlt » ; verdict OK / OUBLI / ERREUR / MANQUE / LANGUE.
Rien de déjà prouvé n'a été relancé (§0bis) ; seuls les écarts corrigés ont un banc nouveau.

## Synthèse

| | OUBLI | ERREUR | MANQUE | LANGUE |
|---|---|---|---|---|
| trouvés | 1 | 1 | 6 | 0 |
| corrigés ici (clé `concept:v2_audit_04_05_1219`, AUS) | 1 | 0 | 2 | — |
| signalés (zone interdite, lot gardé ou banc d'un autre lot) | 0 | 1 | 4 | — |

Corrections : `src/modules/v2/ansicht/arbeitsstand.js`, `src/modules/v2/ansicht/ArbeitsstandMarke.jsx` (+ une ligne complétée dans 7 écrans V2),
`src/modules/v2/ausfuehrung/tauschVerlauf.js`, `src/modules/v2/dossier/belegStand.js`.
Banc : `src/modules/v2/ansicht/__tests__/audit-04-05-1219.test.jsx` (10 tests, UTC + Europe/Berlin). Fiche : `docs/schalter/concept-v2-audit-04-05-1219.md`.

## §04 · Ce qui a été intégré et ce qui reste à vérifier

### 4.1 Évolution entre les deux revues — colonne « Point d'appui »
Déjà prouvé (non refait) : `reprise/c2-reprise4-1219` `src/modules/v2/modell/__tests__/parcours-concept-4-1-4-2.test.js:32` (T01–T07, T15, T16 présents, garde-fous Tausch et Lexoffice) et `docs/v2-1216/reprise/concept-4-1.md`.

### 4.1 — colonne « Travail V2 qui reste utile » (non couverte par C2-REPRISE4)

| Exigence | Preuve | Verdict |
|---|---|---|
| Netz : toute opération transversale interroge le droit effectif du geste | `src/modules/v2/ausfuehrung/tore.js:95`, `:109` (recht ≠ true → seulement Vorschlag) ; `ausfuehrung/vorpruefung.js:17` (« recht » est un changement essentiel) ; `autonomie/zulaessigkeit.js:67` | OK |
| Planning : distinguer accord, inscription au plan, confirmation au salarié, résultat | `ausfuehrung/wirkung.js:56` s'arrêtait à « eingetragen » (3 états) → **ajout** `ausfuehrung/tauschVerlauf.js` (4 étapes, aucune sautée) | MANQUE → **corrigé** |
| Ressources : protection contre les appels répétés | `ausfuehrung/ausfuehren.js:50` (même clé de requête) | OK |
| Ressources : réserver unités et intervalles dans le scénario global | `szenario/gesamt.js:39`, `ressourcen/fahrzeug.js` (couplage commun), `zeit/vertraege.js` slotUeberbucht | OK |
| Argent : retirer toute promesse d'envoi des pièces après 72 h | serveur : `supabase/migrations/20261214160200_geld_lexoffice_nie_automatisch.sql:80` (`lexoffice_nie_automatisch` toujours vrai) ; client : la phrase « Tankbelege gehen nach Ankündigung in ${frist} automatisch an Lexoffice » existe encore dans `src/modules/kraftstoff/geldAutopilot1214.js:50` (chemin mort tant que la migration tient ; figée par `src/__tests__/auto-geld-1214/geld-autopilot-karte.test.jsx`) | MANQUE → **signalé** |
| Argent : le coût simulé n'autorise aucun transfert | `ausfuehrung/tore.js` (aucune transmission depuis une simulation) ; `autonomie/zulaessigkeit.js:14` | OK |
| Administration : relier la conséquence à la vacation et au propriétaire du dossier | `propagation/ereignisse.js:73` (`nachweis_ablauf` → `betroffene_schichten`), `:26` (destinataires) ; `dossier/entscheidung.js:54` (`verantwortlich`) | OK |
| LN : transporter objet, version, cas, échéance et retour attendu | `ansicht/warum/modell.js:91` `fallLink` porte id, version, état, Baustelle, Schicht — **pas l'échéance ni le retour attendu** ; `zwillingRegler/premium/hebelKlick.js` ne passe que `{ view, anker }` | MANQUE → **signalé** (zone `ansicht/warum` = compte 1, Lot C) |
| Terrain : rattacher les rappels au même incident | `dossier/vorfall.js:9`, `:56` (un geste par résultat attendu, doublons à part) | OK |
| Terrain : vérifier le destinataire, contrôler l'issue après transfert | `propagation/ereignisse.js:88` (« beim berechtigten Empfänger angekommen »), `:103` | OK |
| Communication : une relance attend un résultat précis ; la réponse annule les rappels inutiles | `propagation/benachrichtigung.js:16`, `:79`, `:80` | OK |

### 4.2 Parcours à conserver et à prolonger
Déjà prouvé (non refait) : présence + clé de chaque parcours, `parcours-concept-4-1-4-2.test.js:67` ; T10 rejoué (`:83`).

| Réutilisation proposée | Preuve | Verdict |
|---|---|---|
| T08 : visibilité de la bande premium sur chaque largeur | aucun banc de largeur sur `zwillingRegler/premium/bandPremiumReste.jsx` | MANQUE → **signalé** (lot F12 C2-ZUGANG / F17 C2-LANGSAM) |
| T09 : lits prouvés, nuits manquantes, « prêt » seulement si besoins obligatoires vérifiés | `ressourcen/betten.js:29`, `:97`, `:131` | OK |
| T10 : ouvrir vacation et constat, revenir à la pièce | C2-REPRISE4 `:83` | OK |
| T11 : garder l'origine du diagnostic au retour | `ansicht/warum/ruecksprung.js` (compte 1) ; moteur `dossier/warumSchema.js` (c2-integration) | OK |
| T12 : rapprocher les alertes d'une même cause, portée sur les engagements | `dossier/vorfall.js` côté V2 ; `projekte/components/LvWaechter.jsx` non relié | MANQUE → **signalé** (zone B, projets manuels) |
| T14 : calcul sur toute la sélection, relecture à l'application | `ausfuehrung/vorpruefung.js:40` | OK |
| N24 : séparer absence de tâche, objectif non mesuré, mission perso, cas commun | `ansicht/mz/modell.js:51` (zone V2-MZ) | OK (lu seulement) |
| N25–N27 : un dossier commun par décision | `dossier/entscheidung.js:71` | OK |
| N28 : pièce reçue, association confirmée, contrôle, acceptation | aucun moteur V2 ne distinguait les quatre états → **ajout** `dossier/belegStand.js` | OUBLI → **corrigé** |

### 4.3 Ce que le correctif de couverture résout déjà
Déjà prouvé (non refait) : `reprise/c2-reprise4-1219` `src/modules/v2/personal/__tests__/abdeckung-concept-4-3.test.js:53`, `:71`, `:93` (trois états, « si les incertitudes se levaient », unicité, clé an et aus). Verdict : OK.

### 4.4 Évolution parallèle et registre de livraison

| Exigence | Preuve | Verdict |
|---|---|---|
| Une ligne par fonction : révision, module/écran, clé principale, clés dépendantes, profil, migration, cas de recette, preuve test, activation, retour | `docs/v2-1216/REGISTRE-LIVRAISON.md:14` (14 colonnes), généré par `scripts/v2-registre/registre.mjs` | OK |
| États documenté → codé → intégré → testé → activé → observé ; garder le dernier état démontré | `scripts/v2-registre/registre.mjs:145`, `:146`, `:241` | OK |
| Une tuile transmet dossier, période et retour à la liste (« restent à tester ») | aucun banc ne prouve les trois points ensemble pour les tuiles du cockpit, du réseau et de la vue personnelle | MANQUE → **signalé** (hôtes épinglés NetzCockpit.jsx, MeinZwilling.jsx, LeitstandPremium.jsx) |

## §05 · Les objets et leurs dépendances

| Section · exigence | Preuve | Verdict |
|---|---|---|
| 5.1 les 14 niveaux, identité, faits, relation | `reprise/c2-integration-1219` `src/modules/v2/modell/ebenen.js:19` ; banc `modell/__tests__/ebenen-1219.test.js:12` ; modell (auftrag, lv, ressourcen) | OK (non refait) |
| 5.1 motif d'absence dans son module, jamais de ville | `ebenen.js` VERBOTEN ; `personal/motor.js` | OK |
| 5.2 schéma « Pourquoi ? », clic véhicule, source de chaque conclusion, point de départ au retour | moteur `dossier/warumSchema.js` (c2-integration), banc `dossier/__tests__/warum-schema-1219.test.js:32`, `:53`, `:65` ; écran `ansicht/warum/` (compte 1) | OK (non refait) |
| 5.3 relation : début, fin, source, version, lecture, vérification, visibilité ; obligatoire / alternative / facultative / provisoire | `dossier/beziehung.js:3`–`:9`, `:17`, `:77` | OK |
| 5.3 quantité minimale (3 passagers + 1 conducteur = 4 places) | `ressourcen/fahrzeug.js:7` | OK |
| 5.3 condition temporelle (préparation + trajet dans l'intervalle) | `modell/ressourcen.js:103` | OK |
| 5.3 dépendance secondaire (personne reposée) | `personal/motor.js:108` | OK |
| 5.3 propagation sans boucle, chaque chemin conservé | `dossier/graph.js:5`, `:50` ; `propagation/dossier.js:60` | OK |
| 5.3 un seul vocabulaire de la relation | `dossier/beziehung.js:17` BINDUNGEN (`alternativ`, `fakultativ`, `provisorisch`) ≠ `zeit/vertraege.js:19` RELATION_ARTEN (`alternative`, `optional`, `vorlaeufig`) | ERREUR → **signalé** (zeit aktiviert ; doublon de vertraege.js traité par F29 C2-168-APPELANT) |
| 5.4 identifiants natifs, copie distincte avec origine, homonyme jamais fusionné, « nicht zugeordnet » avec candidats et fonction | `dossier/identitaet.js:19`, `:31`, `:49`, `:67` ; `dossier/lesen/projekte.js:7` | OK |
| 5.4 un déplacement de bloc ne fait pas disparaître l'historique | `modell/entscheidung.js:198` | OK |
| 5.5 trois états de travail (réel, copie, décision) ; une copie n'écrit jamais | `zeit/vertraege.js:20` ARBEITSSTAENDE | OK |
| 5.5 « Toute vue affiche en permanence son état de travail » | le contrat ARBEITSSTAENDE n'était lu par aucun écran ; le bandeau « Kopie » devient le bandeau des sources quand les données réelles sont lues, sans mot d'état → **ajout** `ansicht/ArbeitsstandMarke.jsx` dans 7 écrans V2 | MANQUE → **corrigé** |
| 5.5 une publication différée porte un libellé spécifique | `zeit/zeitachse.js:172` (« Woche nicht veröffentlicht ») | OK |
| LANGUE : textes visibles des moteurs §5 | aucun mot français dans les chaînes de `dossier/*`, `zeit/vertraege.js`, `modell/ebenen.js`, `dossier/warumSchema.js` | OK |

Écrans non montés (zones d'autres lots) : `ansicht/ergebnis/V2Ergebniskontrolle.jsx` (lot 9 de la COORDINATION 1), `ansicht/mz/V2MeinZwilling.jsx`, `ansicht/terrain/V2TerrainLeitung.jsx`, `ansicht/terrain/V2TerrainMa.jsx` — la marque y est à poser par leurs lots (une ligne complétée à côté de `<KopieBand />`).

## BESOIN COMPTE 1
1. `src/modules/v2/ansicht/warum/modell.js:91` `fallLink` — ajouter l'échéance et le retour attendu au lien du cas (4.1 « LN »).
2. Tuiles cockpit / réseau / vue personnelle (NetzCockpit.jsx, MeinZwilling.jsx, LeitstandPremium.jsx, épinglés) — un banc qui prouve dossier + période + retour à la liste (4.4).
3. `src/modules/kraftstoff/geldAutopilot1214.js:50` — retirer la phrase des 72 h (avec son banc `geld-autopilot-karte.test.jsx`) ou la garder seulement derrière l'inverse de 20261214160200 (4.1 « Argent »).
4. `projekte/components/LvWaechter.jsx` — relier les alertes LV d'une même cause au dossier d'incident V2 (4.2 T12 ; projets : manuel).
5. Un seul vocabulaire de relation (5.3) : `zeit/vertraege.js` RELATION_ARTEN vs `dossier/beziehung.js` BINDUNGEN — avec F29.
6. Monter `ArbeitsstandMarke` dans `ansicht/ergebnis`, `ansicht/mz` et `ansicht/terrain` (5.5) : une ligne complétée à côté de `<KopieBand />`, `stand="auto"` pour ergebnis.
7. T08 : banc de largeur de la bande premium (F12 ou F17).

Lohn/Projekte : manuell, auf Wunsch des Chefs — aucun fichier de paie ouvert ; aucun projet automatisé.
