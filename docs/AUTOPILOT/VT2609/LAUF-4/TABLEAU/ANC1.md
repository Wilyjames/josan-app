# ANC1 — les ancres d'app, paquet 1

Branche : `l4c-anc1` (la seule où ANC1 écrit). Base : `origin/v2-socle` **4f70dd84c**
(train 74). Modèle : Opus 5. Journal des poses : `ANCRES-APP/anc1.md`.

## Lignes d'état

| quand | ligne |
|---|---|
| 14.10.2026 | **REPRISE.** La fenêtre précédente (`origin/lauf4-ancres-app` `82149985c`) ne portait plus qu'une ligne d'état : tous ses commits sont fondus au socle. Ses deux lignes de `TABLEAU/ANCRES.md` sont reprises ici telles quelles. Rien de son travail n'est à refaire. |
| 14.10.2026 | **RENDU (a) — décision ②.** `data-id={b.id}` sur les deux rangées de Berichte : `TeamleiterBereich.jsx:307` (à côté de `data-koordination-key`) et `GfCockpit.jsx:909` (qui n'avait aucune identité). Sur la même ligne, **2 + / 2 −**, aucune ligne décalée. Lève `berichtAnlageEntfernen` et `berichtAnlageNachreichen` (citation : `DREHBUCH-14-TAGE.md:549` [bl-r2] et `:589` [einsatzleiter-todos-ziele-bericht]). Bancs : `vitest src/modules/koordination/` **EXIT 0** (41 fichiers, 789 essais) ; `leser-anker --lots kontrolle --pruefen` **EXIT 0**, 0 faute. |
