# concept:v2_gesamt_frisch_1220 — V2 · Zeit: Gesamtstand der Quellen, „aktuell“ nur wenn jede kritische Quelle gelesen und gültig ist (compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_gesamt_frisch_1220"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN **et** l'écran Zeit (`concept:v2_ecran_zeit_1219` + `concept:v2_zeit_genau_1219`) AN.
Lue par le client seulement (`src/modules/v2/ansicht/zeitluecken1220/gesamtFrisch.js`, `gesamtFrischAn` : « an » strict des deux clés ; toute erreur → AUS).

**Retour** : concept §13.1 l. 931 (13-04) — « Maintenant : lecture datée par source, **aucun indicateur global de fraîcheur si une dépendance critique est périmée** ».

**Pourquoi** : `gesamtFrisch` (`zeit/zeitachse.js`) et `zuverlaessigkeitGesamt` n'avaient aucun appelant : le bandeau montrait les sources une par une, jamais un état d'ensemble qui refuse « frais » quand une source critique ne l'est pas.

**Ce que fait la clé** : sous la Bezugszeit de l'écran Zeit, une carte « Gesamtstand der Quellen » (lecture seule) ; sans Wochenplan déposé ou sans droit sur le plan : « Gesamtstand: nicht gelesen » (jamais un vert) :
- **nicht aktuell** · « Nicht aktuell: A, B » dès qu'une source critique n'est pas « gelesen » (nicht gelesen, teilweise — p. ex. Vorwoche/Folgewoche pas lues —, veraltet, widerspruch, nicht erlaubt, ou absente de la lecture) ;
- **alle kritischen Quellen gelesen · Gültigkeitsdauer nicht festgelegt für n von m Quellen: Frische nicht gemessen** quand tout est lu mais qu'aucune durée de validité n'est décidée : **jamais « aktuell » sans durée** ;
- **aktuell** seulement si chaque source critique est lue ET dans sa durée de validité (table `maxalter`, clé `concept:v2_maxalter_1219`, décision métier).
**Dépendances critiques** = les sources que le bandeau des sources montre déjà et dont l'absence empêche « bereit » (`ZEIGEN` de `QuellenBand.jsx` : les sources obligatoires du domaine « personal », plus Verfügbarkeit, Mitarbeiter-Dokumente, Schulungen). Aucune décision nouvelle ; un banc compare la liste au texte de `QuellenBand.jsx`, qui n'est **pas modifié** (ses bancs épinglent ses lignes).

**Profil** : jedes Profil mit der Ansicht „plan“ ; ohne Plan-Recht (Mitarbeiter) : nur „Gesamtstand: nicht gelesen“, keine Quelle, keine Angabe. Quellen ohne Recht zählen als „nicht erlaubt“ (→ nicht aktuell), ohne Einzelheiten.

**Empfehlung: an** — zusammen mit `concept:v2_maxalter_1219` : sans durées décidées, la ligne dit honnêtement « Frische nicht gemessen ».

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : rien n'est écrit ni envoyé ; aucun montant, aucun motif d'absence, aucun nom, aucune ville, aucun id ; la paie n'est ni lue ni importée (banc : graphe d'import par le nom).

## À allumer avec
`concept:v2_echte_daten_1217`, `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219` ; facultatif mais nécessaire pour « aktuell » : `concept:v2_maxalter_1219`, `concept:v2_quellen_zeit_1218` (états par source, déjà affichés).

## Ce qui est lu
L'état que le relais du Wochenplan a déjà déposé (`anschluss/appStand.js`), lu par `anschluss/echt.js` `echtLesen` puis `anschluss/quellenZeit.js` — les mêmes entrées que le bandeau des sources. Aucune requête, aucune écriture, aucune migration, aucune porte neuve.

## Standardwerte (valeurs par défaut)
Aucun seuil inventé : durées = table `maxalter` (décision métier) ou « nicht festgelegt » ; liste critique = `ZEIGEN` du bandeau ; heure de jugement : une minute à la fois (comme `QuellenZeitVoll`). Interrupteur : la clé ET `concept:v2_echte_daten_1217`.

## Rückweg
Remettre la clé à « aus » : `gesamtFrischDazu()` rend null — aucun hook, aucun nœud : l'écran Zeit identique **à l'octet** (banc : 8 variantes). `QuellenBand.jsx` n'est pas touché. En base : rien n'a été écrit, aucune migration, rien à défaire.
Retrait complet : supprimer `ansicht/zeitluecken1220/gesamtFrisch.js` + `GesamtFrisch.jsx`, `gesamtFrischDazu` dans `dazu.js`, le montage dans `ansicht/zeit/V2ZeitBand.jsx` (`v2ZeitDazu`).

## Fichiers
`src/modules/v2/ansicht/zeitluecken1220/{gesamtFrisch.js,GesamtFrisch.jsx,dazu.js (ajout)}`, `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` (+1 nom importé, +1 montage), `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche. `zeit/zeitachse.js` et `anschluss/QuellenBand.jsx` : inchangés.

## Bancs
`src/modules/v2/ansicht/zeitluecken1220/__tests__/gesamt-frisch-1220.test.jsx` (UTC + Europe/Berlin) : clé AUS = octet (8 variantes) ; AN = ligne montée, « nicht gelesen » sans Wochenplan, 0 requête ; modèle (jamais « aktuell » à tort : non lue, périmée, partielle, non permise, absente, sans durée décidée) ; liste critique = `ZEIGEN` ; texte visible ; graphe sans paie ni `v2/vergleich`.
