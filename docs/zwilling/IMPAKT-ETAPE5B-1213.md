# Étape 5b — aperçu d'impact et raccordements 3 · 6 · 7 (13.12.2026)

Clé : `zwilling:modul_band_1213` (la même que la bande de l'étape 5). **AUS** : aucun nœud, aucune lecture ; les trois
formulaires sont ceux d'hier. Aucune migration, App.jsx non touché ; chaque formulaire garde son nombre de lignes (l'accroche est ajoutée en fin de ligne existante : les bancs qui citent une ligne par son numéro restent justes).

## Aperçu d'impact avant d'enregistrer (concept ch. 5, ch. 6 Planung, ch. 13 « Simuler avant d'agir »)

Un volet replié sous les boutons de décision : une ligne (Schichten, heures du plan, profils touchés, points qui
s'ouvrent, se ferment ou passent au rouge) ; ouvert : les options rangées par effet, la file avant/après, les faits déjà
ouverts sur ces Schichten, la leçon d'Erfahrung qui vaut ici. Rien n'est écrit : on enregistre toujours par le bouton
du formulaire et sa question habituelle.

| Formulaire | Geste | Fichier | État |
|---|---|---|---|
| Bestätigung | Rückmeldung erfassen — ganze Woche bestätigt / abgelehnt | `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` | raccordé |
| Anträge | Schichttausch genehmigen / ablehnen (Vorschuss : jamais, paie) | `src/modules/antraege/components/SonstigeAntraegeBereich.jsx` | raccordé |
| Wochenplan | Plan an alle senden | `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx` | raccordé |
| Wochenplan | Person in eine Schicht setzen / herausnehmen (Einsatztabelle) | `src/legacy/App.jsx` | raccordé sous `zwilling:raccord_7_1213` (couche Z1R7, l.10947 ; fiche docs/schalter/zwilling-raccord-7-1213.md) |
| Wochenplan | Schicht-Detail (A-Nummer, Kunde, Einweisung) | `src/modules/einsatzsteuerung/components/SchichtDetail.jsx` | reste |
| Abwesenheiten | Einsatz freigeben / ablehnen (Urlaub trifft geplante Schicht) | `src/modules/abwesenheit/components/AbwesenheitenView.jsx` | reste : calcul prêt (`freigabeImpakt`, scène `?g=freigabe`), non posé — le fichier est sous la garde d'invariance de la paie (`hint-err-warn-paie-chromium` ⑥ : une ligne au plus, className seul) |
| Abwesenheiten | Urlaubsantrag genehmigen (Verwaltung) | `src/legacy/App.jsx` | raccordé sous `zwilling:raccord_7_1213` (couche Z1R7, l.13596) |
| Durchführung | Präsenz feststellen | `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx` | reste |
| Unterkunft | Bett zuweisen | `src/modules/unterkunft` | reste |
| Fahrgemeinschaft | Fahrgemeinschaft ändern | `src/modules/fahrgemeinschaft` | reste |

La liste vit dans `etape5/impakt.js` (`IMPAKT_FORMULARE`) ; le banc vérifie que chaque fichier existe.

Ce qui est calculé, et ce qui ne l'est jamais :
- **File avant / après** : `entscheidungen` sur le monde mesuré et sur un monde supposé (le Tausch décidé retire sa
  ligne de `tauschOffen` ; l'envoi ajoute ses Schichten à `bestaetigungOffen`, la Rückmeldung confirmée les en retire), profil par profil, par
  `entscheidungenFuerOhneVeroeffentlichung` — la file d'un profil **sans publication au serveur** (un monde supposé n'est
  jamais mesuré). Seule ligne ajoutée à `src/lib/entscheidungen.js` : cet export.
- **Heures** : celles du plan (`uhrzeit`, `von`/`bis`, nuit comprise), brutes, sans pause — l'écran le dit. Inconnu = « Stunden nicht im Plan », jamais zéro.
- **Profils touchés** : les profils de l'app (DROLE_LABEL), d'après la propagation du ch. 13 ; jamais une Funktion du Tagesbericht.
- Aucune donnée de paie, aucun montant, aucune donnée de santé (Vorschuss sans aperçu ; Krankmeldung jamais).

## Raccordement 3 — un seul classement
Les options d'un même geste sont rangées par leur effet sur la chaîne de l'heure (`nachWirkung`) : heures laissées sans
couverture (inconnu après zéro), puis faits rouges ouverts ; les faits ouverts/fermés suivent le tri de la bande
(`nachEffekt`). Deux options d'effet égal ne reçoivent pas de rang.
**Reste** : le Planungsassistent (Vorschlag, Ersatz) ne classe pas encore par logement, trajet et enveloppe LV.

## Raccordement 6 — une seule mémoire
L'aperçu lit les leçons d'Erfahrung des chantiers touchés (`useErfahrungLageQuellen`, la même lecture que la Lage) : au
plus deux, les certaines d'abord.
**Reste** : Machbarkeit et Ketten ne lisent pas encore les leçons ; la Bilanz ne compte pas les heures sauvées ; le Radar
n'entre pas dans la Lage.

## Raccordement 7 — une seule voix
La bande dépose son état (`etape5/zwillingStand.js`) ; le tiroir du Josan-Knopf le dit tel quel
(`etape5/ZwillingStimme.jsx`, section « Zwilling auf diesem Schirm » : compte, meilleure action, Warum). Rien n'est
recalculé, aucune seconde bande n'est montée. Écran sans bande (vues du Zwilling) : la section se tait.
**Reste** : « Frage an Josan » ne répond pas encore avec la chaîne de l'heure et les scénarios.
**Fait sous `zwilling:raccord_7_1213`** (13.12) : Lage et Mein Zwilling réunis en un accueil ; sur un écran sans bande, le tiroir
dit la file entière du profil ; la Mitarbeiter-App a sa bande et son tiroir (lecture) — docs/schalter/zwilling-raccord-7-1213.md.

## Bancs et captures
- `src/modules/zwillingRegler/__tests__/impakt-1213.test.jsx` (UTC et Europe/Berlin).
- Scène : `src/modules/zwillingRegler/__tests__/browser/impakt.html` (`?g=bestaetigung|tausch|plan|stimme|freigabe`, `?auf=1`, `?dark=1`, `?an=0`).
