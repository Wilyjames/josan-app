# concept:v2_dossier_folge_1220 — V2 · Ausführung : die „Suite“ eines Dossiers (concept 14.1, l. 1006)

**Clé** : `read_from["concept:v2_dossier_folge_1220"] = "an"` — AUS par défaut (absente), client seulement. L'écran doit déjà être allumé
(`concept:v2_ausfuehrung_1218` + `concept:v2_dossier_1218`). Lue par `src/modules/v2/ansicht/ausfuehrung/folge1220.js` (`dossierFolgeAn`).

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — „Mein Zwilling“, Karte „Ausführung der Entscheidungen“. Ein Mitarbeiter-Konto sieht nichts.

**Retour (Rückweg)** : clé absente, illisible ou ≠ "an" → l'écran rend exactement le texte de la base du lot (la tête « bleibt » 4dae41e9ea = prod 437ee538df + 2 lots de C-AUSF).
Le banc CALCULE cette référence à l'exécution (le fichier de la base relu par git, rendu avec les mêmes dossiers) : aucune empreinte figée. Aucune migration, aucune écriture.

**Pourquoi** : le concept 14.1 range dans la ligne « Suite » du dossier : incidents résiduels, reprise, correction, leçon proposée, lien vers la mesure économique.
L'écran montrait l'exécution et la vérification, jamais la suite.

## Ce que fait la clé
Une ligne « Suite — … » sur chaque dossier **décidé** (pas sur un dossier non décidé ni verworfen) :
- **Restvorfälle** : « Auftrag nicht ausgeführt » (ordre en échec) ou « Auftrag noch nicht ausgeführt » (ordre en attente), lu de l'ordre ; sinon **nicht gelesen** — les incidents résiduels ne sont pas stockés.
- **Wiederaufnahme** : « Neu entscheiden » (un ordre en échec ne se rejoue pas), « Der Auftrag wartet noch », « nicht nötig » (exécuté, sans effet) ; sinon nicht gelesen.
- **Korrektur** : « Rückgängig gemacht am TT.MM.JJJJ HH:MM » (heure de Berlin) lu de l'ordre ; « keine » tant que l'ordre n'est pas défait.
- **Lektion** : **nicht gelesen** — la leçon proposée (`folgeSetzen`, interne à `entscheidung.js`) n'est pas stockée.
- **Wirtschaft** (lien vers la mesure économique) : « n Messung(en) erfasst » d'après les observations G3 déjà lues par l'écran ; « nicht gemessen » si lues et absentes ; « nicht gelesen » sans la clé G3 ou si la lecture échoue (avec `fix:ausfuehrung_anzeige_1219`).

## Empfehlung
**an** — lecture seule des champs déjà reçus par la jointure R6 et des observations G3 déjà lues.

## À allumer avec
`concept:v2_ausfuehrung_1218` + `concept:v2_dossier_1218` (déjà an en prod). Pour « Wirtschaft : n Messungen » aussi `v2audit:g3_messung_1218` + `concept:v2_audit_19_1218`. Indépendante de `concept:v2_ausfuehrung_bleibt_1220` et `concept:v2_geste_nachweis_1220`.

## Ce que la clé ne fait PAS
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence, aucun id technique, aucune ville. Le texte d'une mesure n'est pas repris : seulement leur nombre.
- Elle ne stocke rien. Les incidents résiduels et la leçon resteront « nicht gelesen » tant qu'une **migration** (colonne ou table de la Suite) n'existe pas : elle n'est PAS écrite ici, elle demande une décision.

## Fichiers
`src/modules/v2/ansicht/ausfuehrung/folge1220.js` (neu, pur) · `V2Ausfuehrung.jsx` (1 import + 1 ligne dans la liste de la ligne) · `src/modules/v2/pilot/plan.js` (1 ligne).
`entscheidung.js`, `stand.js`, `schalter.js`, V2MeinZwilling.jsx, MeinZwilling.jsx : 0 ligne.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ansicht/ausfuehrung/__tests__/dossier-folge-1220.test.jsx` (8, aide `_folge1220.js`) : pur, AUS = référence calculée à l'exécution (texte et appels identiques), AN = la ligne en plus et rien d'autre, aucune écriture.
Voisins relancés : `audit-19`, `audit-g3-messung`, `ausfuehrung-bleibt-1220`, `ausfuehrung-e`, `geste-nachweis-1220`, `i158c-anzeige-1219`, `signale-sicht`. (`ausfuehrung-audit19-1218-chromium` : pré-grep ≠ 0, non lancé.)

## Standardwerte
Heures en Europe/Berlin, TT.MM.JJJJ ; aucune valeur figée.
