# ANC1 — les ancres d'app, paquet 1

Branche : `l4c-anc1` (la seule où ANC1 écrit). Base : `origin/v2-socle` **4f70dd84c**
(train 74). Modèle : Opus 5. Journal des poses : `ANCRES-APP/anc1.md`.

## Lignes d'état

| quand | ligne |
|---|---|
| 14.10.2026 | **REPRISE.** La fenêtre précédente (`origin/lauf4-ancres-app` `82149985c`) ne portait plus qu'une ligne d'état : tous ses commits sont fondus au socle. Ses deux lignes de `TABLEAU/ANCRES.md` sont reprises ici telles quelles. Rien de son travail n'est à refaire. |
| 14.10.2026 | **RENDU (a) — décision ②.** `data-id={b.id}` sur les deux rangées de Berichte : `TeamleiterBereich.jsx:307` (à côté de `data-koordination-key`) et `GfCockpit.jsx:909` (qui n'avait aucune identité). Sur la même ligne, **2 + / 2 −**, aucune ligne décalée. Lève `berichtAnlageEntfernen` et `berichtAnlageNachreichen` (citation : `DREHBUCH-14-TAGE.md:549` [bl-r2] et `:589` [einsatzleiter-todos-ziele-bericht]). Bancs : `vitest src/modules/koordination/` **EXIT 0** (41 fichiers, 789 essais) ; `leser-anker --lots kontrolle --pruefen` **EXIT 0**, 0 faute. |
| 14.10.2026 | **RENDU (b), moitié composant.** `RueckwegKnopf.jsx` (l.40, l.72) et `RevisionKnopf.jsx` (l.23, l.43, l.55) : deux props neufs `anker` + `datenId`, rendus en `data-anker={anker} data-id={datenId}` **à côté** du `data-testid={testId}` existant, jamais à sa place (trois bancs exigent `testId`, doctrine « l'existant gagne là où il est »). Chez `RevisionKnopf`, l'ancre est sur les DEUX boutons — ils sont exclusifs dans le DOM (`if (!offen) return`), donc un seul nom joue le geste entier. **5 + / 5 −**, aucune ligne décalée : `RueckwegKnopf (70-74)` et `RevisionKnopf (21-48)` de K7 restent exactes. Bancs : `vitest src/modules/verwaltung/ src/modules/kraftstoff/` **EXIT 0** (139 fichiers, 1 692 essais) ; `npm run build` **EXIT 0** ; `leser-anker --lots kontrolle --pruefen` **EXIT 0**, 0 faute. Journal : `ANCRES-APP/anc1.md`. |
| 14.10.2026 | **BLOQUÉ.** Les 13 noms de `RueckwegKnopf` (8) et `RevisionKnopf` (5) restent muets jusqu'à ce que l'appel passe `anker=` : K7 décrit la pose en deux temps (« …PUIS `anker="…"` à l'appel »). Question exacte : **m'attribues-tu `VerwaltungBereich.jsx` (11 appels), `LeitstandBelege.jsx` (4) et `LeitstandRueckzahlungen.jsx` (1) pour y passer les 13 `anker=` et sortir l'identité cuite de `testId`, ou ces trois fichiers sont-ils du paquet d'ANC2 / ANC3 ?** Ce sont des endroits à part dans le § ③ de K7 (17, 4 et 3 ancres), donc je ne les touche pas sans ton mot. |
