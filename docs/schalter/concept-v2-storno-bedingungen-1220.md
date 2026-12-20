# concept:v2_storno_bedingungen_1220 — V2 · Ausführung : bei Verzicht stornierbar, Kosten, Berechtigung (concept 14.4, l. 1043)

**Clé** : `read_from["concept:v2_storno_bedingungen_1220"] = "an"` — AUS par défaut (absente), client seulement. L'écran doit déjà être allumé
(`concept:v2_ausfuehrung_1218` + `concept:v2_dossier_1218`). Lue par `src/modules/v2/ansicht/ausfuehrung/schalter.js` (`stornoBedingungenAn`).

**Profil** : Büro mit Zwilling-Regler (Geschäftsführung, Disposition) — „Mein Zwilling“, Karte „Ausführung der Entscheidungen“. Ein Mitarbeiter-Konto sieht nichts.

**Retour (Rückweg)** : clé absente, illisible ou ≠ "an" → `stornoZeilen` rend [] : l'écran est celui d'avant — arbre, texte et journal des appels identiques à l'écran
rendu clé absente, pour « aus », « AUS », « », « AN », « true », une valeur illisible et un lecteur qui lève (banc). Aucune migration, aucune écriture, rien n'est annulé.

**Pourquoi** : le concept 14.4 dit : « Si le décideur renonce au chantier, vérifier si la voiture peut être annulée, à quel coût et avec quelle autorisation. »
Jusqu'ici, ni l'écran ni le moteur ne disaient, pour ce qui a déjà été exécuté, s'il peut être annulé, ce que cela coûte et qui peut le faire.

## Ce que fait la clé
Sur un dossier dont l'ordre est tombé, une ligne « Bei Verzicht — <option>: … » par ordre EXÉCUTÉ du même objet (ce qui tient, lot `concept:v2_wiederaufnahme_1220`) :
- **stornierbar** : selon le geste de la Vernetzung — défaisable → « ja, über Rückgängig (eine neue, dokumentierte Operation) » ; sinon « nein, nur eine Korrektur » ;
  geste illisible → « nicht gelesen ».
- **Kosten** : aucun coût d'annulation n'est stocké dans l'app → « Preis nicht festgelegt » (jamais inventé).
- **Berechtigung** : le droit existant — Rückgängig est réservé au bureau (NUR_BUERO, « kein_recht » du serveur) → « nur das Büro (wie Rückgängig) ».
- **Condition du module**, lu du nom de l'Ablauf de l'ordre (« D5.unterkunft.… », « D5.fuhrpark.… ») :
  - Unterkunft : la règle que l'app applique déjà (unterkunft/logic.js `vertragStornoFehler`, `kuendigungsDeadline`) : stornieren nur vor Vertragsbeginn und ohne
    erfasste Zahlung, sonst Vertrag beenden (Kündigungsfrist) ; le contrat visé par l'ordre n'est pas dans le dossier → « betroffener Vertrag: nicht gelesen » ;
  - Fuhrpark : aucune condition d'annulation n'est stockée → « nicht gelesen » ;
  - autre module ou Ablauf illisible → « Bedingung des Moduls: nicht gelesen ».
- Rien d'exécuté pour le même objet → « Bei Verzicht: nichts Ausgeführtes zum selben Objekt zu stornieren ».

## Empfehlung
**an** — lecture seule de ce que l'écran reçoit déjà (dossiers, registre des gestes) ; aucun appel, aucune écriture, aucun envoi.

## À allumer avec
`concept:v2_ausfuehrung_1218` + `concept:v2_dossier_1218` (déjà an en prod) ; utile avec `concept:v2_wiederaufnahme_1220` (même groupement « même objet »).

## Ce que la clé ne fait PAS (manque : MIGRATION, non écrite)
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence, aucun id technique, aucune ville.
- Le contrat ou le véhicule visé par un ordre n'est pas dans la lecture du dossier (`v2_dossier_zeile` ne rend pas l'entwurf de l'ordre) ; aucun coût d'annulation
  n'existe en base ; le Fuhrpark n'a ni réservation ni condition d'annulation. Il faudrait une migration (signalée à COORD3, non écrite).
- `src/modules/v2/dossier/lesen/unterkunft.js` n'est pas modifié : sans le contrat visé, il n'y a rien de plus à lire.

## Fichiers
`src/modules/v2/ausfuehrung/storno1220.js` (neu, voisin ; wiederaufnahme.js, wiederaufnahme1220.js et ausfuehrung/index.js inchangés) ·
`src/modules/v2/ansicht/ausfuehrung/storno1220.js` (neu) · `schalter.js` (+ clé) · `V2Ausfuehrung.jsx` (2 lignes AJOUTÉES, marquées `/*storno1220*/`, 0 retirée) ·
`src/modules/v2/pilot/plan.js` (1 ligne). EntscheidungAnlegen.jsx, V2MeinZwilling.jsx, MeinZwilling.jsx : 0 ligne.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ansicht/ausfuehrung/__tests__/ausfuehrung-storno-1220.test.jsx` (7) : pur ; AUS = écran rendu clé ABSENTE dans le même processus, identique aux
variantes « aus », « AUS », « », « AN », « true », une valeur illisible et un lecteur qui lève ; le texte de V2Ausfuehrung.jsx ne porte que 2 lignes marquées (lu,
rien écrit) ; AN : lignes « Bei Verzicht », aucun appel de plus, aucun id.

## Standardwerte
« même objet » = égalité exacte du champ objekt du dossier ; coût : « Preis nicht festgelegt » ; aucune valeur figée.
