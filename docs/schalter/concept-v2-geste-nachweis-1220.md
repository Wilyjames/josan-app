# concept:v2_geste_nachweis_1220 — V2 · Ausführung : Rechte und Nachweis des Gestes (concept 14.7, l. 1057 / 1062 / 1097 / 1100 / 1101)

**Clé** : `read_from["concept:v2_geste_nachweis_1220"] = "an"` — AUS par défaut (absente), client seulement. Il faut que l'écran lui-même soit
déjà allumé (`concept:v2_ausfuehrung_1218` + `concept:v2_dossier_1218`). Lue par `src/modules/v2/ansicht/ausfuehrung/schalter.js` (`gesteNachweisAn`).

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — „Mein Zwilling“, Karte „Ausführung der Entscheidungen“. Ein Mitarbeiter-Konto sieht nichts.

**Retour (Rückweg)** : clé absente, illisible ou ≠ "an" → l'écran rend exactement le texte de la prod 437ee538df (empreinte SHA-256 du texte, banc
`geste-nachweis-1220.test.jsx`) ; aucune ligne de plus, aucun appel de plus. Aucune migration, aucune écriture, aucune table.

**Pourquoi** : le concept 14.7 demande, pour chaque geste, ses droits et sa preuve d'exécution propres (l. 1057), le statut du constat et la validation de la
pièce lisibles séparément (l. 1062, 1100), la relance datée avec réponse et prochaine échéance (l. 1097) et le justificatif carburant : autorisation humaine,
réponse, rapprochement, rien depuis une simulation (l. 1101). Le moteur `ausfuehrung/nachweis.js` (compte 2, clé `concept:v2_niveau4_1219`) le calcule
mais n'avait aucun importeur : l'écran ne montrait rien de cela.

## Ce que fait la clé
- Sous chaque dossier de l'écran d'exécution, deux lignes lues **de l'ordre lui-même** (jointure R6 : geste, Stufe, entschieden_am, einspruch_bis,
  ausgefuehrt_am, rueckgaengig_am) :
  - « Rechte des Gestes » : la classe du geste pour l'autonomie (`gesteKlasse` : darf allein laufen · erst nach Zustimmung · nie allein, nur von Hand) et la Stufe ;
  - « Ausführungsnachweis » : les dates de l'ordre, TT.MM.JJJJ HH:MM, heure de Berlin.
- Selon la famille du geste (lue dans son nom) : « Erinnerung », « Beleg », « Tankbeleg » via `relanceStand`, `belegStand`, `tankTransferStand` (inchangés) **quand une lecture
  réelle est donnée**. Le dossier stocké ne porte ni relances, ni pièce (identité, version, validation, Schichten couvertes), ni Freigabe/Antwort/Abgleich du transfert :
  ces lignes disent donc « nicht gelesen » — jamais 0, jamais « keine ». Elles se remplissent le jour où une lecture réelle de ces données existe (paramètre `lesungen`).
- Rien n'est écrit, aucun ordre n'est créé ; aucun envoi (Lexoffice reste humain, aucune simulation n'envoie).

## Empfehlung
**an** — après relecture ; sans risque : lecture seule des champs déjà reçus.

## À allumer avec
`concept:v2_ausfuehrung_1218` et `concept:v2_dossier_1218` (déjà an en prod). `fix:datum_anzeige_1219` n'est pas nécessaire : les dates portent l'année d'office.

## Ce que la clé ne fait PAS
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom de personne, aucun motif d'absence, aucun id technique, aucune ville.
- Pas de donnée neuve : sans lecture réelle des relances, des pièces et des transferts, la ligne le dit.

## Fichiers
`src/modules/v2/ansicht/ausfuehrung/nachweisAnzeige.js` (pur, neuf) · `schalter.js` (+ `GESTE_NACHWEIS_SCHALTER`, `gesteNachweisAn`) · `V2Ausfuehrung.jsx` (+ 1 import, 1 ligne dans `meta`).
`src/modules/v2/ausfuehrung/nachweis.js` n'est pas modifié.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ansicht/ausfuehrung/__tests__/geste-nachweis-1220.test.jsx` (6) : droits et preuve, « nicht gelesen », lectures réelles, AUS = texte de la prod (SHA-256),
AN = lignes en plus et rien d'autre, aucune écriture appelée. Bancs voisins relancés : `audit-19`, `ausfuehrung-e`, `i158c-anzeige-1219`, `audit-g3-messung`.

## Standardwerte
Délai de réponse d'une relance : 24 Std. (`ANTWORT_FRIST_STD`, `signalPlan.js` « bestaetigung_erinnerung »). Dates : Europe/Berlin, TT.MM.JJJJ. Aucune valeur figée ajoutée.
