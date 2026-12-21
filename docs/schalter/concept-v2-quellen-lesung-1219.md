# `concept:v2_quellen_lesung_1219` — V2 · Quellen: Neu-lesen mit Uhrzeit, Widerspruch, Lesefehler (compte 3, K-R3-RESTE)

**Clé** : `read_from["concept:v2_quellen_lesung_1219"] = "an"` — livrée AUS (absente). Seule la valeur `"an"` allume ;
absente, `"aus"`, `"AN"`, `"1"`, `true` = AUS.
Lue par `src/modules/v2/anschluss/lesung.js` (`quellenLesungAn`). Écran : `src/modules/v2/anschluss/QuellenZeitVoll.jsx` (le bandeau
complet de `concept:v2_quellen_zeit_voll_1219`, lignes existantes complétées). Remplie par `zusatz.js` (ligne existante complétée).

**Profil** : jedes Profil mit der Ansicht „plan“ (Geschäftsführung, Administrator, Disposition, Einsatzleitung …). Ein Widerspruch
mit den Abwesenheiten erscheint nur bei Profilen mit Recht auf Anträge; ohne dieses Recht wird die geschützte Quelle nie verglichen
und nie genannt. Mitarbeiter-Konten sehen den Streifen nicht (unverändert). Nie ein Abwesenheitsgrund.

**Prérequis** : agit **seulement si** `concept:v2_quellen_zeit_voll_1219` est AN (donc aussi `concept:v2_quellen_zeit_1218` et
`concept:v2_echte_daten_1217`). Durées : `concept:v2_maxalter_1219` (sinon aucune source ne vieillit).

Sources : concept-v2 13.3 (l.949-958 : source contradictoire, relecture horodatée, échec de lecture) et 13.6 (l.984-986 : une
contradiction suspend les conclusions qui en dépendent) ; MAXALTER.md point 2 ; INVENTAIRE-A-PROGRAMMER l.56 (K-R3-RESTE).
Reprise du WIP `c3/r3-reste-wip-1219`@12d3ea94de, gelé par K-R3, posé ici sous sa propre clé.

## Ce que la clé change (AN)
- **Relecture sans changement** : l'heure de lecture d'une source est la plus récente de (réception d'une nouvelle référence par
  le relais, dernière lecture dédiée RÉUSSIE — `anschluss/lesung.js`, rempli par `zusatz.js`). Une relecture qui rend les mêmes
  données remet donc la source à « gelesen am TT.MM.JJJJ hh:mm » (Unterkünfte, Katalog, Schulungen, Dokumente …). Le Wochenplan
  reste relu par l'app à l'ouverture de la semaine (« Neu lesen » ne le relit pas).
- **« widerspruch »** : affirmé seulement sur un CONSTAT du détecteur existant A42 (`quellen/widerspruchLage.js`) : la même
  personne le même jour « eingeteilt » au Wochenplan et « abwesend » (absence accordée) aux Abwesenheiten → ces deux sources
  passent en « widerspruch » et le constat est affiché (« Widerspruch · Name · TT.MM.JJJJ: abwesend (…) ≠ eingeteilt (…) ·
  Abgleich nötig »). Jamais de motif ; aucun constat → jamais affiché.
- **Échec de lecture** : « Lesen fehlgeschlagen, TT.MM.JJJJ hh:mm » (rejet, ou aucune source lue) ; la dernière lecture réussie
  garde son heure. Sinon « letzter Versuch TT.MM.JJJJ hh:mm » comme avant.
- Aucun verdict n'est changé (l'affichage seulement).

**Rückweg** : clé absente ou ≠ "an" → le bandeau d'avant, **à l'octet** (9 scènes, bandeau complet AN ; le « avant » est CALCULÉ au moment du banc : l'arbre testé (HEAD : train, essai ou branche) moins les blocs du lot, liste fermée `_kr3LesungLot.js`, rendu dans un worktree, identique en UTC et Europe/Berlin ; aucune empreinte figée, aucun sha). `lesung.js` ne retient rien clé AUS
(prouvé). Aucune migration, aucune écriture, aucun appel réseau nouveau.

**Banc** : `src/modules/v2/anschluss/__tests__/kr3-quellen-lesung-1219.test.jsx` (AUS octet + contre-épreuve, relecture
horodatée, échec daté, widerspruch sur constat sans motif, gardes).

**Empfehlung: an** — avec `concept:v2_quellen_zeit_voll_1219` et `concept:v2_maxalter_1219`.

## Standardwerte
Aucune valeur nouvelle : les durées sont celles de `concept:v2_maxalter_1219` (`docs/v2-1216/quellen/maxalter.gen.json`, décision du
Chef) ; la fenêtre et le plafond des constats sont ceux du détecteur A42 (aujourd'hui + 13 jours, au plus 5 constats puis
« + n weitere »).

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — aucune source de paie ni de projet n'est lue ni comparée ; rien n'est allumé ici.
