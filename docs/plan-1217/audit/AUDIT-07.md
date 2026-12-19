# AUDIT-07 — §07 « Le moteur de faisabilité globale », ligne par ligne

Fenêtre **C2-AUDIT-07** (COORDINATION 2, lot F22), 19.12.2026. Branche `reprise/c2-audit-07-1219`, créée depuis
`origin/reprise/pose-1217-l`, avec **`origin/reprise/c2-faisable-1219` fusionnée** (nécessaire : deux écarts sont dans `szenario/anfrage.js`).

Sources relues (toutes branches poussées, pas seulement main) : `pose-1217-l` (moteurs R-B `personal`, R-C `ressourcen`, `szenario`),
`reprise/c2-faisable-1219` (7.1, 7.2, 7.5), `reprise/c2-equipe-1219` (7.6, 7.7), `reprise/c2-ressources-1219` (7.8, 7.9),
`reprise/c2-solveur-1219` (inventaire, trajet, préférences 7.3), `reprise/c2-perf-1219` / `c2-solveur-schnell-1219` (borne, vitesse).
Méthode §0bis : lecture seule de l'existant ; aucun banc existant relancé, sauf ceux dont j'ai modifié la cible.

Abréviations des préfixes : **[L]** = `origin/reprise/pose-1217-l` ; **[F]** = `c2-faisable-1219` (fusionnée ici) ;
**[E]** = `c2-equipe-1219` ; **[R]** = `c2-ressources-1219` ; **[S]** = `c2-solveur-1219` ; **[A]** = cette branche.

Verdicts : **OK** · **OUBLI** (rien n'existe) · **ERREUR** (le code fait autre chose) · **MANQUE** (partiel) · **LANGUE** (texte non allemand / code brut dans un texte).

## 7.1 Le calcul attendu

| # | Exigence | Preuve (fichier:ligne) | Verdict |
|---|---|---|---|
| 1 | Demande = engagements protégés, besoins nouveaux, période, état de référence, contraintes, objectif | [F] `src/modules/v2/szenario/anfrage.js:29` (`ANFRAGE_TEILE`), `:46` (`anfragePruefen`) ; banc `szenario/__tests__/faisable-1219.test.js:24` | OK |
| 2 | Sortie : plans réalisables, incompatibilité expliquée ou réponse incomplète | [F] `anfrage.js:31` (`ANTWORT`), `:285` (forme de la réponse) ; banc `faisable-1219.test.js:32`, `:49` | OK |
| 3 | Chaque résultat mentionne son domaine de validité | [F] `anfrage.js:274` (`geltung`), recopiée dans chaque plan | OK |
| 4 | Le contrôle par chantier garde sa place (vérification rapide) | [L] `src/lib/zwilling/machbarkeit.js` inchangé (cité `personal/motor.js:5`) | OK |
| 5 | « mobilisable localement » distinct de l'affectation compatible avec la semaine | [F] `anfrage.js:266` ; banc `faisable-1219.test.js:44` | OK — **mais LANGUE** : le texte montrait les codes bruts (`nicht_moeglich`, `zu_bestaetigen`) → **corrigé** [A] `anfrage.js:272` (mot allemand du kern `ZUSTAND_TEXT` : « nicht möglich ») |

## 7.2 Construction d'une solution (les neuf étapes)

| # | Exigence | Preuve | Verdict |
|---|---|---|---|
| ① | Figer l'état de départ (versions plan, absences, qualif., besoins, véhicules, matériel, réservations, règles) | [L] `szenario/nachweis.js:23` (`fingerabdruck`, par domaine) ; [F] `anfrage.js` étape 1 | OK |
| ② | Étendre la fenêtre (vacations voisines avant/après) | [F] `anfrage.js:61` (`vorbereiten`, ±660 Min.) ; banc `faisable-1219.test.js:71` | OK |
| ② | Une nuit qui traverse un lundi reste une seule mission | [L] `kern/zeit.js:197-202` (`schichtSegment` : fin ≤ début → lendemain) ; banc `faisable-1219.test.js:84` | OK |
| ③ | Développer les besoins en postes, rôles obligatoires, alternatives, fractionnement admis | [L] `kern/vertrag.js:5` (`posten`, `pflicht`, `teilbar`) ; [F] `anfrage.js` étape 3 | OK |
| ④ | Protéger l'existant ; indisponibilité avérée → rouvrir seulement la ressource concernée | [L] `personal/motor.js:332-333` (« on rouvre ce seul poste, ch. 7.2 ④ ») ; [F] `anfrage.js` (voisins protégés) | OK |
| ⑤ | Écarter les incompatibles ; catégorie distincte « à confirmer » | [L] `personal/motor.js:170` (`kandidatPruefen`), `:97` (`UNSICHER`) | OK |
| ⑥ | Ressources les plus rares d'abord ; ressources partagées sur toutes les demandes ; retour sur un choix temporaire | [L] `personal/motor.js:218` (tri par nombre de candidats), `:215` (`suchen`, solveur commun `ziel/loeser.js`) ; [L] `ressourcen/zuteilung.js` (chemins augmentants) | OK |
| ⑦ | Effets associés : trajets, places, nuits, équipements, quantités LV, responsables | [L] `szenario/gesamt.js:37` (personnel + véhicules + lits + matériel, même segment) ; [L] `gesamt.js:70` (`projektDomaene`, clé modell) ; [S] `szenario/modellRessourcen.js:27` (inventaire, trajet) | OK |
| ⑧ | Comparer : éliminer les violations fermes ; couverture, coûts connus, réserve, temps restant, changements, dépendances | [F] `anfrage.js:106` (`planBewerten`), `:155` (`planRang`) ; banc `faisable-1219.test.js:91` | OK |
| ⑨ | Explication : ressources disputées, plus petit changement connu, vérifications restantes | [F] `anfrage.js:260` (étape 9) | OK |

## 7.3 Contraintes et préférences

| # | Exigence | Preuve | Verdict |
|---|---|---|---|
| 1 | Personnel : identité, aptitude, indisponibilité, chevauchement, obligations, enchaînement | [L] `personal/motor.js:170-203`, `:106` (`konflikt` : chevauchement + repos 660 Min.) | OK |
| 2 | Trajet : temps de transfert, conducteur et places, départ possible | [S] `szenario/modellRessourcen.js` (domaine `anfahrt`, « Fahrzeit nicht gemessen ») ; [R] `ressourcen/kalender.js:39` (`mitfahrtPruefen`) | OK |
| 3 | Véhicule : intervalle complet, état autorisé, capacité | [L] `ressourcen/fahrzeug.js:50`, `:93` | OK |
| 4 | Logement : lits réels à chaque nuit, réservation valable | [L] `ressourcen/betten.js:49` (`bedarfNaechte`), `:78` | OK |
| 5 | Matériel : stock, état, lieu, préparation, livraison, restitution | [L] `ressourcen/material.js:77` ; [S] inventaire ; [R] `kalender.js` (retour + contrôle + transfert 60 Min.) | OK |
| 6 | Projet : bon lot, quantité autorisée, validité | [L] `szenario/gesamt.js:70` → `modellTeil.js` (`projektDomaene`, seulement clé `concept:v2_modell_1218` AN) | OK (derrière la clé modell) |
| 7 | Bureau : titulaire ou suppléant autorisé, disponibilité avant le délai | [L] `ressourcen/buero.js:43` (`bueroPruefen`) — **non branché dans `gesamtPruefen`** | **MANQUE** — non corrigé : la source (Vertretungsplan) passe par `tagesbericht/vertretungQuelle.js`, fichier de la liste paie (jamais ouvert) → **BESOIN COMPTE 1** |
| 8 | Préférences personnel / logement / trajet (continuité, compétences rares, nuits vides, km, charge) | [S] `ziel/praeferenzRang.js` + `modell/ressourcen.js:172` (`PRAEFERENZ_REIHE`) | OK |
| 9 | Préférences véhicule (retour pratique, immobilisation, secours libre), matériel (moins de transferts, réserve), projet (utilisation régulière), bureau (répartir la file) | fehlt | **MANQUE** — non corrigé : aucune de ces grandeurs n'est lue dans l'app (pas de lieu de retour du véhicule, pas de transferts planifiés) ; une préférence non mesurée passe en dernier (`modell/ressourcen.js:174-177`) : rien d'inventé. À reprendre quand les sources existeront |
| 10 | Aucune préférence ne lève une contrainte obligatoire | [S] `modell/ressourcen.js:175-177` ; banc `ziel/__tests__/praeferenz-rang-1219.test.js` | OK |
| 11 | Donnée obligatoire absente → jamais « prêt », scénario exploratoire calculable | [L] `personal/motor.js:37` (`pflichtQuellen`, règle des trois états) ; banc `faisable-1219.test.js:137` | OK |

## 7.4 Comment éviter les faux résultats favorables

| # | Exigence | Preuve | Verdict |
|---|---|---|---|
| 1 | Intervalles [début inclus, fin exclue) ; contigus ⇒ encore préparation, trajet, repos | [L] `kern/zeit.js:4`, `:46` ; `personal/motor.js:106` (repos sur deux segments contigus) ; [S] trajet | OK |
| 2 | Conducteur et véhicule séparés ; conducteur manquant ⇒ recalculer tous les passagers | [L] `ressourcen/fahrzeug.js:76` (`fahrerStand`), en-tête l. 18-19 | OK |
| 3 | Unité physique ≠ stock fongible ; entrées/sorties/indisponibilités par site dans le temps | [L] `ressourcen/material.js` (découpage aux bornes, par lieu) ; [S] inventaire par n° | OK |
| 4 | Nuitées-personnes par nuit civile locale ; une nuit ne valide pas la période | [L] `ressourcen/betten.js:49` ; [R] banc `ressourcen/__tests__/c2-ressourcen-1219.test.js:28` | OK |
| 5 | Personne sans réponse jamais « disponible avec certitude » **et afficher l'effet de son acceptation et de son refus** | [L] `personal/motor.js:97` (gardée « zu bestätigen ») ; l'effet oui/non : **fehlt** partout | **OUBLI** → **corrigé** [A] `src/modules/v2/personal/antwortWirkung.js` (Zusage / Absage sur copie), porte `antwortTor.js`, clé `concept:v2_antwort_1219` AUS ; banc `personal/__tests__/antwort-wirkung-1219.test.js` |
| 6 | Recalculer les engagements déjà servis après l'ajout d'un chantier | [L] `szenario/neueBaustelle.js:63-79` | OK |

## 7.5 Degré de certitude du moteur

| # | Exigence | Preuve | Verdict |
|---|---|---|---|
| 1 | Cinq cas (prêt, conditionnel, incompatibilité, recherche interrompue, sources insuffisantes) | [F] `anfrage.js:175` (`gewissheit`) ; banc `faisable-1219.test.js:110-150` | OK |
| 2 | « Prêt » dit **les versions lues** et la prochaine échéance | échéance : [F] OK ; versions lues : **fehlt** | **MANQUE** → **corrigé** [A] `anfrage.js:200` (« Gelesene Stände: <sources lues>, Stand <empreinte> ») ; banc `faisable-1219.test.js:111` adapté |
| 3 | Hypothèses : aucune ressource réelle consommée | [F] banc `faisable-1219.test.js:102` | OK |
| 4 | « optimal » seulement avec preuve selon un objectif explicite | [F] `anfrage.js:202` (« Optimal bezogen auf das angegebene Ziel, unter den geprüften Varianten ») | OK |
| 5 | Premier lot : calcul déterministe et vérifiable ; solveur spécialisé selon temps de calcul | [L] `personal/motor.js` (déterministe, borne 200 000) ; mesures `docs/v2-1217/perf/MESSUNG-F13.md` (branche `c2-solveur-schnell-1219`) | OK |

## 7.6 Comment prouver qu'une équipe existe vraiment

| # | Exigence | Preuve | Verdict |
|---|---|---|---|
| 1 | Entrée par poste : identité, fonction, site, plage, taille/composition, « 3 SI » = 3 postes | [L] `kern/vertrag.js:5` (`anzahl`, `team`) | OK |
| 2 | Entrée par poste : créneaux alternatifs admis, **priorité contractuelle** | créneaux : [L] `szenario/neueBaustelle.js:23` (`termine`) ; priorité : seulement l'ordre d'entrée et `geschuetzt` (`ressourcen/zuteilung.js:3`), aucun champ de priorité dans le contrat | **MANQUE** — non corrigé : le contrat `kern/vertrag.js` appartient à R-A (« les autres lots importent, ne modifient pas ») → proposé en BESOIN COMPTE 1 |
| 3 | Réunir les autres missions qui mobilisent les mêmes ressources, hors filtre visuel | [L] `personal/motor.js` (`zuteilungen` hors demande = occupé) | OK |
| 4 | Droits restreints : seulement le conflit autorisé | [E] `personal/teamNachweis.js:87` (`erlaubteBaustellen`) ; banc `team-nachweis-1219.test.js:107` | OK |
| 5 | Une identité traverse les fonctions ; préparation et transfert ; validité des pièces sur toute la période | [L] `personal/motor.js:175` (qualification sur TOUT le segment) ; [S] trajet | OK |
| 6 | **Candidats incertains conservés pour une seconde simulation explicitement conditionnelle** | fehlt (le moteur les garde « zu bestätigen », aucune seconde simulation) | **OUBLI** → **corrigé** avec 7.4 n° 5 ([A] `antwortWirkung.js`, cas du renfort fictif) |
| 7 | Tableau A·SI (X,Y) / B·SA (X) ; si Y disparaît, preuve du manque lisible | [E] banc `team-nachweis-1219.test.js:36-55` | OK |
| 8 | Borne sur le manque, raison de l'arrêt ; un échec ne prouve aucune impossibilité | [E] `teamNachweis.js` (`schranke`) ; banc `:86` | OK |
| 9 | Sortie du contrôle (totaux, tenus, ouverts, communs, confirmations, sans solution, blocs, équipes, Std. prêtes) | [E] `teamNachweis.js` (`kontrolle`) ; banc `:57`, `:74` | OK |

## 7.7 Nouveau chantier et comparaison A/B

| # | Exigence | Preuve | Verdict |
|---|---|---|---|
| 1 | Date imposée : postes fictifs, engagements protégés, heures demandées / ensemble / conditionnelles / prêtes | [L] `szenario/neueBaustelle.js:48` ; banc `szenario/__tests__/szenario.test.js` | OK |
| 2 | Date négociable : chaque départ, week-end si permis, séjour entier, continuité | [L] `neueBaustelle.js:23-26` | OK |
| 3 | Jours-personnes dispersés : 0 Std. prête sur 16 Std. | [L] `neueBaustelle.js:68` (`theoretisch`) ; [E] banc `team-nachweis-1219.test.js:74` | OK |
| 4 | Variante sans solution : modification précise et chiffrée ; division seulement sur règle du projet ; hypothèses et effets visibles | [E] `szenario/aenderung.js:46`, `:101` ; banc `aenderung-1219.test.js` | OK |

## 7.8 Logement, matériel et mobilité sur le même calendrier

| # | Exigence | Preuve | Verdict |
|---|---|---|---|
| 1 | Hébergement : arrivée incluse, départ exclu ; réservation globale = capacité, pas preuve | [L] `ressourcen/betten.js` (en-tête l. 14-20) ; [R] banc `c2-ressourcen-1219.test.js:28` | OK |
| 2 | Stock interchangeable : 2 × 2 radios = 4 ; erreur de saisie corrigée sur copie ; retransmission unique | [L] `material.js` (`einmalJeZeile`) ; [R] `kalender.js` (`korrekturAnwenden`) ; banc `:36` | OK |
| 3 | Matériel individualisé : n° une seule fois, retour 6 h sur A → B après contrôle et transfert | [S] inventaire ; [R] `kalender.js:25` (`NACHLAUF_MIN = 60`) ; banc `:55` | OK |
| 4 | Mobilité : conducteur, véhicule, sièges, trajet ; place sans trajet inutilisable ; équipe modifiée ⇒ nouvelle vérification | [R] `kalender.js:39` ; banc `:67-100` | OK |
| 5 | Éviter le double retrait ; réservation réelle rapprochée = preuve ; identité ambiguë ⇒ rapprochement | [R] `kalender.js` (`verbrauchAbgleichen`) ; banc `:104-128` | OK |
| 6 | Cohérence de la documentation | [R] `ressourcen/kalender.js:11` cite la fiche `docs/schalter/concept-v2-ressourcen-kalender-1219.md`, **qui n'existe pas** (la fiche réelle est `concept-v2-ressourcen-1219.md`) | **ERREUR** (commentaire seulement, aucun effet) — non corrigé ici pour ne pas lier cette branche à `c2-ressources-1219` : une ligne à corriger dans cette branche |

## 7.9 Le justificatif de faisabilité remis à la Disposition

| # | Exigence | Preuve | Verdict |
|---|---|---|---|
| 1 | Une ligne par engagement : personnes, validité, ressources et preuves, réserve, première échéance à risque | [L] `szenario/nachweis.js:44` ; [R] `ressourcen/nachweisDokument.js:35` (document allemand) | OK |
| 2 | Détail d'un conflit : besoins concurrents, ressources distinctes, motifs autorisés, alternative testée | [L] `nachweis.js` ; [R] banc `c2-ressourcen-1219.test.js:150` | OK |
| 3 | Modification d'un élément utilisé ⇒ à revoir ; variante conservée garde son instantané | [L] `nachweis.js:101` (`nachweisVeraltet`) ; [R] banc `:155` | OK |
| 4 | Remis à la Disposition (écran) | [R] `ansicht/ressourcen/V2Nachweis.jsx:50`, monté par `nachweisHost.jsx:17` sous l'écran Krise (clé `concept:v2_ressourcen_1219` AUS) | OK |
| 5 | Vérification finale (ch. 14) sur les versions courantes | [L] `ausfuehrung/vorpruefung.js:51`, `ausfuehrung/tore.js:110` (« neu prüfen ») | OK |

## Bilan

| Classe | Nombre | Corrigés ici |
|---|---|---|
| OUBLI | 2 (7.4 n° 5 ; 7.6 n° 6 — même lacune) | 2 |
| ERREUR | 1 (7.8 n° 6, commentaire) | 0 (signalé) |
| MANQUE | 4 (7.3 n° 7 ; 7.3 n° 9 ; 7.5 n° 2 ; 7.6 n° 2) | 1 (7.5 n° 2) |
| LANGUE | 1 (7.1 n° 5) | 1 |

Écart de génération constaté en passant : `c2-faisable-1219` n'avait pas régénéré `schalterManifest.json` (sa clé était lue par le
code sans figurer au manifeste) — régénéré ici par `node scripts/messung-schalter-manifest.mjs`.

## Ajouts de cette branche

- `src/modules/v2/personal/antwortWirkung.js` (pur) + `antwortTor.js` (porte), clé **`concept:v2_antwort_1219`** AUS, fiche
  `docs/schalter/concept-v2-antwort-1219.md` (**Profil** en allemand, **Empfehlung: an**, valeurs par défaut : 6 personnes au plus).
  Banc `src/modules/v2/personal/__tests__/antwort-wirkung-1219.test.js` (9 cas : effet chiffré Zusage 16 Std. / Absage 0 Std. ;
  renfort fictif ; titre « offen » non traité ; borne de 6 ; ni « h » ni motif ; AUS = null ; `personalPruefen` même sortie ;
  aucun importeur hors `v2/personal`).
- `src/modules/v2/szenario/anfrage.js` : texte « Lokal einsetzbar » en allemand ; « Gelesene Stände » dans le cas « prêt » (7.5).
- `fichenIndex.json`, `schalterManifest.json` : régénérés par leur script.

## BESOIN COMPTE 1

1. 7.3 « Bureau » : brancher `ressourcen/buero.js` (`bueroPruefen`) dans `szenario/gesamt.js` demande la lecture du Vertretungsplan
   (`tagesbericht/vertretungQuelle.js`, liste paie : jamais ouvert par le compte 2).
2. 7.6 « priorité contractuelle » : un champ de priorité dans `Bedarf` (`kern/vertrag.js`, propriétaire R-A) ; aujourd'hui l'ordre
   d'entrée et `geschuetzt` en tiennent lieu.
3. Signal : aucun nouveau type ; le texte « Bei Zusage / Bei Absage » peut accompagner la relance de disponibilité existante
   (`signale1216/signalPlan.js`, zone V2-RACCORD, non touchée).
4. Branche `c2-ressources-1219` : `ressourcen/kalender.js:11`, remplacer `concept-v2-ressourcen-kalender-1219.md` par
   `concept-v2-ressourcen-1219.md` (commentaire).
