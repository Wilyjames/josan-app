# AUDIT · Plan / Schicht / Bestätigung — LAUF 4 (cible prod a1f95e4a4)

Auditeur adverse, domaine Plan/Schicht/Bestätigung. Rien corrigé. Données inventées, PGlite seulement.
Les bancs de `bancs/` se jouent depuis un worktree de a1f95e4a4 copiés dans `src/__tests__/audit-plan-schicht/`
(`npx vitest run src/__tests__/audit-plan-schicht/<fichier>`).

## Tableau des constats

| # | Gravité | Fichier:ligne | Constat | Banc | Couvert par hotfix-schicht ? |
|---|---|---|---|---|---|
| PS-01 | **Majeur (droits + paie)** | `supabase/migrations/20261027035900_w4_rls_schreiben_eigene_eintraege.sql:978-983` (règles `state:conf`/`state:conf2` = `karte` + `endet:_{name}`) ; porte paie `src/lib/woche.js:126-150` (`torBestaetigt`) | La garde serveur ne juge que la CLÉ `<tag>_<nom>`, jamais le contenu. Une session MA écrit directement : une Schicht PASSÉE « bestaetigt » (la porte client l'interdit : `befehle.js:163-166`), une fausse procuration `stellvertretend/erfasst_von`, un refus sans motif, une confirmation v1 de semaine entière. `torBestaetigt` fait de ces entrées la porte de la paie. | `bancs/ps01-ma-schreibt-conf2-selbst-pglite.test.js` : 5 rouges, témoin vert | Non : la 150600 juge `schicht_antwort` sur `zuweisungen` (tables). La prod écrit le KV (`bestaetigungBackend() = "kv"`, `repository.js:99-106`) |

## PS-01 — détail

**Scénario.** Hans (compte MA) n'a pas confirmé sa Schicht du mardi 29.09. Elle est passée, et l'écran lui dit « Vorbei — die Einsatzleitung bestätigt ». Il envoie à la main (console ou client REST, avec son propre jeton) un `update app_state set value=… where key='state:conf2'` qui contient `conf2["2026-09-28_hans probe"].schichten["b0:t1:p0"] = {st:"bestaetigt", …}`. Le trigger `trg_15_app_state_ma_eigene` accepte, parce que la clé finit par son nom. La paie (`torBestaetigt`) lit alors cette Schicht comme confirmée. Il peut aussi signer « stellvertretend, erfasst_von: Einsatzleitung » (une procuration que personne n'a faite), refuser sans motif, ou poser `conf["<tag>_hans probe"] = "<ts>|app"`, la v1 « semaine entière ».

**Preuve.** Banc PGlite sur les 578 migrations + seed. Le témoin (écrire l'entrée d'un autre homme) est refusé : la garde de clé marche. ①②③④ sont acceptés. La lecture superuser confirme que les valeurs forgées sont bien en base (pas un UPDATE filtré à 0 ligne).

**Piste (pour B).** Un juge du contenu sur `state:conf2`/`state:conf` pour le rôle MA, à l'image de `schicht_antwort_richter` (150600) : jour passé → refus ; `stellvertretend`/`erfasst_von` interdits au MA ; `abgelehnt` sans `grund` → refus ; `state:conf` v1 refusé au MA (le client n'écrit plus la v1 que par `onLegacy`, à vérifier).
