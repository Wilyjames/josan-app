# AUDIT PROFOND · concept §00 (synthèse, lecture, convention) et §01 (la promesse du jumeau V2)

Fenêtre C2-AUDIT-00-01 (lot F18, COORDINATION 2), 19.12.2026. Branche `reprise/c2-audit-00-01-1219`, partie de `origin/reprise/pose-1217-l` @ 6a43136fc0.
Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`, lignes 1–124.
Branches lues : `pose-1217-l` (base), les 44 `reprise/c2-*` et les 70 `reprise/v2-*` poussées (recherche des citations « concept 0/1.x » et des notions du chapitre).
Méthode : lecture seule ; aucun banc existant relancé (§0bis) ; un seul banc nouveau, ciblé sur les écarts.

Verdicts : **OK** (présent) · **OUBLI** (rien n'existe) · **ERREUR** (le code fait autre chose) · **MANQUE** (partiel) · **LANGUE** (texte non allemand à l'écran).
Chemins relatifs à `src/modules/v2/` sauf mention.

## §00 · Synthèse pour la direction, lecture rapide, convention

| # | Exigence (ligne du concept) | Preuve (fichier:ligne) | Verdict |
|---|---|---|---|
| 0.1 | Chaque personne, lit, équipement identifiable au moment où il sert (l. 18) | `kern/vertrag.js:7` (Zuteilung = ressource × segment), `kern/vertrag.js:74` `zuteilungKonflikte` | OK |
| 0.2 | Limite 1 · agent disponible deux fois → une affectation commune (R01, R37–R39) | `recette/katalog.js:47,86-88` ; `personal/motor.js:73,88` | OK |
| 0.3 | Limite 2 · dates possibles pour l'équipe entière, premier manque par date (R40–R41) | `l0/regeln.js:75` `gemeinsameTage` ; `ziel/termin.js` ; `recette/katalog.js:89-90` | OK |
| 0.4 | Limite 3 · personnes et nuits effectivement couvertes (R42–R43) | `ressourcen/betten.js:78` ; `recette/katalog.js:91-92` | OK |
| 0.5 | Limite 4 · heures distinctes et gain de chaque option (R44–R45) | `kern/zeit.js:98` `minutenEinmal` ; `ziel/gewinn.js:24` ; `recette/katalog.js:93-94` | OK |
| 0.6 | Limite 5 · semaines communes et taille d'échantillon (R46–R47) | `recette/katalog.js:95-96` (moteur l0, banc L0T) | OK |
| 0.7 | Limite 6 · solde par article, lieu, intervalle (R48–R49) | `ressourcen/material.js:77` ; `recette/katalog.js:97-98` | OK |
| 0.8 | Livraison première : copie de la semaine, conflit depuis Lage, deux solutions, postes impossibles, sans publier (l. 32) | `ansicht/tranche172.js:2,25,94` (« Kopie · nichts wird gespeichert », « nicht besetzbar ») ; `ansicht/V2Vergleich.jsx` ; `kern/verdikt.js:9` (`kopie: true`) | OK |
| 0.9 | Décision type 320 € / 465 € / 145 € (l. 34) | `ansicht/krise/uebung.js:12` ; `resilienz/kosten.js:39-52` ; `recette/katalog.js:58` (R12) | OK |
| 0.10 | Accès directs : 661 actions (l. 36) | `autonomie/katalog.js:15` ; `ansicht/libellen/modell.js:58` | OK |
| 0.11 | Accès directs : 24 nouveaux cas de recette (R37–R60) | `recette/katalog.js:86-109` | OK |
| 0.12 | Convention : « Vu / Code / Essai / Intégré / Cible V2 » (l. 74-82) | règle de lecture du document, aucune exigence de code ; l'échelle du registre (`docs/v2-1216/REGISTRE-LIVRAISON.md`) la reprend | OK (sans objet code) |
| 0.13 | Aucun nom de salarié ni élément d'authentification (l. 84) | `szenario/nachweis.js:2-3` (identifiants internes, jamais de nom) ; règles PROMPT §2 | OK |

## §01 · La promesse du jumeau V2

| # | Exigence | Preuve (fichier:ligne) | Verdict |
|---|---|---|---|
| 1.1a | Unité « heure de sécurisation », boucle Soll → Ist → écart → levier → nouvelle mesure (S01, l. 90) | V1 conservé (Regelkreis, `src/modules/zwillingRegler/**`) ; V2 : `ziel/gewinn.js:24` (mesure avant/après), `gedaechtnis/wochenLauf.js:28` | OK |
| 1.1b | Engagement de service : résultat, chantier, plage horaire, fonctions indispensables, conditions (l. 92) | `kern/vertrag.js:5` (Bedarf : engagementId, baustelle, segment, posten `pflicht: true`, `teilbar`) | OK |
| 1.1c | Pas de « 75 % de postes pourvus » sans la dépendance (l. 92) | `kern/vertrag.js:10` (service indivisible par défaut) ; `ziel/gewinn.js:4` (« une équipe indivisible ne compte que complète ») | OK |
| 1.1d | Le premier écran répond à cinq questions, **dans cet ordre** (l. 94) | aucune structure ordonnée ; les réponses existent éparses (Q1 `modell/auftrag.js:22`, Q2 `kern/vertrag.js:74`, Q3 `resilienz/ruptur.js:147`, `resilienz/letzterMoment.js:36`, Q4 `ziel/varianten.js:216`, `szenario/nachweis.js:44`, Q5 `ausfuehrung/wirkung.js:26`) | **OUBLI → corrigé (moteur)** : `versprechen/versprechen.js` `fuenfFragen` ; écran : BESOIN COMPTE 1 |
| 1.1 Q1 | Distinguer commande ferme, enveloppe, besoin demandé, hypothèse | `modell/auftrag.js:22-29` (`fest`, `rahmen`, `angefragt`, `hypothese`) | OK |
| 1.1 Q2 | Mêmes personnes et ressources face à tous les engagements concurrents | `kern/vertrag.js:74` ; `szenario/gesamt.js:37` | OK |
| 1.1 Q3 | Premier obstacle, alternatives, heure limite utile | `resilienz/ruptur.js:147` ; `resilienz/letzterMoment.js:36,75` ; `szenario/nachweis.js:4` (première échéance à risque) | OK |
| 1.1 Q4 | Effets sur les autres chantiers, réserve, coûts connus, pièces de fin de prestation | `ziel/varianten.js:216` ; `resilienz/fragilitaet.js` `reserve` ; `ziel/kosten.js` ; `ansicht/warum/modell.js:42` (FOLGE : Leistungsnachweis, Freigabe, Bilanz, Rechnung) | OK |
| 1.1 Q5 | Rapprocher changements exécutés et résultats, incertitude visible | `ausfuehrung/wirkung.js:15-29` (angefragt → ergebnis_geprueft) | OK |
| 1.2a | Accepter un marché → capacité additionnelle, manques, date de réponse, conditions | `szenario/neueBaustelle.js:48,105` ; `ziel/termin.js` ; `modell/auftrag.js:93-115` | OK |
| 1.2b | Tenir le service → équipes **prêtes, fragiles, empêchées ou à vérifier**, avec chemin de résolution | `kern/vertrag.js:16` n'a que 3 états ; `ansicht/lage/modell.js:22-25` affiche « fragil » pour `zu_bestaetigen` : fragile (point unique) et « à vérifier » (confirmation/source manquante) sont confondus ; pas de chemin de résolution par état | **ERREUR (libellé) + MANQUE → corrigé (moteur)** : `dienstStand` / `dienstZaehlen` ; le libellé de la Lage reste à changer : BESOIN COMPTE 1 |
| 1.2c | Rétablir → options applicables, conséquence d'une attente, date d'expiration de chaque option | `resilienz/letzterMoment.js:36,75` ; `dossier/entscheidung.js:68` (`gueltigBis`) ; `ansicht/krise.js:38` (repli si la frist passe) | OK |
| 1.2d | Améliorer l'entreprise → choix argumenté réorganisation / formation / réserve / investissement | `origin/reprise/c2-verstehen-1219` : `modell/verbessern.js:19` `verbesserungWaehlen`, banc `modell/__tests__/verstehen-1219.test.js:71` | OK (déjà livré, non refait) |
| 1.3a | Chaque rôle voit sa part (direction, Disposition, parc) | `anschluss/sicht.js` ; `ansicht/terrain/leitungModell.js:2` | OK |
| 1.3b | Le collaborateur ne reçoit que ses changements | `ansicht/terrain/V2TerrainMa.jsx:37` ; fiche `docs/schalter/concept-v2-ecran-terrain-1217.md:12` (concept 1.3) ; banc `ansicht/terrain/__tests__/terrain-1218.test.jsx` | OK |
| 1.3c | Sans motif privé d'une indisponibilité | `ansicht/terrain/maEcht.js:51-53` (`abwesendAm`, « jamais le motif ») | OK |
| 1.3d | Le soir : situation connue au moment du choix, décision, opérations acceptées, résultats inconnus | `dossier/entscheidung.js:54` (`ausgangVersion`) ; `szenario/nachweis.js:23,101` (empreinte, `nachweisVeraltet`) ; `ausfuehrung/wirkung.js:26` | OK |
| 1.3e | Le mois suivant : les interventions ont-elles **amélioré le service ou seulement déplacé** les problèmes ? | `modell/entscheidung.js:146` `wiederkehr` compte les répétitions par objet, mais rien ne compare la baisse sur l'objet traité à la hausse ailleurs | **OUBLI → corrigé (moteur)** : `verbessertOderVerlagert` |
| 1.4a | Toute recommandation qui libère des heures montre **quelles vacations** changent d'état, **à quel moment**, **sous quelles conditions**, **avec quelle preuve** | `ziel/gewinn.js:24-49` rend des totaux (minutes avant/après, actions nécessaires) mais ni la liste des vacations, ni leur heure, ni les ressources non confirmées, ni l'état des sources | **MANQUE → corrigé (moteur)** : `belegteEntlastung` |
| 1.4b | Sinon, présentée comme une piste à vérifier | `kern/verdikt.js:6` (pas de « bereit » avec source non lue) ; banc `origin/reprise/c2-citations-1219` `kern/__tests__/kern.test.js:125` ; aucun texte « piste à vérifier » pour un gain | **MANQUE → corrigé** : « Prüfhinweis: … erst prüfen » dans `belegteEntlastung` |
| 1.4c | Parcours inaugural « nouveau chantier + deux indisponibilités + panne + lit manquant » (chap. 09) | `ansicht/krise/uebung.js:63,116` ; `ansicht/kriseWelt.js:33` ; chapitre 09 au compte 1 | OK (compte 1) |
| LANGUE | Textes à l'écran du périmètre §00/§01 | `ansicht/lage/modell.js:17-26`, `ansicht/tranche172.js:24-25` : allemand. Le français de `recette/katalog.js` et `propagation/ereignisse.js:89,97` (`konzept`) n'est affiché par aucun écran (aucun import hors banc). | OK |

## Bilan

- Exigences relues : 13 (§00) + 23 (§01) = 36.
- Écarts : **2 OUBLI** (1.1d, 1.3e) · **1 ERREUR** (1.2b, libellé « fragil » pour « à vérifier ») · **2 MANQUE** (1.4a, 1.4b ; 1.2b compte aussi un manque, le chemin de résolution) · **0 LANGUE**. Dont **5 corrigés au niveau moteur** ; 2 restes d'écran signalés.
- Ajouté : `src/modules/v2/versprechen/versprechen.js`, `schalter.js`, banc `versprechen/__tests__/versprechen-1219.test.js` (9 cas, UTC et Europe/Berlin), fiche `docs/schalter/concept-v2-versprechen-1219.md`, `fichenIndex.json` régénéré par son script.
- Clé : `concept:v2_versprechen_1219`, livrée AUS, **Empfehlung: an**. Aucune migration.

## BESOIN COMPTE 1

1. `src/modules/v2/ansicht/lage/modell.js:22-25` (Lage, lot V2-TERRAIN) : la Lage groupe `zu_bestaetigen` sous « fragil ». Selon 1.2, il faut quatre groupes — bereit · fragil · verhindert · zu prüfen — via `dienstStand` (points uniques de `resilienz/fragilitaet.js`), derrière `concept:v2_versprechen_1219`.
2. Premier écran (Lage / poste de direction, concept 10.2) : afficher `fuenfFragen` dans l'ordre 1 → 5, chaque réponse venant du moteur cité, sinon « nicht gelesen ».
3. Variantes et gain (`ziel/gewinn.js`, écran Vergleich) : afficher le texte de `belegteEntlastung` (vacations, heure Berlin, conditions, sources, ou « Prüfhinweis ») à côté de chaque gain en Std.
4. Ergebniskontrolle (`ansicht/ergebnis`, lot compte 1) : afficher `verbessertOderVerlagert` pour les interventions répétées du mois.
