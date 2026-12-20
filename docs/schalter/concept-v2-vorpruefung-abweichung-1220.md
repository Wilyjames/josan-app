# concept:v2_vorpruefung_abweichung_1220 — V2 · Entscheidung anlegen : Abweichungen der Vorprüfung zeigen, gültige Optionen behalten (concept 14.3 Punkt 3, l. 1035)

**Clé** : `read_from["concept:v2_vorpruefung_abweichung_1220"] = "an"` — AUS par défaut (absente), client seulement. L'écran doit déjà être allumé
(`concept:v2_entscheidung_anlegen_1219` + `concept:v2_dossier_1218`) et la pré-vérification G7 (`v2audit:g7_vorpruefung_1218`, bouton « Quellen neu prüfen »).
Lue par `src/modules/v2/ansicht/entscheidung/abweichung1220.jsx` (`abweichungAn`).

**Profil** : Büro mit dem Recht `ansicht.entscheidungen` (Geschäftsführung, Disposition) — „Mein Zwilling“, Karte „Entscheidung anlegen“. Ein Mitarbeiter-Konto sieht nichts.

**Retour (Rückweg)** : clé absente, illisible ou ≠ "an" → `abweichungMehr` rend l'élément reçu, tel quel (identité) ; l'écran est identique à la base du lot (la tête « Suite » 25b885d07d,
où l'écran est celui de la prod 437ee538df). Le banc CALCULE la référence à l'exécution (le fichier de la base relu par git, même parcours, pour chaque réponse du serveur) : arbre, texte, appels — aucune empreinte figée.
Aucune migration, aucune écriture.

**Pourquoi** : le concept 14.3 point 3 demande de montrer les écarts avant d'appliquer et de garder les actions encore valides, sans recommencer toute l'étude pour un changement sans effet opérationnel.
Jusqu'ici l'écran disait seulement « Seit der Diagnose geändert: … Neue Freigabe nötig. » : ni la version avant/après, ni ce qui reste valable.

## Ce que fait la clé
Après « Quellen neu prüfen », sous la ligne du dossier :
- **Geändert seit der Diagnose : <Quelle> (alt → neu)** — la version avant et maintenant, seulement si elle est lisible (courte, pas un hash) ; sinon « (Version geändert) », jamais une empreinte.
- **Nicht gelesen : …. Erst neu lesen.** pour une source qui n'a pas pu être relue.
- **Unverändert, diese Lesungen bleiben gültig : …** — les sources de la diagnose lues et restées identiques ; « nicht gelesen » s'il n'y en a pas.
- **Wirkung der Abweichung auf die Optionen : nicht gelesen** — le lien source → option n'est pas stocké, rien n'est déduit.
- **Keine Abweichung : die Freigabe bleibt, keine neue Prüfung nötig.** quand tout est identique.
- **Optionen übernehmen** (seulement s'il y a un écart ou une source non lue) : remet l'objet et les options du dossier dans le formulaire « Neues Dossier » ; un geste est gardé s'il existe encore dans la Vernetzung, sinon « Nur lesen ». Le bureau relit puis enregistre par le chemin habituel : l'étude n'est pas à ressaisir. Le bouton n'écrit rien.

## Empfehlung
**an** — lecture seule de la réponse déjà reçue ; le bouton ne remplit que le formulaire.

## À allumer avec
`concept:v2_entscheidung_anlegen_1219` + `concept:v2_dossier_1218` + `v2audit:g7_vorpruefung_1218` (sans G7 aucun bouton de pré-vérification, donc rien à montrer).

## Ce que la clé ne fait PAS
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom, aucun motif d'absence, aucun id technique, aucune ville.
- Elle ne change ni la pré-vérification, ni le refus du serveur (une version changée garde `gueltig = false` : la décision exige un nouveau dossier). Elle ne classe pas un écart « sans effet opérationnel » : le serveur ne rend pas la nature du changement.
  Les sortes de changement (`bezeichnung`…) existent dans `ausfuehrung/vorpruefung.js` (pur, par opération) mais ne sont pas stockées pour un dossier : rendre la nature de l'écart demande une décision côté serveur (migration, non écrite ici).
- Après un « Wählen » refusé, le bloc ne s'affiche pas (seule la vérification explicite le nourrit) : même comportement qu'aujourd'hui pour le bloc de version.

## Fichiers
`src/modules/v2/ansicht/entscheidung/abweichung1220.jsx` (neu) · `EntscheidungAnlegen.jsx` (1 import + 1 ligne `mehr=` enveloppée) · `src/modules/v2/pilot/plan.js` (1 ligne).
`vorpruefung.js`, `speicher.js`, V2MeinZwilling.jsx, MeinZwilling.jsx : 0 ligne.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ansicht/entscheidung/__tests__/vorpruefung-abweichung-1220.test.jsx` (9) : pur, AUS = référence calculée (6 réponses du serveur × 3 formes d'« aus »), AN = le bloc et rien d'autre, bouton sans écriture.
Voisins relancés : `a61-porte-dossier-1219`, `besoin-i120b-dossier-verlauf-1219`, `entscheidung-anlegen-a2`, `entscheidung-garde-a44` (les deux `*-chromium` : pré-grep ≠ 0, non lancés).

## Standardwerte
Aucune valeur figée ; les versions viennent du serveur.
