# AUDIT Statistik / Datencenter / Rentabilität — LAUF 4

Cible : prod `a1f95e4a4` (train 22). Auditeur adverse, coordinateur C. Rien n'est corrigé ici.
Bancs : `bancs/*.test.js` — à copier dans `src/modules/statistik/__tests__/` puis
`npx vitest run <fichier>` (ROUGE attendu sur a1f95e4a4).

## Tableau des constats

| ID | Gravité | Fichier:ligne | Constat | Banc |
|----|---------|---------------|---------|------|
| ST-01 | Majeur | src/modules/statistik/sammler.js:293 (et :858) | Tankbeleg zugeordnet à PLUSIEURS Baustellen (`ziele[]`, écrit par kraftstoff/repository.js:769-796) : la Statistik met 100 % du coût sur `ziele[0]`, 0 sur les autres ; et `baustellenMitEchtemKraftstoff` ne marque que la première → les autres gardent l'estimation `fuelBy` | bancs/audit-st-01-tankbeleg-mehrere-baustellen.test.js (2 ROUGES) |
| ST-02 | Majeur | src/modules/statistik/logic.js:1257 (basisWert « erloes ») + :1343 | Pool « Pauschal nach Umsatz » : un chantier à Erlös NÉGATIF dans la période reçoit une part NÉGATIVE (ses coûts baissent), l'autre porte > 100 % du pool | bancs/audit-st-02-umsatzschluessel-negativer-erloes.test.js (ROUGE : Nord −500 €, Süd 1500 € pour un pool de 1000 €) |
| ST-03 | Majeur | src/modules/statistik/logic.js:850-865 (anteilsFenster) + :1855 (expandRecurring) | Eigene Kosten « monatlich » AVEC Leistungszeitraum (formulaire StatistikBereich.jsx:1700-1714 le permet) : chaque occurrence est étalée sur TOUT le Zeitraum, et l'horizon coupe les occurrences suivantes → Oktober 254,80 € au lieu de 300 € ; Σ 12 mois 1957,81 € ≠ Jahr 3600 € | bancs/audit-st-03-monatlich-mit-leistungszeitraum.test.js (2 ROUGES) |

## ST-01 — Tankbeleg multi-chantier : tout sur le premier

- Scénario : MA dépose un Tankbeleg 100 € pour un trajet qui sert « Baustelle Nord » et « Baustelle Süd »
  (dépôt Mitarbeiter, ou `tankbelegMehrfachZuordnen` du LN-Management). Kraftstoff-Manager contrôle (geprüft 100 €).
- Résultat : Rentabilität Nord Kraftstoff = 100 €, Süd = 0 € réel ; Süd n'étant pas dans `echterKraftstoff`,
  son estimation km×Verbrauch reste comptée (`logic.js:771`) → Süd porte une estimation, Nord porte tout le réel.
  Le Kasten-Dossier (`kraftstoff/logic.js:1453`, `zuordnungZiele(z).some(...)`) compte le Beleg sur CHACUN des chantiers :
  deux surfaces, deux chiffres.
- Même défaut pour les Postfach-Belege directs (`sammler.js:858`).
- Wortlaut 111/112 : le Tankbeleg doit être zugeordnet au chantier ; la répartition d'un coût multi-chantier (19.07) n'est pas faite.
- Recette correctrice attendue : partager le montant entre les `ziele` (clé : minutes/Einsätze du MA ce jour-là, ou part égale, groessteResteCt) et marquer chaque cible dans `echterKraftstoff`.

## ST-02 — Clé « nach Umsatz » avec Erlös négatif

- Scénario : Gutschrift sans facture d'origine (geld.js `gut.ohneBezug` → `alloc(-ct)`) ou Gutschrift > encaissé sur « Nord » ;
  « Süd » encaisse 1500 €. Statistiker règle une catégorie « Pauschal nach Umsatz » (1000 € ce mois).
- Résultat : `anteilSchluessel(rows,"erloes")` : summe = 1000 > 0 → Nord anteil −0,5, Süd 1,5 →
  Pauschal-Umlage Nord −500 €, Süd +1500 €. Le chantier déficitaire paraît meilleur ; l'autre est chargé de 150 % du pool.
- Recette : base « erloes » = max(0, erloesCt) (et repli si Σ positifs = 0).

## ST-03 — Monatsposten mit Leistungszeitraum

- Scénario : Statistiker saisit « Verpflegung 300 €, pro Kopf & Tag, Leistungszeitraum 01.01.–31.12.2026, Rhythmus monatlich ».
- Résultat : `expandRecurring` produit 12 occurrences portant TOUTES von=01.01/bis=31.12 ; `anteilsFenster` les étale chacune
  sur 365 jours ; `kostenHorizont` (fin du mois affiché) coupe les occurrences futures. Vue Oktober = 10 × 300 × 31/365 = 254,80 €,
  vue Jahr = 3600 €, Σ mois = 1957,81 €. Monat/Quartal faux, Jahr juste : deux écrans, deux chiffres.
- Recette : pour une position récurrente, la fenêtre d'une occurrence = son mois (∩ von/bis), pas tout le Zeitraum ;
  ou refuser rhythmus≠einmalig avec von/bis à la porte.
