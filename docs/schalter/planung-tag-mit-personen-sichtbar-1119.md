# `planung:tag_mit_personen_sichtbar_1119` — un jour avec des personnes est une Schicht visible

**État livré : AUS.** Hotfix du 19.11.2026. Règle du propriétaire : « Aucune Schicht planifiée ne doit
disparaître de l'Einsatzplanung / Einsatzleitung. »

## Le défaut (mesuré en prod)
La grille du Wochenplan et les vues de l'Einsatzleitung ne montrent un jour d'un Kasten que s'il a une
heure, un Kunde, une A-Nr. ou la marque « geplant » (`tagGeplant`, `tagAmBoard`). Un jour qui porte des
**personnes** (gemeldet ou abgerechnet) mais rien de tout cela n'a pas de carte. Les personnes sont
invisibles pour l'Einsatzleitung. Cas réels : KW46 b9:t6 (trois personnes), KW45 b14:t6 (deux
personnes, Kasten sans titre). Le plan leur avait été envoyé.

## AUS / AN

| | Grille Wochenplan | Détail du Kasten | Lage « Heute im Einsatz » / Cockpit « Heute im Einsatz » | Einsatzsteuerung (Befund, doppelt) |
|---|---|---|---|---|
| **AUS** | comme la prod : pas de carte | pas de panneau pour ce jour | comme la prod | comme la prod |
| **AN** | une carte « ohne Uhrzeit », rouge « UNVOLLSTÄNDIG » (Uhrzeit, Kunde… manquent) | le panneau du jour s'ouvre : on y tape l'Uhrzeit | les personnes comptent ; l'heure dit « ohne Uhrzeit » | le jour est jugé comme les autres (avertissement « doppelt » possible) |

Toujours : un jour **vide** reste invisible. Une fonction posée **sans nom** n'est pas une personne
(reste invisible). Un jour normal ne change pas.

## Ce qui ne change pas (vérifié par banc)
- `tagGeplant`, `tagHatDaten` : inchangés. La décision d'affichage est séparée (`tagNurMitPersonen`,
  `tagSichtbar` dans `src/lib/tagMarken.js`).
- `weekEinsaetze`, `computeWeek`, `blockDays` : inchangés, octet pour octet sous AN. La paie, le
  Zeitbefund, le LN, la Präsenz-Kontrolle, la Bestätigung et le Fuhrpark lisent ces chemins-là.
  La paie et le Zeitbefund ne lisent pas `tagGeplant` directement.
- Aucune donnée, aucune écriture, aucune migration. L'affichage ne modifie pas la semaine.
- Les gestes (`toggleDay`, `istLetzteSchicht`, suppression) gardent `tagGeplant`. Taper l'Uhrzeit dans
  le panneau, ou activer le jour par son chip, est le geste normal de l'Einsatzplaner : le jour devient
  alors planifié pour tout le monde (paie comprise).

## Fichiers
- `src/lib/tagMarken.js` — la clé (`tagMitPersonenSichtbarAn`, `tagMitPersonenSichtbarSetzen` pour les
  bancs), `tagNurMitPersonen`, `tagSichtbar`.
- `src/lib/woche.js` — `tagAmBoard` (grille) ; `weekEinsaetzeSichtbar` (nouveau : `weekEinsaetze`
  + les personnes de ces jours, marquées `nurPersonen`, calculées par `weekEinsaetze` sur une copie).
- `src/lib/schichtVollstaendig.js` — `schichtLuecken` : sous AN, ces jours sont incomplets.
- `src/lib/smart/startTag.js` — `heuteEinsaetze` (Lage) ; groupe `ohneUhrzeit`.
- `src/modules/smart/components/Lage.jsx` — « ohne Uhrzeit » à la place de « — ».
- `src/legacy/App.jsx` — Cockpit : `E` passe par `weekEinsaetzeSichtbar` (« Heute im Einsatz », « Einsätze heute »,
  avertissements absence / Verfügbarkeit), pastille « ohne Uhrzeit » ; détail du Kasten (panneau du jour).
  Même nombre de lignes qu'avant.
- `src/modules/einsatzsteuerung/logic.js` — `doppelteAmTag`, `wochenBefund`.

## Pas couvert (volontairement)
- Präsenz-Kontrolle, Bestätigung, LN, Material, Wochen-Übersicht (heures), Projektierung : ils lisent
  `weekEinsaetze` / `tagGeplant` et portent des écritures ou la paie. Le jour y apparaît dès que
  l'Uhrzeit est tapée.
- Le chip du jour dans le détail du Kasten reste « éteint » : le cliquer active le jour (marque
  « geplant », personnes gardées), comme aujourd'hui.

## Bancs
- `src/__tests__/hf-tag-sichtbar-1119/tag-mit-personen-sichtbar.test.js` — 15 tests. Sur la base
  1dedacd2e7 : 10 rouges (AN), 5 verts (AUS = prod, jour vide, jour normal, paie). Après : 15 verts.

- Rendu navigateur (démo, semaines KW46/KW47 anonymes, dimanche 15.11) : Wochenplan 51 cartes AUS → 52 AN
  (la carte « ohne Uhrzeit · 6 fehlt » avec les 3 personnes), en 1280 et 390, sans débordement ; le clic
  ouvre le Kasten avec le panneau du dimanche (« UNVOLLSTÄNDIG · Uhrzeit… »). Cockpit « Einsätze heute »
  9 → 12. Lage : 5 → 6 Baustellen, 9 → 12 Schichten.
- Pin mis à jour : `agenten-konf2-s35-…test.js` attend désormais
  `const on=tagGeplant(D)||tagNurMitPersonen(b,d);if(!on)return null;` (même sens sous AUS).

## Allumage / retour
`read_from["planung:tag_mit_personen_sichtbar_1119"] = "an"` ; retour : retirer la clé (relue toutes
les 5 minutes, sans déploiement). Aucune migration, aucune donnée.
