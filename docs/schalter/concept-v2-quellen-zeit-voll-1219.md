# `concept:v2_quellen_zeit_voll_1219` — V2 · Quellen und Zeit am Bildschirm, vervollständigt (compte 3, K-R3)

**Clé** : `read_from["concept:v2_quellen_zeit_voll_1219"] = "an"` — livrée AUS (absente). Seule la valeur `"an"` allume ;
absente, `"aus"`, `"AN"`, `"1"`, `true` = AUS.
Lue par `src/modules/v2/anschluss/quellenZeitVoll.js` (`quellenZeitVollAn`). Écran : `src/modules/v2/anschluss/QuellenZeitVoll.jsx`,
monté par `QuellenBand.jsx` (lignes existantes complétées, 0 ligne ajoutée).

**Profil** : jedes Profil mit der Ansicht „plan“ (Geschäftsführung, Administrator, Disposition, Einsatzleitung …). Quellen eines
Bereichs ohne Recht erscheinen als „nicht erlaubt“, ohne Uhrzeit und ohne Gültigkeit. Mitarbeiter-Konten sehen den Streifen nicht
(Hinweis ohne Planrecht, unverändert).

**Prérequis** : agit **seulement si** `concept:v2_quellen_zeit_1218` est AN (et `concept:v2_echte_daten_1217`, sans quoi le bandeau
des sources n'existe pas).

Sources : LISTE-RESTE-V2-1218 §B (R3) ; concept-v2 13.3 (l.949-958, les 6 états) ; étude-2 E2-519 (`maxAlter` → « veraltet »).

## Ce que la clé change (AN)
- **« veraltet » se déclenche enfin** : la base appelait `quellenZeit` sans heure de jugement (`jetzt`) → l'âge valait toujours 0 →
  aucune source ne devenait « veraltet », même avec `concept:v2_maxalter_1219` AN (constat BESOIN I161/01). AN : l'heure de jugement
  est la minute courante, réveillée chaque minute (une source peut vieillir sans relecture).
- Chaque source : un des 6 états du concept 13.3 (gelesen · teilweise · nicht gelesen · veraltet · widerspruch · nicht erlaubt),
  « gelesen am TT.MM.JJJJ hh:mm » (heure de Berlin) ou « Lesezeit nicht gemessen » ; avec une durée de validité :
  « gültig bis TT.MM.JJJJ hh:mm » ou « abgelaufen seit TT.MM.JJJJ hh:mm ».
- Résumé : « n von 15 Quellen gelesen · … » et « Beurteilt am TT.MM.JJJJ hh:mm ».
- Source veraltet : « Veraltet: … Entscheidungen, die fest darauf bauen, sind ungültig, bis neu gelesen ist. » (concept 13.3).
- Vorwoche (S−1) / Folgewoche (S+1) datées avec l'année ; en-tête de la semaine en TT.MM.JJJJ (plus de date ISO).
- « Neu lesen » : la même relecture dédiée qu'avant (`zusatz.js`, `sGet`), « letzter Versuch TT.MM.JJJJ hh:mm ».
- « widerspruch » : aucun détecteur n'existe → jamais affirmé. Aucun verdict n'est changé (l'affichage seulement).

**Rückweg** : clé absente ou ≠ "an" → le bandeau R3 d'avant, **à l'octet** (5 scènes ; le « avant » est CALCULÉ au moment du banc, merge-base avec la branche de l'essai rendu dans un worktree : aucune empreinte figée, aucun sha). Aucune migration, aucune écriture,
aucun appel réseau nouveau.

**Banc** : `src/modules/v2/anschluss/__tests__/kr3-quellen-zeit-voll-1219.test.jsx` (AUS octet + contre-épreuve, veraltet déclenché,
6 états, dates, S−1/S+1, aucun id technique) ; `kr3-quellen-minute-1219-browser.test.jsx` (Chromium : « veraltet » apparaît
à la minute, sans relecture).

**Empfehlung: an** — avec `concept:v2_quellen_zeit_1218` et, pour que « veraltet » serve, `concept:v2_maxalter_1219` (décision du Chef
sur les durées ci-dessous).

## Standardwerte (PROPOSITION — décision du Chef ; table existante `docs/v2-1216/quellen/maxalter.gen.json`, clé `concept:v2_maxalter_1219`)
Cette clé n'invente aucune durée : elle lit la table déjà livrée (F6 C2-MAXALTER) quand `concept:v2_maxalter_1219` est AN ; sinon
« Gültigkeitsdauer der Quellen nicht festgelegt ».

| Quelle | maxAlter proposé |
|---|---|
| Zwilling-Katalog | 30 Min. |
| Wochenplan, Abwesenheiten, Verfügbarkeit, Fahrzeug-Zuordnungen, Unterkünfte, Material-Bewegungen, Vertretungsplan | 24 Std. |
| Stammdaten, Qualifikationen, Mitarbeiter-Dokumente, Schulungen, Fahrzeuge, Führerscheine, Material | 7 Tage |

Limite connue : l'heure de lecture est celle où le relais reçoit une NOUVELLE référence ; une relecture sans changement ne la remet
pas à zéro (MAXALTER.md point 2). Le Wochenplan n'est relu que par l'app à l'ouverture de la semaine.

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — aucune source de paie ni de projet dans le registre ; rien n'est allumé ici.
