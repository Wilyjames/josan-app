# AUDIT · Plan / Schicht / Bestätigung — LAUF 4 (cible prod a1f95e4a4)

Auditeur adverse, domaine Plan/Schicht/Bestätigung. Rien corrigé. Données inventées, PGlite seulement.
Les bancs de `bancs/` se jouent depuis un worktree de a1f95e4a4 copiés dans `src/__tests__/audit-plan-schicht/`
(`npx vitest run src/__tests__/audit-plan-schicht/<fichier>`).

## Tableau des constats

| # | Gravité | Fichier:ligne | Constat | Banc | Couvert par hotfix-schicht ? |
|---|---|---|---|---|---|
| PS-01 | **Majeur (droits + paie)** | `supabase/migrations/20261103090000_hotfix_conf2_vorbei_nur_einsatzleitung.sql:69-95` (`conf2_vorbei_garde` lit `snap` et `ts` DANS l'écriture du MA) ; règles `state:conf`/`state:conf2` `…20261027035900_w4_rls_schreiben_eigene_eintraege.sql:978-983` ; porte paie `src/lib/woche.js:155-161` | La garde « vorbei » du 03.11 date la Schicht avec le `snap.d`/`snap.u` et l'heure de réponse avec le `ts` que le MA écrit lui-même, jamais avec le plan. Sans `snap` (ou avec un `ts` antidaté), une Schicht passée passe « bestaetigt ». Or la paie paie une entrée `bestaetigt` sans `v`/`snap` (`woche.js:161` ne compare l'empreinte que si elle existe). Le contenu reste libre : fausse procuration, refus sans motif. Et `state:conf` v1 n'a aucune garde « vorbei », alors que la v1 plus récente l'emporte (`woche.js:155-156`). | `bancs/ps01-ma-schreibt-conf2-selbst-pglite.test.js` : 6 rouges ; témoins verts (clé d'autrui refusée ; snap réel + ts présent refusé) | Non : la 150600 juge `zuweisungen` (tables). La prod écrit le KV (`bestaetigungBackend() = "kv"`, `repository.js:99-106`) |
| PS-02 | **Majeur (notification perdue)** | `src/modules/bestaetigung/repository.js:184` (snap/v écrits seulement pour « bestaetigt ») ; `src/modules/bestaetigung/logic.js:229` (`return E` pour abgelehnt/pendeln) ; `src/modules/einsatzsteuerung/planSenden.js:215` (filtre `abgelehnt` avant tout) | Une Schicht REFUSÉE puis MODIFIÉE par la Dispo reste « abgelehnt » pour toujours. « Plan senden » la retire : ni Mitteilung, ni cloche, ni `wa`. L'homme n'apprend jamais la nouvelle proposition, et la Dispo la voit toujours rouge « abgelehnt » avec l'ancien motif. | `bancs/ps02-refus-puis-update-ohne-neue-frage.test.js` : 2 rouges | Non (hotfix-schicht-rpc : même filtre, `planSenden.js:308`, même `return E`, `logic.js:229`) |

## PS-01 — détail

**Scénario.** Hans (compte MA) n'a pas confirmé sa Schicht du mardi 29.09. Elle est passée, et l'écran lui dit « Vorbei — die Einsatzleitung bestätigt ». Il envoie à la main, avec son propre jeton, un `update app_state … key='state:conf2'` qui contient `schichten["b0:t1:p0"] = {st:"bestaetigt", ts:<maintenant>}`, **sans `snap`**. Les deux gardes laissent passer :
- `trg_15_app_state_ma_eigene` : la clé finit par son nom ;
- `trg_15y_conf2_vorbei` : sans `snap`, pas de fin lisible, donc « frei ». Avec le vrai `snap` et un `ts` antidaté au 28.09, le résultat est le même.

La paie (`torBestaetigt`) lit alors la Schicht comme confirmée : `v` est nul, donc il n'y a pas de comparaison d'empreinte. Il peut aussi :
- signer « stellvertretend, erfasst_von: Einsatzleitung » ;
- refuser sans motif ;
- poser `state:conf["<tag>_hans probe"] = "<ts>|app"`. La v1 n'a aucune garde « vorbei », et elle l'emporte quand elle est plus récente.

**Preuve.** Banc PGlite sur les 578 migrations + seed :
- témoin A (écrire l'entrée d'un autre) : refusé ;
- témoin B (vrai snap, ts présent) : refusé « vorbei » ;
- ①, ①b, ②, ③, ④ : acceptés ;
- la lecture superuser confirme que les valeurs forgées sont bien en base.

**Piste (pour B).** Dans la garde, prendre la date et l'heure de la Schicht dans le PLAN (`plan:week:<tag>`, bloc/jour de `b<bi>:t<d>`), pas dans le `snap` écrit. Prendre l'heure de réponse = `now()` pour une session MA en ligne (le rejeu hors ligne : le borner par la version lue, pas par un `ts` libre). Refuser au MA `stellvertretend`/`erfasst_von` et un `abgelehnt` sans `grund`. Couvrir `state:conf` v1 par la même règle. ATTENTION : l'écran MA réécrit légitimement `state:conf` v1 (`onLegacy`, `src/legacy/App.jsx` ~20662) ; ce chemin doit rester vert.

## PS-02 — détail

**Scénario.** Hans refuse sa Schicht du mardi 06:00-14:00 (« zu früh »). Pour le garder, la Dispo la déplace à 09:00-17:00, puis clique « Plan senden » (ou « nur Neue »). Le refus n'a ni `snap` ni `v` (`kv.antwort` n'en écrit que pour « bestaetigt »). `statusFuer` rend donc « abgelehnt » tel quel, et `planAnAlleSenden` retire la Schicht avant de calculer les destinataires, y compris les `veraltet`. Résultat : « Niemand angesprochen », pas de cloche, et la Bestätigung de la nouvelle version n'est jamais demandée. Wortlaut : « quand un mitarbeiter reçoit une proposition de schicht il doit pouvoir recevoir des notifications » ; n° 558, « après un update… ».

**Piste.** Écrire `snap`/`v` aussi pour `abgelehnt`/`pendeln`. Dans `statusFuer`, une empreinte différente → « geaendert » (ou « offen, neue Version »). Le filtre de `planSenden` ne retire alors que le refus de LA version actuelle.
