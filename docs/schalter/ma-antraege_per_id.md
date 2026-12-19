# Interrupteur `ma:antraege_per_id` (read_from, app_config)

- **Faute** : FAUTE-SICHT-03 (audit ba-14, 12.11.2026) — homonymes. « Mes Anträge » de la recherche MA rapprochait par le NOM : l'Antrag d'un homonyme (autre maId) se rangeait chez moi.
- **Code** : `src/components/MaSearch.jsx`, `meinAntrag(a, name, meId, perId)` (fin du module) ; `maSuchTreffer({ …, meId })`.
- **AUS (absent, défaut)** : rapprochement par le nom, identique à avant. Aussi quand l'appelant ne passe pas `meId`.
- **AN (`read_from["ma:antraege_per_id"] = "an"`)** et `meId` présent : une ligne qui porte un id (`maId`, sinon `mitarbeiterId`) est à moi si cet id est le mien ; une ligne SANS id garde le rapprochement par nom.
- **Ce que l'interrupteur retire** : la ligne d'un homonyme sous « Mes Anträge ». Rien d'autre.
- **Reste à faire (hors de ce lot)** : App.jsx doit passer `meId` au montage de la recherche MA (l.20059, `MaC2SucheTor`), de préférence le `mitarbeiter_id` du compte plutôt que `maByName` ; MaAntraege (App.jsx) doit appliquer la même règle. Tant que ce n'est pas fait, AN ne change rien dans l'app.
- **Allumer** : A, après preuve. **Éteindre** : retirer la clé.
- **Banc** : `src/__tests__/m1-fix-sicht03-1112/sicht03-homonymes.test.js`.

## Moitié App.jsx (M2.audit-lib, 12.11) — remplacements sur place, App.jsx reste à 22520 lignes
- `meId` = `konto.mitarbeiter_id` (le compte connecté, `account`) ; sans compte lié (vue empruntée par la Dispo), `null` = le nom, comme avant. Jamais `maByName` : avec deux homonymes, il peut rendre l'autre.
- l.20059 : le montage `MaC2SucheTor` passe `meId` (après `onClose`).
- l.20023 : le montage `MaAntraege` passe `meId` (après `nurLesen`).
- l.21467 : `MaAntraege` accepte `meId=null`.
- l.21476 : sous AN et avec `meId`, une ligne qui porte l'id (`maId`, sinon `mitarbeiterId`) d'un AUTRE sort avant le filtre « meine » ; une ligne sans id reste au nom.
- l.21478 : la liste entière revient juste après « meine » (pour `SakraLnBereich`, l.21501, inchangée).
- Écart avec la moitié components : la ligne « meine » (l.21477) est épinglée mot pour mot par des bancs (r33, konf2-s37). Elle garde donc AUSSI le nom : une ligne à mon id sous un autre nom n'entre pas (comme aujourd'hui). AN ne fait que retirer la ligne de l'homonyme.
- Écart : `MaSearch` (le composant de repli, `ersatz`) ne lit pas `meId` ; seule `MaC2Suche` le fait.
- Banc : `src/__tests__/m2-audit-lib-1112/sicht-03-ma-antraege-per-id.test.js`.
- Allumer seulement quand les deux moitiés sont en prod.

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20059` (`MaC2SucheTor`).
