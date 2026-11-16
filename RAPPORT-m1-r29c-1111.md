# RAPPORT — branche `m1/r29c-1111` (M1.r29c, n°29 correctifs verwaltung, tiers 3 sur 3, 11.11.2026)

Base : `a/corr-verwaltung-1111` @ `bf91b449df`. Périmètre : les 13 sources du tiers 3 de `src/modules/verwaltung/` et leurs bancs.
Pas de PR, pas de force-push, aucune migration, aucun interrupteur, aucun geste prod/staging. `App.jsx`, `styles.js`, `roles.js`, `src/lib/**` non touchés.

## POINT D'ARRÊT

**Arrêté sur ordre de M1.chef-revues (relève, 09:02Z) : verwaltung passe à la seule fenêtre M1.r29a, qui fusionne cette branche.** Tout est commité et poussé, arbre propre.

- Cinq fautes trouvées par la revue, corrigées, bancs rouges avant / verts après (r29c-01 à r29c-05).
- File de fautes reçues pour le tiers 3 (RAPPORT-a-corr-verwaltung-1111.md, groupe-4/6/7) : **vide** — rien de reçu non traité. Bus `M1.r29c` : rien.
- Revue **non finie**. Lu en entier : les 12 petits fichiers et, dans `repository.js`, l.1790–3030 (Schulung, Urlaub, Einsatz-Freigabe, Verfall, Ablauf, Storno, Kosten). **Pas encore lu** : `repository.js` l.1–1790 (types, pièces, Personalakte, `mitarbeiterEntfernt`, `standardTypenSicherstellen`) et l.3030–3946 (PSA, tables, `dokumentRegelSetzen`, démo). Pas de mesure de lenteur, pas de passe CSS (aucun des 13 fichiers ne dessine).
- **Non rejoué après les correctifs 03–05** : la liste large des lecteurs (933 fichiers). Elle a tourné une fois sur l'état 01–02 : 931 verts, 2 rouges — `t5-schulung-sprache-und-konflikt ①` (épinglait l'ancien comportement, réaligné depuis, vert) et `dokumentation/buecher.test.js` (Wirtschaftsbuch VT2609 ; hors verwaltung, non examiné, non rejoué seul sur la base). `npm run build` et eslint : non joués.

## Fautes trouvées et corrigées

| id | gravité | fichier | cas (obtenu → attendu) | banc |
|---|---|---|---|---|
| r29c-01 | mineur | `schulungAvis.js:97,102,120` | « Schulung abgesagt » / « wieder angesetzt » ne disaient que le premier jour → la période von–bis comme l'annonce (Wortlaut 72, ordre §0 bis) | `r29c-01-absage-nennt-zeitraum` |
| r29c-02 | majeur | `schulungPose.js` (bas) ; `repository.js:45,1997` | retour du Papierkorb : « abgesagt » restait à côté de « wieder angesetzt » ; seconde annulation au même motif avalée par la garde de répétition, l'homme lisait encore « wieder angesetzt » → le retour retire l'annulation, l'annulation retire le retour | `r29c-02-absage-nach-rueckholung` |
| r29c-03 | majeur | `repository.js` (`einsatzFreigabeZurueckziehen`, ligne du `catch`) | décision retirée par la GF : la Freigabe redevient « offen », l'Einsatzleitung qui doit retrancher n'était pas resonnée, l'ancien verdict restait chez la Verwaltung → la saisine revient à `dispo:einsatzleiter` sous l'id de l'affaire (Wortlaut 33) | `r29c-03-freigabe-wieder-offen-klingelt` |
| r29c-04 | mineur | `repository.js:2669-2670` | cloche du bureau « bis 2026-11-01 » → « bis 01.11.2026 » (famille P076-F6 / P096-07) ; l'id garde l'ISO, aucun palier ne resonne | `r29c-04-ablauf-glocke-datum-deutsch` |
| r29c-05 | **majeur (perte de données)** | `sichereLesung.js` (bas) ; `repository.js` (`kostenLoeschen`, `kostenWiederherstellen`, 4 lignes + import l.23) | mode équipe, lecture de `state:statistik` tombée (503) : le retour d'une ligne de coût réécrivait `state:statistik` avec la seule Zuordnung — Kostenmodell et eigene Kosten effacés (mesuré : écritures `state:verwaltung` + `state:statistik`) ; la suppression laissait partir la ligne sans sa Zuordnung → refus nommé avant toute écriture (décision (a) de H3) | `r29c-05-kosten-statistik-nicht-leeren` |

`repository.js` : remplacements une ligne pour une (3946 lignes avant et après). Aucun calcul de paie ni de congé changé.

Bancs existants réécrits aussi stricts (ils épinglaient l'ancien texte / l'ancien état) :
- `verwaltung/__tests__/agenten-reparatur-r07-ausloeser-und-stufen.test.js` : la date attendue dans le texte passe de `2026-11-01` à `01.11.2026` (l'ISO reste exigé dans l'identifiant).
- `verwaltung/__tests__/t5-schulung-sprache-und-konflikt.test.js ①` : « abgesagt = 1 » est jugé avant le retour, « = 0 » après.

## Hypothèse écartée
- Urlaubskonto, année stockée en texte : la garde du double envoi tient (banc d'essai vert, retiré).

## Pistes vues, non traitées (pour M1.r29a)
- `repository.js` `urlaubStornieren` (deux endroits) : cloche du Mitarbeiter `2026-12-07 → 2026-12-11` en ISO brut → `zeitraumDe(von, bis)`.
- `repository.js` `urlaubSpeichern` : ligne de Verlauf `vorher` écrit `0` pour un Anspruch « Standard » (`""`).
- `schulungPose.js` `avisFuerJeden` : une Gruppenschulung éclatée écrit un avis par fiche des Stammdaten, sorties et fiches supprimées comprises — non vérifié.
- `schulungPose.js` `schulungKonflikteLesen` : semaines lues l'une après l'autre ; une semaine au tag illisible est toujours lue — non mesuré.
- `regimeVorschau.js` `registerFortschritt` : filtre des pièces par personne en O(personnes × pièces) — non mesuré.
- `sucheQuellen.js` : la catégorie Mitarbeiter ne filtre pas les fiches supprimées ; une Schulung dont la personne n'existe plus s'affiche « alle » — non vérifié.

## Bancs (codes nus)
- Base avant tout changement : `src/modules/verwaltung` + `src/__tests__/corr-verwaltung-1111` : **0** (124 fichiers, 1292 tests).
- Rouge avant, sur l'ancien code : r29c-01 **1** (3 cas) · r29c-02 **1** (4 cas) · r29c-03 **1** (1 cas) · r29c-04 **1** (2 cas) · r29c-05 **1** (2 cas).
- Tête : `src/modules/verwaltung` + `src/__tests__/corr-verwaltung-1111` + `src/__tests__/audit-g1` + `src/__tests__/h3-module` : **0** (149 fichiers, 1572 tests).
- Liste large (933 fichiers) : **1** sur l'état 01–02 (voir POINT D'ARRÊT) ; non rejouée ensuite.

## Migrations
Aucune.

## Écart à la règle §7
Le commit `761efeacd` (déjà poussé) porte une ligne « Co-Authored-By » avec un nom de modèle. Laissé tel quel (aucune réécriture, aucun force-push) ; les commits suivants ne la portent pas.
