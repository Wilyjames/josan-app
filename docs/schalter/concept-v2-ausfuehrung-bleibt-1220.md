# concept:v2_ausfuehrung_bleibt_1220 — V2 · Ausführung : was nach der Korrektur im Dossier bleibt (concept 14.4, l. 1045)

**Clé** : `read_from["concept:v2_ausfuehrung_bleibt_1220"] = "an"` — AUS par défaut (absente), client seulement. L'écran doit déjà être allumé
(`concept:v2_ausfuehrung_1218` + `concept:v2_dossier_1218`). Lue par `src/modules/v2/ansicht/ausfuehrung/schalter.js` (`ausfuehrungBleibtAn`).

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — „Mein Zwilling“, Karte „Ausführung der Entscheidungen“. Ein Mitarbeiter-Konto sieht nichts.

**Retour (Rückweg)** : clé absente, illisible ou ≠ "an" → l'écran rend exactement le texte de la prod 437ee538df, avant et après l'ouverture de « Rückgängig … »
(deux empreintes SHA-256 dans le banc) ; `rueckgaengigSatz` n'est pas modifié. Aucune migration, aucune écriture.

**Pourquoi** : le concept 14.4 dit que le bouton « annuler » indique ce qu'il peut restaurer et que « le dossier garde les effets qui demeurent malgré la correction ».
Jusqu'ici l'écran répondait « Bleibt: nicht gelesen » à tout : le registre des gestes ne dit pas ce qui reste.

## Ce que fait la clé
- Phrase d'annulation (avant la confirmation) : « Nimmt zurück: <geste> · Bleibt: … » dit ce que le **dossier** garde, lu de lui-même — l'ordre avec sa date d'exécution et le
  Verlauf (nombre d'entrées, TT.MM.JJJJ HH:MM, heure de Berlin) — puis « Wirkung außerhalb des Dossiers: nicht gelesen » : ce que le geste a changé hors du dossier
  (un message déjà reçu, une réservation) n'est dans aucun registre, rien n'est déduit.
- Un dossier dont l'ordre est « rückgängig gemacht » garde une ligne : ce qui reste (ordre, dates d'exécution et d'annulation, Verlauf).
- Une correction explicite d'un effet qui demeure (message reçu) reste une opération nouvelle et documentée : cette clé ne l'ajoute pas.

## Empfehlung
**an** — lecture seule des champs déjà reçus par la jointure R6.

## À allumer avec
`concept:v2_ausfuehrung_1218` + `concept:v2_dossier_1218` (déjà an en prod). Indépendante de `concept:v2_geste_nachweis_1220`.

## Ce que la clé ne fait PAS
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence, aucun id technique, aucune ville.
- Aucune donnée neuve : l'effet hors dossier reste « nicht gelesen » tant qu'un registre des effets n'existe pas (il faudrait une décision et une table : non écrite ici).

## Fichiers
`src/modules/v2/ansicht/ausfuehrung/stand.js` (+ `bleibtImDossier`, `rueckgaengigSatzBleibt`, `bleibtNachKorrektur`, ajout seulement) · `schalter.js` (+ clé) · `V2Ausfuehrung.jsx` (2 lignes + import).
V2MeinZwilling.jsx et MeinZwilling.jsx : 0 ligne.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-bleibt-1220.test.jsx` (5, aide `_bleibt1220.js`) : pur, AUS = prod (SHA-256), AN = phrase et ligne en plus, rien d'autre.
Voisins relancés : `ausfuehrung-e`, `audit-19`, `i158c-anzeige-1219`, `audit-g3-messung`, `geste-nachweis-1220`.

## Standardwerte
Heures en Europe/Berlin, TT.MM.JJJJ ; aucune valeur figée.
