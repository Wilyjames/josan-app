# Interrupteur `ma:antraege_per_id` (read_from, app_config)

- **Faute** : FAUTE-SICHT-03 (audit ba-14, 12.11.2026) — homonymes. « Mes Anträge » de la recherche MA rapprochait par le NOM : l'Antrag d'un homonyme (autre maId) se rangeait chez moi.
- **Code** : `src/components/MaSearch.jsx`, `meinAntrag(a, name, meId, perId)` (fin du module) ; `maSuchTreffer({ …, meId })`.
- **AUS (absent, défaut)** : rapprochement par le nom, identique à avant. Aussi quand l'appelant ne passe pas `meId`.
- **AN (`read_from["ma:antraege_per_id"] = "an"`)** et `meId` présent : une ligne qui porte un id (`maId`, sinon `mitarbeiterId`) est à moi si cet id est le mien ; une ligne SANS id garde le rapprochement par nom.
- **Ce que l'interrupteur retire** : la ligne d'un homonyme sous « Mes Anträge ». Rien d'autre.
- **Reste à faire (hors de ce lot)** : App.jsx doit passer `meId` au montage de la recherche MA (l.20059, `MaC2SucheTor`), de préférence le `mitarbeiter_id` du compte plutôt que `maByName` ; MaAntraege (App.jsx) doit appliquer la même règle. Tant que ce n'est pas fait, AN ne change rien dans l'app.
- **Allumer** : A, après preuve. **Éteindre** : retirer la clé.
- **Banc** : `src/__tests__/m1-fix-sicht03-1112/sicht03-homonymes.test.js`.
