# AUDIT-13 — concept §13 « Le temps, la prévision et la qualité des données »

Fenêtre C2-AUDIT-13 (compte 2, lot F25), 19.12.2026. Branche `reprise/c2-audit-13-1219`, partie de `origin/reprise/pose-1217-l`,
avec la fusion de `origin/reprise/c2-ecran-zeit-1219` (qui contient `c2-zeit-1219`).
Référence : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` l. 924–989.
Branches lues : `pose-1217-l` (prod suivante), `c2-zeit-1219` (genau.js), `c2-ecran-zeit-1219` (écran), `c2-maxalter-1219`
(table 13.3), `c2-einstellen-b-1219` (13.6), `c2-maquette-1219`, `c2-integration-1219`, et `v2-*` (aucune autre trace du §13).

## 0. Déjà là (non refait, non retesté)

- Moteur aktiviert `src/modules/v2/zeit/zeitachse.js` (13.1–13.6) et son banc `zeit/__tests__/zeit.test.js:166-212` (un test par section).
- C2-ZEIT : `src/modules/v2/zeit/genau.js` (13.1 bezugsLeiste/planStaende, 13.2 vierDaten/nachtDauer, 13.3 score, 13.5 prognoseGerecht),
  banc `zeit-genau-1219.test.js`.
- C2-ECRAN-ZEIT : `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` monté par `V2WochenplanBand.jsx` (deux clés AUS).
- C2-MAXALTER : `docs/v2-1216/quellen/MAXALTER.md` + `maxalter.gen.json` (proposition, rien d'allumé ; montage = lot F33).
- C2-EINSTELLEN-B : `zeit/voreinstellung.js` (13.6, service responsable par défaut « Einsatzleitung »).
- Compte 1 (lecture seule) : `anschluss/quellenZeit.js` (13.3 à l'écran des sources), `ansicht/ueberwachung/modell.js` (13.3 navigateurs fermés).

## 1. Exigences ligne par ligne

| § | Exigence du concept | Preuve (fichier:ligne) | Verdict |
|---|---|---|---|
| 13.1 | Horizons passé / maintenant / 24 h / 7 j / 30 j / 90 j | `zeit/zeitachse.js:25-40` HORIZONTE, horizontVon | OK |
| 13.1 | Passé : conserver les deux lectures ; rejeu d'une semaine | `zeit/zeitachse.js:61-68` wissenAm, korrekturenNach ; `gedaechtnis/nachspielen.js:75,98` wocheZumZeitpunkt, wochenRejeu | OK |
| 13.1 | Maintenant : lecture datée par source ; aucun indicateur global de fraîcheur si une dépendance critique est périmée | `anschluss/quellenZeit.js:65-87` (heure par source) ; `zeit/zeitachse.js:92` gesamtFrisch ; `genau.js` zuverlaessigkeitGesamt | MANQUE — gesamtFrisch / zuverlaessigkeitGesamt ne sont montés par aucun écran (QuellenBand compte les états, `quellenZeit.js:80`, sans total ; donc pas de faux total, mais pas de verdict global non plus) |
| 13.1 | 24 h : calcul précis par intervalle ; 7 j : intervalles voisins | `zeitachse.js:28-29` (texte) ; `quellenZeit.js:52-58` nachbarWochen (S−1/S+1 → « teilweise ») | OK |
| 13.1 | 30 j : plan publié, projet de plan, hypothèses distincts | `genau.js` planStaende ; `V2ZeitBand.jsx:62` (appelé avec `[]` : toujours « nicht gemessen ») | MANQUE — aucune source réelle des états de plan n'est lue ; voir 13.1 curseur |
| 13.1 | 90 j : fourchettes et hypothèses, pas de précision à la vacation | `zeitachse.js:31` (texte seulement) | MANQUE (texte, aucun calcul de fourchette) — dépend de §17/§8 (compte 1) |
| 13.1 | **Le curseur temporel agit sur la liste, la carte, les résultats et les hypothèses visibles** | `V2ZeitBand.jsx:31-38,59-66` : les boutons ne changent QUE la bande de référence | MANQUE → **corrigé** (moteur) : `zeit/audit13.js` `zeitSchnitt` ; montage sur la liste réelle = BESOIN COMPTE 1 (EchtWochenplan est en zone `anschluss/**`) ; carte : non faite (Lage, lot F32) |
| 13.1 | Une vue historique / prospective indique sa date de référence en permanence | `V2ZeitBand.jsx:41,77-81` (bande `position:sticky`, `genau.js` bezugsLeiste) | OK (clés AUS) |
| 13.1 | Les actes réels retrouvent l'état présent avant exécution | `zeitachse.js:43-45` ausfuehrungsBasis ; `V2ZeitBand.jsx:81` | MANQUE — texte affiché, mais aucun appelant de `ausfuehrung/` ne passe par ausfuehrungsBasis (la relecture avant exécution existe par 14.3 `dossier`, hors §13) |
| 13.2 | Quatre dates (effet, déclaration, réception, dernière vérification) | `zeitachse.js:51-55` fakt ; `genau.js` vierDaten ; écran `V2ZeitBand.jsx:94-101` (copie) | OK en moteur |
| 13.2 | … conservées « autant que possible » | `supabase/migrations/20261213050000_zwilling_ein_zustand.sql:36-37` : zwilling_fakten n'a que `erste_am`, `letzte_am` (+ `p_frist` date) | MANQUE — date d'effet et date de déclaration non stockées. BESOIN COMPTE 1 (table zwilling_fakten + porte zwilling_ereignis_melden : aucune porte de droits ne peut être redéfinie par le compte 2) |
| 13.2 | Correction tardive : change le résultat du lundi sans changer ce que l'on savait lundi matin | `zeitachse.js:61-68` ; banc `zeit.test.js:171` | OK |
| 13.2 | Nuits : instants absolus, fuseau métier, jours locaux ; nuit de changement d'heure testée | `kern/zeit.js:231` tagesStuecke ; `genau.js` nachtDauer ; banc `zeit-genau-1219.test.js:43` (25.10 / 29.03) | OK |
| 13.2 | Journée comptable et rémunération : modules concernés | `genau.js` nachtDauer.hinweis ; paie non ouverte | OK |
| 13.3 | Six états de source et conclusion permise | `zeitachse.js:80-89` ; `quellenZeit.js:65-79` à l'écran | OK |
| 13.3 | Lue complète vide → montrer périmètre et date | `zeitachse.js:87` ; `quellenZeit.js:77` | OK |
| 13.3 | Lue en partie → part couverte, conclusions bornées | `quellenZeit.js:74` (Wochenplan seul) ; `genau.js` « teilweise: n von m » | MANQUE (part chiffrée pour le Wochenplan seulement) ; « borner les conclusions » → **corrigé** : `audit13.js` schluesseNachQuellen (« gilt nur für den gelesenen Teil ») |
| 13.3 | Non lue → dernière valeur datée + relecture | `zeitachse.js:83` ; `quellenZeit.js:77` | OK |
| 13.3 | **Périmée → invalider les décisions dont elle est une condition ferme** | `zeit/lage.js:89-94` abhaengigeSchluesse : toute source ≠ « gelesen » → « wartet » | ERREUR (une décision à condition ferme sur une source périmée « attend » au lieu d'être invalidée ; une source périmée simple n'a pas à suspendre) → **corrigé** : `audit13.js` schluesseNachQuellen (veraltet + fest → ungültig ; sinon « nur Geschichte ») ; `lage.js` (aktiviert) non modifié. Aucune durée de validité n'est encore décidée (MAXALTER = proposition, lot F33) |
| 13.3 | Contradictoire → conserver les sources, attribuer le rapprochement, suspendre | `zeitachse.js:84` (texte) ; `quellenZeit.js:13` « aucun détecteur de contradiction » | MANQUE — suspension **corrigée** (`schluesseNachQuellen` → ausgesetzt) ; détecteur + attribution du rapprochement = BESOIN COMPTE 1 (`anschluss/**`) |
| 13.3 | Non autorisée → statut permis seulement, sans dévoiler l'existence de détails | `zeitachse.js:82` ; `quellenZeit.js:77-78` (ni heure ni détail) ; `audit13.js` (la source n'est jamais nommée dans une conclusion) | OK (complété) |
| 13.3 | Score lisible de fiabilité | `genau.js` quelleZuverlaessigkeit | ERREUR → **corrigé** : l'âge était compté sur `stand` = heure du dernier CHANGEMENT (`anschluss/appStand.js`, cf. MAXALTER.md §1) et dit « gelesen vor » : une source stable relue paraissait vieille. Désormais `gelesenUm` si connu, sinon « Stand vor … » |
| 13.3 | Disparition d'un fait ≠ résolution (durée de visibilité) | `ansicht/ueberwachung/modell.js:4` « nicht mehr gemeldet » compté à part | OK |
| 13.3 | Mesurer ce qui marche navigateurs fermés ; annoncer la période non surveillée ; pas de 2e producteur | `ansicht/ueberwachung/modell.js:29,37,46` (« am Server » / « nur mit offenem Browser », « nicht gemessen ») | OK |
| 13.4 | Prévision conservée avec date d'émission, horizon, périmètre, données, version de règle | `zeitachse.js:107-113` prognose (moteur) ; stockage réel : `20261213660000_n3_prognose_ist.sql:25` (V1 : semaine, art, werte — sans version de règle ni cible Ist) | MANQUE — aucune prévision V2 n'est enregistrée en base. BESOIN COMPTE 1 / lot à part (migration + appelant) |
| 13.4 | À l'échéance : réalisé défini d'avance, nombre de cas comparables ; « résultat incomplet » | `zeitachse.js:119-124` (ergebnis_unvollstaendig), `:142-153` | OK |
| 13.4 | Prévisions déterministes d'abord (titres expirant avant une mission) | `src/lib/vorschauAblauf.js:239`, `src/lib/entscheidungen.js:702` « Nachweis läuft vor einer geplanten Schicht ab » | MANQUE — existe comme alerte, pas comme prévision enregistrée/évaluée |
| 13.4 | Confronter à une référence simple (dernière semaine comparable) | `zeitachse.js:148-151` | OK |
| 13.4 | **MAE, biais, part évaluable PAR HORIZON** | `zeitachse.js:142` : un seul total, sans horizon | MANQUE → **corrigé** : `audit13.js` fehlerJeHorizont |
| 13.4 | Pas de score de probabilité sans validation hors réglage ; aucun pronostic médical | `zeitachse.js:156-158` (mindest 30) | OK |
| 13.5 | Ist nommé à la sauvegarde ; 3 comparaisons, chacune à sa maturité ; jamais additionnées | `zeitachse.js:100-124` ; `genau.js` prognoseGerecht ; écran `V2ZeitBand.jsx:103-117` | OK |
| 13.5 | Exemple 100 / 96 / 90 / 82 → −4 / −10 / −18 ; écart documentaire 8 h « à qualifier » | `zeit.test.js:201` ; `zeit-genau-1219.test.js:86` | OK |
| 13.5 | Résultat à l'échéance et corrections tardives séparés | `genau.js` prognoseGerecht.spaeter | OK |
| 13.5 | Premier démarrage : « Prévision enregistrée le … · première comparaison possible le … » / « Aucune prévision enregistrée » | `zeitachse.js:127-135` ersterStart | OK (moteur) ; à l'écran seulement sur la copie (`V2ZeitBand.jsx:65`, données réelles → « nicht gemessen ») |
| 13.5 | Cas évaluables / émis, exclus et motifs ; référence manquante → erreur inconnue | `zeitachse.js:143-149` | OK |
| 13.6 | Dernière lecture complète datée, encore utilisable, relecture proposée ; 6 états de lecture | `zeitachse.js:163-177` | OK (moteur) |
| 13.6 | Variante dépendante = hypothèse ; application attend | `zeitachse.js:174` | OK |
| 13.6 | Après reprise : variante d'origine gardée + variante recalculée avec postes touchés | `zeitachse.js:185-192` | OK |
| 13.6 | Réponse tardive de la semaine précédente ignorée | `zeitachse.js:180-182` | OK |
| 13.6 | L'écran des sources : service responsable et dernière tentative, même sans poste ouvert | `zeitachse.js:175` ; `c2-einstellen-b-1219:src/modules/v2/zeit/voreinstellung.js` (Einsatzleitung) | MANQUE — naechsteWoche n'est monté par aucun écran V2 (la semaine suivante de EchtWochenplan, zone `anschluss/**`). BESOIN COMPTE 1 |

**LANGUE** : textes UI relus dans `zeitachse.js`, `genau.js`, `V2ZeitBand.jsx`, `kopie.js`, `ansicht/lage/modell.js:131` : tous en allemand, « Std. », aucun `<select>`, pas de px sauf 1px. 0 écart.

## 2. Bilan

| Catégorie | Nombre | Corrigés ici |
|---|---:|---:|
| OUBLI | 0 | 0 |
| ERREUR | 2 (13.3 périmée→wartet ; 13.3 âge du score) | 2 |
| MANQUE | 12 | 3 (13.1 curseur sur la liste — moteur ; 13.3 conclusions bornées / suspendues ; 13.4 par horizon) |
| LANGUE | 0 | 0 |

## 3. Correctifs livrés (clé `concept:v2_zeit_audit13_1219`, AUS, Empfehlung: an)

- `src/modules/v2/zeit/audit13.js` : `zeitSchnitt` (13.1), `schluesseNachQuellen` (13.3), `fehlerJeHorizont` (13.4). Pur ; importé par aucun fichier de l'app.
- `src/modules/v2/zeit/genau.js` : âge du score sur `gelesenUm` (13.3) ; deux attentes de texte ajustées dans `zeit-genau-1219.test.js`.
- Fiche `docs/schalter/concept-v2-zeit-audit13-1219.md` ; banc `src/modules/v2/zeit/__tests__/zeit-audit13-1219.test.js` (10 tests).
- Aucune migration.

## 4. BESOIN COMPTE 1

1. 13.2 — `zwilling_fakten` : ajouter date d'effet et date de déclaration (aujourd'hui `erste_am`/`letzte_am` seulement), et les remplir par `zwilling_ereignis_melden` (porte de droits : compte 1).
2. 13.3 — détecteur de contradiction et attribution du rapprochement dans `anschluss/quellenZeit.js` (`:13` dit « aucun détecteur »).
3. 13.1 / 13.6 — monter `zeitSchnitt` sur la liste réelle et `naechsteWoche` (+ `voreinstellung.js`) sur la semaine suivante de `anschluss/EchtAnsicht.jsx` (zone V2-RACCORD).
4. 13.1 — monter `gesamtFrisch` (ou `zuverlaessigkeitGesamt`) dans `QuellenBand.jsx` : un verdict global qui ne dit jamais « aktuell » si une source critique ne l'est pas.
5. 13.4 — enregistrer les prévisions V2 en base (version de règle, cible Ist, horizon), au-delà du V1 `n3_prognose_ist` ; un lot à part.
