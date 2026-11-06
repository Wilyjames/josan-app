# Passation — lot « anrufen-glocke » (LAUF 4, josan-app), 06.11.2026

> Ce fichier se suffit à lui-même. Le bloc §10 « PROMPT DE REPRISE » se colle tel quel dans une nouvelle session.
> Heures : UTC (Berlin = UTC+1). Commits : heure de Berlin.

---

## 0. En une phrase

Le lot ajoute dans la cloche Dispo, sur les avis Notfall, Problem et Absage d'un Mitarbeiter, un bouton « 📞 <Name> anrufen ».
- Le numéro ne voyage JAMAIS dans la notification.
- Le serveur nomme le Melder (`daten.anrufen_ma` = clé de sa fiche), et le payload ne peut pas le forger.
- La Dispo trouve le numéro dans ses propres Stammdaten.

Tête `03af31c40` : tour 2 rendu, en attente du verdict « B2 » du coordinateur.

---

## 1. Identité, branches, têtes

| Élément | Valeur |
|---|---|
| Branche du lot | `coord/anrufen-glocke`. Pousser seulement là, `git push origin coord/anrufen-glocke`, jamais de force-push |
| Base | `a569f7168`, partie A du lot « anrufen », sur `claude/kind-franklin-29ztsw` (branche du lot notfall-sakra : NE JAMAIS Y TOUCHER) |
| Tête actuelle | `03af31c40` (poussée, arbre propre) |
| patch-id `git diff a569f7168 03af31c40 \| git patch-id --stable` | `f96b1305ea51…` |
| patch-id `git diff 8aa6d3aea 03af31c40 \| git patch-id --stable` | `9dae76b85068…` |
| Diff a569f7168..03af31c40 | 18 fichiers, +1093 / −30 |
| Branche des preuves (relectures adverses) | `origin/coord/preuves-anrufen` : `PREUVE-T2.md`, `PREUVE-B.md` (commit d88f10686). Le verdict B2 y arrivera |
| Branche voisine à surveiller | `origin/coord/dispoteam-modern` (tient App.jsx:5577). Toujours `git merge-tree` = 0 |
| Ligne d'état du lot | `docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/anrufen-glocke.md` (sur la branche du lot) |
| Coordinateur | la session coordinatrice LAUF 4 (son id est dans `KANAL.md` ou `UEBERGABE-KOORDINATOR.md` de coord/uebergabe). Messages par `send_message` (MCP claude-code-remote) |

Commits du lot, dans l'ordre (heure de Berlin) :

| sha | heure | objet |
|---|---|---|
| `a5a87ded5` | 17:04 | partie B, tour 1 : migration, client, bancs |
| `b7df1f64d` | 17:07 | n1, n2, n3 (`anrufHref`) |
| `8aa6d3aea` | 17:08 | jeton App.jsx:5580, commit à part |
| `7700228ac` | 17:39 | ESLint 0 sur les fichiers touchés depuis 78c7a3e0d |
| `03af31c40` | 17:52 | tour 2 : M1, m1–m6, search_path '', MS6/MS7 |

---

## 2. Historique complet

### 2.1 Partie A (autre fenêtre, lot « anrufen »), `a569f7168`, ACCEPTÉE

- Ce qu'elle fait :
  - la cloche ne porte plus aucun numéro ;
  - un avis de Meldung montre « 💬 Kontakt öffnen » (ouvre le fil Dispo↔MA) ;
  - l'appel est dans l'en-tête du fil, avec le numéro des Stammdaten (`anrufHref(selMa.tel)`, App.jsx vers 13808) ;
  - `anrufHref` applique une règle stricte.
- Preuve : `PREUVE-T2.md` (coord/preuves-anrufen).
- Le coordinateur m'a demandé d'y ajouter les mineurs n1 à n3 (§2.3).

### 2.2 Partie B, tour 1 : `a5a87ded5`, puis `b7df1f64d` et `8aa6d3aea`. REJETÉE (PREUVE-B.md)

Livré :
- migration `20261106140200` (glocke_senden) ;
- `anrufMa.js` (clé sous Symbol) ;
- `zeileAlsMeldung` qui pose le Symbol ;
- `kv.sende` et `sendeAlle` qui retirent les champs ;
- `AnrufMelder` dans la cloche ;
- contexte `AnrufStammdaten` ;
- App.jsx:5580.

Verdict REJETÉ sur `8aa6d3aea` (patch-id `29a4513d38b2…`). Le serveur tient, mais il y a **M1** et les mineurs m1 à m6 :

| Constat | Détail | Correctif (tour 2, `03af31c40`) |
|---|---|---|
| **M1** (majeur) | React Query `structuralSharing` (`replaceEqualDeep`, `Object.keys` seulement) perd la clé Symbol. Pas de bouton sur la Notfall qui arrive cloche ouverte, et il disparaît quand l'avis est lu | `structuralSharing: false` sur `glockeAbfrage` SEULE (hooks.js:114). Banc `anrufen-glocke-abfrage.test.jsx` par QueryObserver et useQuery |
| m1 | `glocke_uebernehmen` (20261010120000:108-110) recopie `anrufen`/`anrufen_ma` depuis state:notifv2, qu'une session MA peut réécrire | Redéfinie dans 140200 : les deux clés sont retirées ; le Melder posé par le serveur d'une ligne existante reste (banc S12, S12 bis) |
| m2 | L'en-tête disait le rollback « harmlos » | L'en-tête dit maintenant : pose AVANT le client ; rollback SEULEMENT avec le client, sinon la forge rouvre |
| m3 | Sous « Sakra ohne App-Konto: X — bitte direkt anrufen », le bouton disait « 📞 <Melder> anrufen » : confusion avec X | `istSakraHinweis` (id `…:sakra-<grund>:…`) donne « 📞 Melder <Name> anrufen ». Banc qui fige le libellé |
| m4 | `\-` inutile dans la regex n2 (ESLint) | retiré |
| m5 | Parenthèses non appariées acceptées (« 0171) … », « (0171))) … », « 0171 () … ») ; `0` redondant dans la regex n2 | `klammernPaarig` (kontakt.js:47) : paires, non vides, sans imbrication ; regex n2 sans `0` |
| m6 | `glocke_meldungen` rend `daten.anrufen_ma` à une session MA | Redéfinie dans 140200 : seul un profil de bureau (`role <> 'mitarbeiter'`) reçoit `anrufen_ma` |
| Note search_path | `public, pg_temp` au lieu de `''` | `search_path = ''` sur les 3 fonctions, tous les noms qualifiés |
| MS6 / MS7 | Mutants tués seulement par les sondes du relecteur | Bancs MS6 (fiche supprimée → pas de Melder) et MS7 (clé = source_key de la fiche liée, pas `profiles.mitarbeiter_id`) |

Entre les deux tours, en commit à part `7700228ac` : ESLint 0 (§3, décision 16:35Z).

### 2.3 Tour 2 : `03af31c40`, RENDU à 17:52 Berlin, verdict « B2 » attendu

Rouges des bancs avec les sources de `8aa6d3aea` : 15. Ils couvrent :
- abfrage ×3, m3, m5 ×6, S12 ×2, m6, forme ;
- « une autre glocke », qui vient du déplacement d'`istMaMeldung` dans `7700228ac`.

---

## 3. Décisions du coordinateur, datées (UTC)

| Heure (UTC) | Décision |
|---|---|
| ~15:45 (brief) | Partie B AUTORISÉE. Une migration minimale avec un numéro après 20261106140100 (pris : `20261106140200`) |
| | `glocke_senden` : session MA → `daten.anrufen_ma` ; écraser `anrufen`/`anrufen_ma` du payload pour TOUS ; Dispo n'a jamais de `anrufen_ma` |
| | Signature inchangée, idempotent, SECURITY DEFINER, aucun GRANT, note de rollback |
| | Client : numéro depuis les Stammdaten (`mitarbeiter[id].tel`) + `anrufHref` + nom, sinon pas de bouton ; « Kontakt öffnen » reste |
| | Bancs pglite et client, au moins 5 mutants. App.jsx : jeton seulement, remplacements purs, 22520 lignes |
| | Aucune base réelle (le coordinateur pose, staging d'abord), pas de PR, pas de stash, pas de force-push, ni main ni v2-socle |
| 15:54 | Partie A acceptée. Ajouter à mon lot : **n1** (+49 au plus 13 chiffres, 49 compris ; les autres pays 15) ; **n2** (« (0171) … » et « +49 (0)171 … » admis) ; **n3** (commentaire ContactActions.jsx:33). Cas dans l'it.each |
| 16:05 | **Jeton App.jsx:5580 ACCORDÉ** : 1 remplacement pur ` stammdaten={data&&data.stammdaten}` sur `<NotificationBell>` dans `Dispo`. 22520 lignes. merge-tree contre `origin/coord/dispoteam-modern` (5577) obligatoire. Numéro 20261106140200 confirmé. Commit à part |
| 16:07 | Limite « 0171 1234567-1 » (13 chiffres → bouton) **acceptée telle quelle** |
| 16:35 | Tête 8aa6d3aea en relecture, n'y touche pas. Commit à part : **6 erreurs ESLint** (tour4:55, tour5:53/71/80, kontakt.js:41 `\-`, NotificationCenter.jsx `istMaMeldung` à déplacer dans un module lib, comportement inchangé). Objectif ESLint 0 sur les fichiers touchés depuis 78c7a3e0d |
| 16:36 | **8aa6d3aea REJETÉE.** Tour 2 : M1 `structuralSharing: false` sur glockeAbfrage seulement (banc par la vraie requête : premier chargement, Notfall en tête, puis `gelesen_am` ; rouge sur 8aa6d3aea ; mutant remis → rouge) ; m1 ; m2 ; m3 ; m4/m5 ; m6 ; `search_path ''` + noms qualifiés ; bancs MS6/MS7 |
| 16:54 | Passation demandée, en priorité, sur coord/uebergabe |
| 17:13 | Passation à enrichir au maximum de détail (ce fichier) |

Le propriétaire a délégué ses décisions au coordinateur le 06.11. Ne jamais attendre le propriétaire.

---

## 4. Fichiers et fonctions clés (tête 03af31c40)

### 4.1 Serveur : `supabase/migrations/20261106140200_anrufen_glocke_melder_vom_server.sql` (450 lignes, NON POSÉE)

| Ligne | Fonction | Ce qui change |
|---|---|---|
| 1-50 | en-tête | but, 3 fonctions, ORDRE (avant le client), ROLLBACK (seulement avec le client), bancs |
| 52 | `public.glocke_senden(p_liste jsonb)`, copie de 20261031123600 (l.93-325) | `search_path = ''` |
| 91, 106-108 | | `v_anruf_ma text` : pour une session MA, `select nullif(btrim(m.source_key),'') from public.mitarbeiter m where m.id = public.eigene_mitarbeiter_id() and m.deleted_at is null` |
| 167 | | `v_daten := v_n - … - 'anrufen' - 'anrufen_ma'` pour TOUS |
| 168-169 | | si `v_anruf_ma` non nul et `v_typ in ('ma_notfall','ma_problem','ma_absage')` : `v_daten := v_daten \|\| {anrufen_ma: v_anruf_ma}` |
| 293 | `public.glocke_uebernehmen(boolean, boolean)`, copie de 20261010120000 | `search_path = ''` (service_role seulement, inchangé) |
| 367 | | `daten` repris de la copie KV sans `anrufen` ni `anrufen_ma` |
| 382-384 | | en conflit : `daten = case when excluded.daten is null then t.daten else excluded.daten \|\| jsonb_strip_nulls({anrufen_ma: t.daten->'anrufen_ma'}) end` (le Melder du serveur reste) |
| 414 | `public.glocke_meldungen(text[])`, copie de 20261026230400 | `search_path = ''` |
| 425-441 | | `v_buero := profil actif avec role <> 'mitarbeiter'` ; sinon `daten - 'anrufen' - 'anrufen_ma'` (NULL si vide) |

Points communs aux trois fonctions :
- signatures et droits inchangés (`create or replace` garde les ACL) ;
- aucun GRANT, aucun DDL de table, aucune donnée.

### 4.2 Schéma payload / daten

- Payload client → `glocke_senden` : objet `{id, an, typ, prioritaet, titel, text, ziel, deadline, …autres}`. Les autres clés vont dans `daten`.
  - `anrufen` et `anrufen_ma` envoyés sont TOUJOURS retirés.
  - Le client n'envoie jamais de numéro (`maMeldung.js`, partie A).
- `notifications.daten` d'une Meldung envoyée par une session MA liée à une fiche vivante : `{ …autres, "anrufen_ma": "<source_key de la fiche>" }`.
  - `source_key` = id de la fiche dans les Stammdaten (`stammdatenTabellen.js` : `maQuelle(id) = String(id)`).
  - Forme parfois `ma:<id>`, que le client accepte aussi.
- Dispo, admin ou tout profil de bureau qui envoie : jamais d'`anrufen_ma`.
- `state:notifv2` (copie KV) : jamais `anrufen` ni `anrufen_ma`. Le serveur ne recopie rien vers le KV ; `kv.sende` et `kv.sendeAlle` retirent les champs.

### 4.3 Client

| Fichier:ligne | Rôle |
|---|---|
| `src/modules/notifications/anrufMa.js:24` | `ANRUFEN_MA = Symbol("anrufen_ma")`. **Sans React** (repository.js l'importe) |
| `anrufMa.js:25` | `ANRUF_TYPEN = ["ma_notfall","ma_problem","ma_absage"]` |
| `anrufMa.js:30` | `ohneAnrufFelder(n)` : copie sans `anrufen`/`anrufen_ma` (même objet s'il n'y a rien à retirer) |
| `anrufMa.js:39` | `melderAusDaten(daten)` : chaîne trimée ou "" |
| `anrufMa.js:47` | `istSakraHinweis(n)` : `/:sakra-[^:]+:/` sur l'id (m3) |
| `anrufMa.js:51` | `anrufZiel(n, stammdaten)` → `{name, href, melder}` ou null. Exige : type dans ANRUF_TYPEN, `n[ANRUFEN_MA]` chaîne non vide, `stammdaten.mitarbeiter` tableau, une fiche dont l'id vaut la clé (ou `ma:`+id), un nom non vide, `anrufHref(fiche.tel)` non vide. Ne lit JAMAIS la notification pour le numéro ni pour le nom |
| `src/modules/notifications/anrufKontext.js:6` | `AnrufStammdaten = createContext(null)`. Module à part : des bancs moquent react et NotificationCenter |
| `src/modules/notifications/repository.js:36` | import |
| `repository.js:879` | `kv.sende` : `...ohneAnrufFelder(n)` |
| `repository.js:963` | `kv.sendeAlle` : `...ohneAnrufFelder(n)` |
| `repository.js:1187` | `zeileAlsMeldung` : `...ohneAnrufFelder(daten)` puis `[ANRUFEN_MA]: melder` |
| `src/modules/notifications/hooks.js:102` | `glockeAbfrage` |
| `hooks.js:114` | `structuralSharing: false` (M1). **Défaut cosmétique connu** : le commentaire « 03.11.2026 : compté à partir du 01.11.2026 … » de `select` a glissé en fin de cette ligne. À remettre sur la ligne `select:` au prochain commit, sans réécrire l'histoire |
| `src/modules/notifications/components/NotificationCenter.jsx:13` | imports |
| `NotificationCenter.jsx:157` | `KontaktOeffnen` (partie A) |
| `NotificationCenter.jsx:173` | `AnrufMelder({n})` : `<a class="linkbtn" href=tel:…>📞 [Melder ]<Name> anrufen</a>`, avec `stopPropagation` |
| `NotificationCenter.jsx:276` | monté dans `Eintrag`, avant `KontaktOeffnen` |
| `src/modules/notifications/components/NotificationBell.jsx:41` | prop `stammdaten = null` |
| `NotificationBell.jsx:288` | `<AnrufStammdaten.Provider value={who && who.art === "ma" ? null : stammdaten}>` |
| `src/modules/notifications/maMeldung.js:39` | `istMaMeldung` (déplacée depuis NotificationCenter.jsx, ESLint) |
| `maMeldung.js:113` | `sakraHinweisNotifs`, id `ma-meldung:<msg>:sakra-<grund>:dispo:<rolle>` |
| `src/lib/kontakt.js:44` | `ANRUF_MAX_ZIFFERN_DE = 13` (n1) |
| `kontakt.js:47` | `klammernPaarig` (m5) |
| `kontakt.js:57` | `anrufHref` (n2 : regex de tête `^\(\s*([\d\s/.-]*)\)`) |
| `src/components/ContactActions.jsx:33` | commentaire (n3) |
| `src/legacy/App.jsx:5580` | **jeton** : `<NotificationBell who={glockeWer} toast={props.toast} stammdaten={data&&data.stammdaten}` (cloche Dispo). La cloche MA (≈19833) ne reçoit rien |
| `src/__tests__/qcm-los-n2/notfall-sakra-tour4.test.js`, `tour5` | variables inutilisées retirées (ESLint) |

---

## 5. Bancs

| Banc | Prouve | État (03af31c40) |
|---|---|---|
| `src/__tests__/anrufen/anrufen-glocke-server-pglite.test.js` (12 it) | PGlite + TOUTES les migrations, par `select public.glocke_senden($1::jsonb)` en `authenticated`. ① MA forge `anrufen_ma` → le sien (`MA-A01`). ① bis les 3 types. ② `anrufen:[{tel}]` retiré, le reste garde. ③ Dispo : daten NULL même forgé. ④ autre type : rien. ⑤ MA2 avec `set role authenticated` ne voit pas la ligne de MA1 ; 1 seule policy SELECT. MS6. MS7 (`mitarbeiter_id='MA-FALSCH'`). S12, S12 bis. m6. Forme des 3 fonctions (SECDEF, `search_path=""`, signatures, anon non, uebernehmen non authenticated) | 12/12 |
| `src/__tests__/anrufen/anrufen-glocke-client.test.jsx` (16 it) | ① Symbol, rien à plat ; ② numéro de la fiche, Problem/Absage, `ma:<id>`, payload ignoré, m3 « Melder » ; ③ pas de Stammdaten, fiche, nom ou numéro → rien ; autre type → rien ; ④ KV forgée et aller-retour JSON → rien ; ⑤ `state:notifv2` sans champ ni numéro (sende + sendeAlle, storage moqué) ; ⑥ NotificationCenter entier ; Bell MA → null ; App.jsx : une seule cloche avec Stammdaten (Dispo), cloche MA sans, 22520 lignes | 16/16 |
| `src/__tests__/anrufen/anrufen-glocke-abfrage.test.jsx` (3 it) | M1 : vraie `glockeAbfrage`, `QueryObserver` abonné + rendu `useQuery` dans `QueryClientProvider` ; repository moqué (`list` = lignes via le vrai `zeileAlsMeldung`). ① Notfall en tête, cloche chargée → bouton ; ② puis `gelesen_am` → bouton ; ③ `structuralSharing === false` | 3/3 |
| `src/__tests__/anrufen/anrufen-knoepfe.test.jsx` (partie A + n1/n2/n3/m5) | ContactActions, KontaktOeffnen, aucun numéro dans glocke/notifv2, it.each `anrufHref` (cas n1/n2/m5 ajoutés), commentaire n3 | vert |
| Total `src/__tests__/anrufen` | | **110/110** |
| Voisins (§8) | qcm-los-n2, notifications, push-kette-*, qcm-n1, tests qui citent glocke_*/anrufHref/ContactActions/kontakt | **123 fichiers, 1280 tests verts** |
| ESLint | fichiers JS touchés depuis 78c7a3e0d (41) | 0 |
| Portes | `liens.mjs --plan --controle`, `refus-motif-leer.mjs` | 0 / 0 |
| Build | `npm run build` | 0 |
| merge-tree vs `origin/coord/dispoteam-modern` | | 0 |

Rouges historiques :
- tour 1 : client 12/14 rouges sur a569f7168 ; serveur rouge sans migration ;
- n1–n3 : 9/70 rouges sur l'ancien kontakt.js ;
- tour 2 : 15 rouges sur 8aa6d3aea (§2.3).

---

## 6. Mutants

Tous tués sauf ceux marqués « équivalent ».
- **Serveur, tour 1 :**
  - payload `anrufen_ma` gardé ; payload prioritaire ; aucun retrait ; tous types ; Melder jamais posé ;
  - `search_path` libre.
- **Serveur, tour 2 (11) :**
  - MS-a payload `anrufen_ma` gardé ; MS-b payload prioritaire ; MS-c numéros `anrufen` gardés ; MS-d tous types ;
  - **MS6** fiche supprimée acceptée ; **MS7** clé via `profiles.mitarbeiter_id` ;
  - S12-a uebernehmen recopie ; S12-b Melder écrasé par la copie KV ;
  - m6-a MA lit le Melder ; m6-b Dispo privée du Melder ;
  - search_path de uebernehmen remis.
- **Client, tour 1 (10) :**
  - c1 numéro lu dans le payload ; c2 `anrufen_ma` à plat accepté ; c3 daten à plat gardé ;
  - c4 / c5 KV sende / sendeAlle gardent les champs ; c6 bouton sans Stammdaten ; c7 bouton sans nom ;
  - c8 tous types ; c9 MA reçoit les Stammdaten ; c10 bouton non monté.
- **n1–n3 (6) :**
  - n1a limite DE retirée ; n1b limite DE = 15 ; n1c limite 13 pour tous les pays ;
  - n2a regex de tête retirée ; n2b toute parenthèse retirée ; n3 ancien commentaire.
- **Tour 2, client (8) :**
  - M1 `structuralSharing: true` ;
  - m3-a pas de « Melder » ; m3-b « Melder » partout ; m3-c libellé ignoré ;
  - m5-a paires ignorées ; m5-b fermante seule ; m5-c ouvrante seule ; m5-d paire vide.
- **ÉQUIVALENTS (survivent, c'est voulu) :**
  - m5-e : remettre `0` dans la regex n2 (« (171) … » est déjà refusé par la règle de tête) ;
  - MC12 du relecteur : repli par nom (une clé serveur n'est jamais un nom).

Recette de mutant (pas de stash) :
```
cp FICHIER /tmp/orig
python3 -c "…remplace une occurrence…"
npx vitest run BANC > m.log 2>&1; echo EXIT=$?
cp /tmp/orig FICHIER
```

---

## 7. Limites (acceptées ou connues)

- « 0171 1234567-1 » (13 chiffres) donne un bouton. Acceptée le 06.11 à 16:07Z.
- Pas de bouton tant que la Dispo n'a pas chargé ses Stammdaten. Repli sûr.
- Pas de bouton après un passage JSON de l'avis (structuredClone, cache persistant). Repli sûr, voulu.
- La cloche MA n'a jamais de bouton.
- Seuls les 3 types portent un Melder. Les autres glocken MA ne changent pas leur `daten` (sinon une glocke déjà posée resonnerait une fois).
- Un MA sans fiche liée, ou à fiche supprimée : pas de Melder, donc pas de bouton.
- S8, préexistant et hors du lot : `notification_update_schutz` laisse un destinataire modifier `daten` de ses propres lignes si le jeton n'a pas `user_role`. Sans effet sur la cloche Dispo.
- `scripts/v10/balayage/migrations-wache.mjs` sort en 2 dans le cloud (powershell, accès réel). Ce n'est pas un verdict.

---

## 8. Jeton, migration, pose

- **Jeton App.jsx** : la ligne 5580 seulement, déjà consommée (commit `8aa6d3aea`).
  - Tout autre changement dans App.jsx exige un NOUVEAU jeton : message « BLOQUÉ partiel » au coordinateur.
  - Remplacements purs, 22520 lignes.
- **Migration 20261106140200** : NON POSÉE. Seul le coordinateur la pose, staging d'abord. Ne jamais toucher une base réelle, ni ouvrir l'app staging ou prod.
  - **Ordre** : la migration AVANT le client. Sinon l'ancienne `glocke_senden` recopie un `anrufen_ma` forgé, et le client le croit.
  - Les lignes forgées avant la pose ne sont pas nettoyées par la migration (md5 identique, voulu).
  - **Rollback** : SEULEMENT avec le client. D'abord retirer le client, ensuite réinstaller les fonctions de 20261031123600 (glocke_senden), 20261010120000 (glocke_uebernehmen) et 20261026230400 (glocke_meldungen).

---

## 9. Pièges

1. **Symbol et React Query.** `replaceEqualDeep` reconstruit les objets changés avec `Object.keys` : les Symbols tombent. D'où `structuralSharing: false` sur la seule `glockeAbfrage`.
   - Ne pas le retirer.
   - Ne pas déplacer la clé hors du Symbol : un champ à plat serait forgeable via la copie KV.
   - Tout nouveau chemin qui recopie les avis (map, select, cache) doit utiliser le spread (garde les Symbols), jamais JSON ni structuredClone.
   - `select: alsGelesenVorStichtag` utilise le spread : OK.
2. **Copie KV `state:notifv2`.** Elle est lue ET réécrivable par toute session MA. Ne jamais y mettre de numéro ni d'`anrufen_ma`.
   - Ne jamais faire confiance à un champ à plat.
   - `glocke_uebernehmen` (outil service_role `scripts/v10/balayage/glocke-lesequelle.mjs`) filtre désormais les champs d'appel.
3. **anrufMa.js sans React.** repository.js l'importe, et des bancs moquent `react` sans `createContext`. Le contexte est dans `anrufKontext.js`. Il n'est pas dans NotificationCenter.jsx, que des bancs moquent aussi.
4. **Exports .jsx.** `react-refresh/only-export-components` : une .jsx n'exporte que des composants. Fonctions et constantes vont dans un .js.
5. **search_path ''.** Toute redéfinition qualifie `public.`, `auth.`, `pg_catalog.`. La table temporaire `glocke_soll` reste non qualifiée (pg_temp implicite).
6. **Identifiant du Melder.** Le `source_key` de la fiche, PAS l'uuid ni `profiles.mitarbeiter_id`. Les Stammdaten utilisent l'id du bloc, égal au `source_key`.
7. **Fichiers d'autres lots.** `TABLEAU/anrufen.md` appartient au lot « anrufen » : n'y écris pas. `claude/kind-franklin-29ztsw` non plus.
8. **Défauts cosmétiques connus**, à corriger au prochain commit, sans réécrire :
   - `hooks.js:114`, commentaire de `select` glissé (§4.3) ;
   - `TABLEAU/anrufen-glocke.md`, 1re ligne « (ce commit) » au lieu de `a5a87ded5`.
9. **Invariants à chaque RENDU** :
   - App.jsx 22520, `src/lib/roles.js` 1901, `src/styles.js` 21440 ;
   - aucun artefact fabriqué (LIENS-*.json, gate-sweep.json, *.kontrolle.json, drehbuch, BEWEIS, JOURS-BANC, JOUBAR, ORAKEL-*.json, WELT-DUMP.json) ;
   - pas d'identifiant de modèle dans les commits (hors pied imposé).

---

## 10. Commandes exactes

```bash
cd /home/user/josan-app
git fetch origin coord/anrufen-glocke coord/preuves-anrufen coord/dispoteam-modern
git checkout coord/anrufen-glocke && git status --short   # doit être vide
git rev-parse --short HEAD                                   # 03af31c40 (ou plus haut si tu as continué)

# bancs du lot (pglite compris, ~15 s)
npx vitest run src/__tests__/anrufen > /tmp/a.log 2>&1; echo EXIT=$?; grep "Tests " /tmp/a.log
npx vitest run src/__tests__/anrufen/anrufen-glocke-server-pglite.test.js > /tmp/pg.log 2>&1; echo EXIT=$?

# voisins
npx vitest run src/__tests__/qcm-los-n2 src/modules/notifications/__tests__ \
  src/__tests__/push-kette-notify-tor.test.js src/__tests__/push-kette-uhr-pglite.test.js \
  src/__tests__/qcm/qcm-los-n1-server-pglite.test.js \
  $(grep -rlE "glocke_senden|glocke_uebernehmen|glocke_meldungen|glockeAbfrage|zeileAlsMeldung|anrufHref|ContactActions|kontakt\.js|sakraHinweis|istMaMeldung|structuralSharing" src --include=*.test.*) \
  > /tmp/v.log 2>&1; echo EXIT=$?; grep -E "Test Files|Tests " /tmp/v.log

# ESLint 0
npx eslint $( (git diff --name-only --diff-filter=d 78c7a3e0d; git ls-files -o --exclude-standard) | grep -E '\.(js|jsx|mjs)$' | sort -u ); echo ESL=$?

# portes, build, invariants, fusion
node scripts/v10/lauf4/liens.mjs --plan --controle > /tmp/g1.log 2>&1; echo G1=$?
node scripts/v10/lauf4/refus-motif-leer.mjs > /tmp/g2.log 2>&1; echo G2=$?
npm run build > /tmp/b.log 2>&1; echo BUILD=$?
wc -l src/legacy/App.jsx src/lib/roles.js src/styles.js
git merge-tree --write-tree HEAD origin/coord/dispoteam-modern > /dev/null; echo MT=$?

# patch-ids pour le RENDU
git diff a569f7168 HEAD | git patch-id --stable | cut -c1-12
git diff 8aa6d3aea HEAD | git patch-id --stable | cut -c1-12
```

---

## 11. Geste en cours et file

- Geste en cours : aucun. Le tour 2 est rendu (RENDU envoyé au coordinateur à ~16:53Z) et la passation est écrite. **J'attends le verdict B2** de la relecture de `03af31c40`.
- File : vide. Rien d'autre n'est demandé.
- Si le verdict est REJETÉ :
  - corriger en commits AU-DESSUS de la tête relue ;
  - pour chaque constat : banc rouge sur la tête relue → correctif → vert, et au moins un mutant tué ;
  - corriger au passage les 2 défauts cosmétiques (§9.8) ;
  - puis RENDU (12 lignes au plus) : sha, patch-id depuis a569f7168 et depuis la tête relue, rouges, mutants, codes.
- Si le verdict est ACCEPTÉ :
  - un commit pour les 2 défauts cosmétiques SEULEMENT si le coordinateur le veut (sinon rien) ;
  - RENDU final, puis s'arrêter. N'invente pas de travail.

État du dépôt : **arbre propre, tout est poussé** (`origin/coord/anrufen-glocke` = `03af31c40`).

---

## 12. PROMPT DE REPRISE (à coller tel quel)

```
Tu es le lot « anrufen-glocke » du LAUF 4 de josan-app. Charge d'abord le skill lauf4-lot et suis-le.
Réponds en français, court. Ton coordinateur est la session coordinatrice du LAUF 4 (id dans KANAL.md /
UEBERGABE-KOORDINATOR.md sur origin/coord/uebergabe) ; tu lui envoies RENDU / BLOQUÉ par send_message
(outil MCP claude-code-remote), 12 lignes au plus. Le propriétaire a délégué ses décisions au
coordinateur : n'attends jamais le propriétaire.

Lis d'abord, en entier : `git show origin/coord/uebergabe:lots/anrufen-glocke.md` (cette passation).
Puis : git fetch origin coord/anrufen-glocke coord/preuves-anrufen coord/dispoteam-modern ;
git checkout coord/anrufen-glocke (tête attendue 03af31c40, arbre propre).
Lis `git show origin/coord/preuves-anrufen:PREUVE-B.md` et, s'il existe, le verdict B2 le plus récent
sur cette branche. Lis la file : ReadNotifications.

Règles : tu ne pousses que sur coord/anrufen-glocke, en commits AU-DESSUS (jamais de force-push, de
stash, de PR) ; ne touche ni main, ni v2-socle, ni claude/kind-franklin-29ztsw, ni TABLEAU/anrufen.md.
App.jsx : seul le jeton 5580 (déjà utilisé) ; tout autre changement = BLOQUÉ partiel pour un jeton.
Migration 20261106140200 : NON posée, aucune base réelle, ne jamais ouvrir staging/prod ; elle se pose
AVANT le client, et son rollback se fait SEULEMENT avec le client. Invariants : App.jsx 22520 lignes,
roles.js 1901, styles.js 21440, aucun artefact fabriqué. Pas de secret, d'e-mail, de nom réel ni
d'identifiant de modèle dans les commits.
Pied de commit :
Co-Authored-By: <la ligne d'attribution que ta session te donne>
Claude-Session: https://claude.ai/code/session_01UVC4SriU6tuHvoUfahvcHa

Prochain geste : si le verdict B2 de 03af31c40 est arrivé et REJETÉ → corrige chaque constat (banc rouge
sur la tête relue, puis vert, mutant tué), corrige aussi les 2 défauts cosmétiques (§9.8), joue §10,
puis RENDU avec sha, patch-id depuis a569f7168 et depuis la tête relue, rouges, mutants, codes.
S'il est ACCEPTÉ → RENDU final et arrête-toi. S'il n'est pas arrivé → ne fais rien ; un message te
réveillera.
```

---

## 13. MISE À JOUR 06.11 ~17:30 UTC — À LIRE AVANT TOUT LE RESTE

- **Tour 2 `03af31c40` : ACCEPTÉ** (PREUVE-B2.md, `483ef2a40`, sur origin/coord/preuves-anrufen), sans bloquant ni majeur. Il part au **train 22**, avec la migration 140200 posée AVANT le client.
- **Tour 3**, non bloquant pour le train (décision 17:20Z). Il est FAIT et poussé :
  - tête `935734250`, au-dessus de 03af31c40 ;
  - patch-id `830cecf23a5d…` depuis 03af31c40, `1c2f40ecaccf…` depuis a569f7168 ;
  - RENDU envoyé ; **pas encore relu**. Si le tour 3 n'est pas accepté au train 22, c'est 03af31c40 qui part.
- Contenu de la file du tour 3 :
  - **n1** `glockeTeilen` (hooks.js) : replaceEqualDeep + recopie du Symbol, à la place de `structuralSharing:false`. 50 relectures identiques donnent 0 notification et gardent la même référence.
  - **n2** `glockeTeilen` est aussi posée en défaut (`setQueryDefaults(["notifications"])`) : un autre lecteur aux options par défaut garde le Symbol.
  - **n3** bancs K3 (glockeVorab, clone JSON), S1/S2/S5 (glocke_meldungen : inactif, sans rôle, sans profil), S8 (fusion inversée de glocke_uebernehmen), K9 (parenthèses imbriquées). Tous les mutants sont tués.
  - **n4** la paire de parenthèses de tête n'est jamais vide (« ()0171 … » ne donne pas de bouton).
  - **n5** le commentaire du stichtag est remis sur `select`, et les lignes du TABLEAU sont corrigées. Les deux défauts cosmétiques du §9.8 sont donc RÉGLÉS.
  - **n6** un compte test en rôle disposition reçoit `anrufen_ma` : **limite ACCEPTÉE** (une clé, pas un numéro ; les comptes test seront bannis). Ne pas dépendre de `ist_testkonto` (migration d'un autre lot).
- Banc abfrage : scénarios ①②, a–g (PREUVE-B2) et ⑧ ; 11 tests. Banc serveur : 13 tests.
- Prochain geste : attendre le verdict du tour 3. Ensuite, RENDU final et arrêt. Ordre du coordinateur à 17:23Z : ne plus rien faire de nouveau.
- Tout poussé : `origin/coord/anrufen-glocke` = `935734250`, arbre propre.
- 17:28Z, coordinateur : le RENDU du tour 3 est reçu, et `935734250` / `830cecf23a5d` sont vérifiés.
  - La relecture adverse du tour 3 n'est PAS lancée, faute d'usage. **C'est au repreneur de la faire.**
  - Le train 22 garde `03af31c40` tant que cette relecture n'est pas rendue.
