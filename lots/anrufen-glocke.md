# Passation — lot « anrufen-glocke » (LAUF 4, josan-app), 06.11.2026

Tu reprends le lot « anrufen-glocke » du LAUF 4 de josan-app. Ce fichier te suffit : ne demande rien.

Au début de la session :
- Charge le skill `lauf4-lot` et suis-le.
- Réponds en français, court.
- Ton coordinateur est la session coordinatrice du LAUF 4 (son id est dans `KANAL.md` / `UEBERGABE-KOORDINATOR.md` de cette branche).
- Tu lui envoies RENDU, BLOQUÉ ou RECYCLE avec `send_message` (outil MCP claude-code-remote), en 12 lignes au plus.
- Le propriétaire a délégué ses décisions au coordinateur le 06.11. N'attends jamais une décision du propriétaire.

## 1. Identité

- Branche : `coord/anrufen-glocke`. Tu ne pousses que là, sans force-push.
- Tête : `03af31c40`.
- Base : `a569f7168`. C'est la partie A du lot « anrufen », livrée sur `claude/kind-franklin-29ztsw` (branche du lot notfall-sakra) et ACCEPTÉE (PREUVE-T2.md). Ne touche jamais `claude/kind-franklin-29ztsw`.
- Patch-id `git diff a569f7168 03af31c40 | git patch-id --stable` = `f96b1305ea51…`.
- Patch-id depuis `8aa6d3aea` (la tête rejetée) = `9dae76b85068…`.
- Commits, dans l'ordre :
  - `a5a87ded5` : partie B, serveur et client ;
  - `b7df1f64d` : n1, n2, n3 ;
  - `8aa6d3aea` : jeton App.jsx 5580, en commit à part ;
  - `7700228ac` : ESLint 0 ;
  - `03af31c40` : tour 2.
- Ligne d'état : `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/anrufen-glocke.md`.
  - Petit défaut connu : la 1re ligne dit « (ce commit) » au lieu de `a5a87ded5`. Corrige-le au prochain commit, sans réécrire l'histoire.

## 2. Mandat et décisions, dans l'ordre (06.11.2026)

1. Brief de départ, la partie B.
   - Bouton « 📞 <Name> anrufen » dans la CLOCHE Dispo, pour Notfall, Problem et Absage.
   - Le numéro ne voyage JAMAIS dans une notification : la copie KV `state:notifv2` est lue par toutes les sessions MA.
   - Il ne doit pas pouvoir être forgé.
   - Migration SQL minimale : `glocke_senden` pose `daten.anrufen_ma` pour une session MA, et écrase `anrufen`/`anrufen_ma` du payload pour TOUS les appelants.
   - Signature inchangée, CREATE OR REPLACE, SECURITY DEFINER, aucun GRANT nouveau, note de retour arrière.
   - Client : le numéro est résolu dans les Stammdaten déjà chargées, avec `anrufHref`. Sans Stammdaten, numéro ou nom, pas de bouton. « Kontakt öffnen » reste.
   - Bancs pglite et client, au moins 5 mutants.
   - INTERDITS : aucune base réelle, pas de PR, pas de stash, pas de force-push, ni main ni v2-socle.
2. n1, n2, n3 (coordination) :
   - n1 : +49 au plus 13 chiffres, 49 compris ; les autres pays gardent 15.
   - n2 : les parenthèses autour de l'indicatif en tête sont admises, « (0171) … » et « +49 (0)171 … ».
   - n3 : commentaire de ContactActions.jsx:33 mis à jour. Cas ajoutés à l'it.each.
3. Jeton App.jsx:5580 ACCORDÉ, pour UN remplacement pur : ` stammdaten={data&&data.stammdaten}` sur `<NotificationBell>` dans `Dispo`.
   - App.jsx reste à 22520 lignes.
   - Vérifier `git merge-tree` contre `origin/coord/dispoteam-modern` : ce lot tient la ligne 5577.
4. Limite acceptée : « 0171 1234567-1 » fait 13 chiffres, donc il reste un numéro valide.
5. Les 6 erreurs ESLint héritées de a569f7168, plus une de n2 :
   - variables inutilisées dans `qcm-los-n2/notfall-sakra-tour4/5` ;
   - `\-` dans kontakt.js ;
   - `istMaMeldung` exportée d'un .jsx, déplacée dans `modules/notifications/maMeldung.js`.
   - Objectif : ESLint 0 sur tous les fichiers touchés depuis `78c7a3e0d`.
6. Relecture de 8aa6d3aea REJETÉE (PREUVE-B.md). Tour 2, en commits au-dessus :
   - **M1** : `structuralSharing: false` sur `glockeAbfrage` SEULEMENT. Raison : le Symbol du Melder se perdait dans `replaceEqualDeep`. Banc obligatoire par la vraie requête : Notfall en tête après un premier chargement, puis `gelesen_am` qui change. Le mutant « structuralSharing remis » doit être rouge.
   - **m1** : `glocke_uebernehmen` ne recopie plus `anrufen`/`anrufen_ma` depuis state:notifv2. Elle est redéfinie dans la migration 140200 (banc S12).
   - **m2** : l'en-tête de la migration dit : pose AVANT le client ; un rollback serveur seul rouvre la forge (« harmlos » retiré).
   - **m3** : sous « Sakra ohne App-Konto: X — bitte direkt anrufen », le bouton dit « 📞 Melder <Name> anrufen ». Libellé figé par un banc.
   - **m4/m5** : kontakt.js, ESLint 0. Une parenthèse fermante sans ouvrante est refusée. Le 0 redondant de la regex n2 est retiré.
   - **m6** : `glocke_meldungen` ne rend `daten.anrufen_ma` qu'à un profil de bureau, jamais à une session MA. Dans la migration 140200, avec un banc.
   - **search_path ''**, noms qualifiés, sur les fonctions redéfinies.
   - Bancs serveur **MS6** (fiche supprimée acceptée) et **MS7** (clé lue via `profiles.mitarbeiter_id`), qui doivent mourir.

## 3. Fait et accepté, avec preuve

Les preuves sont sur la branche `origin/coord/preuves-anrufen` :
- `PREUVE-T2.md` : partie A (a569f7168) ACCEPTÉE.
- `PREUVE-B.md` (d88f10686) : 8aa6d3aea REJETÉE.
  - Accepté dans cette preuve : le serveur tient (aucune forge possible après la migration) ; App.jsx est un remplacement pur ; merge-tree donne 0.
  - Rejeté : M1, avec les mineurs m1 à m6.

## 4. Fait, pas encore relu

- `7700228ac` : ESLint 0.
- `03af31c40` : tour 2 complet (M1, m1–m6, search_path '', MS6/MS7).
- RENDU envoyé au coordinateur, qui a annoncé UNE relecture de l'ensemble.

## 5. Reste à faire

- Attendre le verdict de la relecture de `03af31c40`.
- Si elle est REJETÉE : corriger en commits AU-DESSUS, jamais en réécrivant.
  - Pour chaque point : un banc rouge sur la tête relue, puis vert ; au moins un mutant tué.
  - Puis RENDU avec sha, patch-id depuis a569f7168 et 8aa6d3aea, rouges, mutants et codes.
- Si elle est ACCEPTÉE : écrire RENDU final et s'arrêter. N'invente pas de travail.
- Critères de chaque RENDU :
  - ESLint 0 sur les fichiers touchés depuis 78c7a3e0d ;
  - les deux portes à 0 ;
  - `npm run build` à 0 ;
  - App.jsx 22520 lignes, `src/lib/roles.js` 1901, `src/styles.js` 21440 ;
  - aucun artefact fabriqué : LIENS-*.json, gate-sweep.json, *.kontrolle.json, drehbuch, BEWEIS, JOURS-BANC, JOUBAR, ORAKEL-*.json, WELT-DUMP.json ;
  - merge-tree 0 contre `origin/coord/dispoteam-modern`.

## 6. Jeton et migration

- **Jeton App.jsx** : seulement la ligne 5580, déjà utilisée. Tout autre changement dans App.jsx demande un nouveau jeton : BLOQUÉ partiel au coordinateur.
- **Migration** `supabase/migrations/20261106140200_anrufen_glocke_melder_vom_server.sql`. Numéro confirmé. NON POSÉE : seul le coordinateur pose, staging d'abord.
  - **À poser AVANT le client.**
  - Elle redéfinit `glocke_senden`, `glocke_uebernehmen` et `glocke_meldungen`.
  - Rollback : seulement avec le client.

## 7. Conception, pièges et limites

- Le Melder est le `source_key` de la fiche (`mitarbeiter.id = eigene_mitarbeiter_id()`, fiche non supprimée). C'est l'id de la fiche dans les Stammdaten. Ce n'est PAS `profiles.mitarbeiter_id`.
- Il n'est posé que pour `ma_notfall`, `ma_problem` et `ma_absage`. Les autres glocken MA ne changent pas leur `daten`, sinon elles resonneraient une fois.
- Client :
  - `zeileAlsMeldung` (repository.js) met la clé sous `Symbol` (`ANRUFEN_MA`, anrufMa.js) et la retire du plat. Aucun JSON ne peut produire ce Symbol (copie KV, payload) : une copie forgée ne donne rien.
  - `kv.sende` et `sendeAlle` retirent `anrufen`/`anrufen_ma`.
  - `anrufMa.js` reste SANS React, parce que repository.js l'importe. Le contexte React est dans `anrufKontext.js`. Des bancs moquent react et NotificationCenter : ne mets pas le contexte ailleurs.
- `NotificationBell` donne `null` au contexte quand `who.art === "ma"`. Seule la cloche Dispo (App.jsx 5580) reçoit les Stammdaten.
- `structuralSharing: false` uniquement sur `glockeAbfrage` (hooks.js).
- Mutant ÉQUIVALENT connu : remettre le `0` dans la regex n2 de kontakt.js.
- Limite acceptée : « 0171 1234567-1 » donne un bouton.
- `scripts/v10/balayage/migrations-wache.mjs` sort en 2 dans le cloud, faute de powershell et d'accès réel. Ce n'est pas un verdict.
- Pas de sous-agents. Pas de `sleep`. Verdicts au code de sortie nu.

## 8. Commandes des bancs (TZ=Europe/Berlin, déjà fixé par le hook)

```
npx vitest run src/__tests__/anrufen                 # 4 fichiers : server-pglite, client, abfrage, knoepfe
npx vitest run src/__tests__/anrufen/anrufen-glocke-server-pglite.test.js   # pglite, toutes migrations
npx vitest run src/__tests__/qcm-los-n2 src/modules/notifications/__tests__ \
  src/__tests__/push-kette-notify-tor.test.js src/__tests__/push-kette-uhr-pglite.test.js \
  src/__tests__/qcm/qcm-los-n1-server-pglite.test.js
# voisins : les tests qui citent glocke_senden|glocke_uebernehmen|glocke_meldungen|glockeAbfrage|zeileAlsMeldung|anrufHref|ContactActions|kontakt.js
grep -rlE "glocke_senden|glocke_uebernehmen|glocke_meldungen|glockeAbfrage|zeileAlsMeldung|anrufHref|ContactActions|kontakt\.js|sakraHinweis|istMaMeldung" src --include=*.test.* | xargs npx vitest run
npx eslint $( (git diff --name-only --diff-filter=d 78c7a3e0d) | grep -E '\.(js|jsx|mjs)$')
node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?
node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?
npm run build
git fetch origin coord/dispoteam-modern && git merge-tree --write-tree HEAD origin/coord/dispoteam-modern; echo $?
```

Dernier état (03af31c40) :
- `src/__tests__/anrufen` : 110 tests verts.
- Voisins : 123 fichiers, 1280 tests verts.
- ESLint 0 sur 41 fichiers.
- Portes 0/0, build 0, merge-tree 0.

## 9. État du dépôt

Arbre propre, tout est poussé : `coord/anrufen-glocke` = `03af31c40` sur origin.

## 10. Prochain geste

1. Lire la file : ReadNotifications.
2. Chercher le verdict de relecture de `03af31c40` sur `origin/coord/preuves-anrufen`.
3. S'il n'y a rien : ne rien faire, un message te réveillera.
4. S'il y a un verdict : appliquer la §5.

Pied de commit :
```
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4SriU6tuHvoUfahvcHa
```
