# PREUVE-REPRISE2 — relecture adverse de coord/dispoteam-modern, reprise 2 (cf745b585 → d4ed6f18b) et du kit 7e0a10ac6

Relue le 06.11.2026. Tout s'est fait en local, dans des worktrees jetables du scratchpad, avec `node_modules` en lien :
- `wt` : tête, pour les bancs et les mutants ;
- `nu` : tête intacte, pour les portes, le build et ESLint ;
- `base` : cf745b585 ;
- `ch` : tête, pour la chaîne refaite ;
- `mg` : tête fusionnée avec a1f95e4a4, commit local jamais poussé.

Aucune connexion à la prod ni au staging. Aucune branche de lot n'a été modifiée. Ni stash, ni force-push, ni PR, ni commentaire. vitest a joué un fichier à la fois. Toutes les données sont inventées.

Modèle : la clause 548 a été levée pour cette session par Wilfrid lui-même. Je le lui ai demandé directement avant de commencer.

## VERDICT

- **Tête d4ed6f18b : REJETÉ.**
- **Kit 7e0a10ac6 : ACCEPTÉ** pour 140000 → 150100 (réserve m-e).

MJ-A et MJ-B sont **fermés**, et m3 à m7 aussi (m7 a une réserve de banc). Le rejet vient de 150400 (garde `state:dispomsgs`), du port h2-bis et des rouges non déclarés : 0 bloquant, 4 majeurs (MJ-C à MJ-F), 6 mineurs.

## 0. Identité

| annoncé | mesuré |
|---|---|
| plage cf745b585..d4ed6f18b, patch-id `c4601b9c2ca5` | **exact** (`git diff \| patch-id --stable`). 16 commits, 30 fichiers, +1764/−62. La plage contient aussi MJ-A f37071660, MJ-B 1ac452522, m1 a5f5f591c, m2 c54da0ae7 et m4 77b34a089. |
| cherry-pick -x de dispomsgs-garde | **complet** : 4/4, patch-id identique un à un (`dcf41fc3c60c`, `79d9a12b8dac`, `26aa3a5fafe4`, `45ce7f3b1480` ← 63121f203, 927d60403, 2731b4375, f2ec0d567). Cumul `a6f95938ba04` des deux côtés. La source `origin/coord/dispomsgs-garde` = f2ec0d567 est **intacte**. |
| invariants | App.jsx 22520, roles.js 1901, styles.js 21440 |
| position face à la prod | a1f95e4a4 : la tête a 52 commits d'avance et 71 de retard. Elle n'a **pas** 140200 ni 150000. |
| 150350 « train 22 » | **absente de a1f95e4a4**. Elle est sur `coord/rappels-push` (c7f509d98) et ne touche aucun objet du lot (`push_abo_*`). |

## 1. Portes, build, régression

| quoi | résultat |
|---|---|
| `liens.mjs --plan --controle` | **0** (7487 gestes, 4681 liens) |
| `refus-motif-leer.mjs` | **0** (0 violation) |
| `npm run build` | **0** |
| ESLint, 25 .js/.jsx/.mjs ajoutés ou modifiés | **0** (base : 0) |
| régression tête : 183 fichiers (dispoteam, notifications, audit-schirm, tous les bancs qui citent lese_urteil, lesbar, lesematrix ou dispomsgs) | **180 verts, 3 rouges** : `josan-v2-001` ⑥ (MJ-D), `umzug/d9-pglite` ×2 (MJ-C), `wortlaut-444` (digue 3908 > 3902, **rouge aussi sur la base**, donc hérité). `sondes-reprise2/regression-tete.txt` |
| arbre fusionné avec la prod a1f95e4a4 : 62 fichiers (bancs de la cloche et de 140200, pglite du lot, sondes) | **60 verts**. Les 2 mêmes rouges : josan-v2-001 et d9. `regression-fusion-prod.txt` |
| bancs de la tête rejoués sur la base | **rouges** : 11 sur 12 (garde-pglite 19/22 en échec, garde client 8/8, gate-sweep-gruen 6/6, broadcast 3/5, gruppe-pglite 2/13, praesenz-kanal 2/6, gruppe 2/12, p4 2/13, repository 1/7, p2c 1/4, zuruecknehmen-ui 1/1). c15-e16 est vert des deux côtés, ce qui est attendu (simple exclusion). |

## 2. Sondes (`sondes-reprise2/`)

- **R1** : `app_state_lese_urteil` et `app_state_lesbar`, avant et après 150400, sur 50 clés × 23 comptes (= 1150 cases × 2), en S1 AUS et EIN, puis rejeu ×3.
  - Le seul écart porte sur `state:dispomsgs`.
  - En S1 EIN (prod), la lecture effective ne se ferme **que** pour les comptes test (`test_dispo`, `test_master`).
  - Les 15 drole réels plus un compte dont le nom est un e-mail : true.
  - MA, sans profil et désactivé : false (déjà false en EIN).
  - En S1 AUS, la ligne de matrice ferme en plus un Dispo sans drole, ce qui est voulu.
  - Rejeu : prosrc identique, enveloppe présente 1 fois.
  - **Le branchement fermant n'ouvre rien et ne casse rien pour les vrais comptes.**
- **R2** : la fonction enveloppée garde ses attributs : sql, DEFINER, stable, `search_path=public, pg_temp`, ACL et propriétaire.
- **R3 (MJ-A)** : 23 cas (e-mail comme nom, nom vide, adresses de fonction, rôles, initiales, `+tag`, accents, `o'neil`, `ln-management`…).
  - `dispo_anzeige_vorname` = `personName` du client sur **23/23**, et 0 « @ ».
  - Le push réel d'un compte dont le `name` est `eva.x@…` donne « Dispo · Eva » ×16.
- **R4** : voir m-c.
- **Ordre réel de pose** : base = toutes les migrations, **140200 et 150000 déjà posées** ; puis 140000 → 140100 → 150050 → 150100 → 150400, chacune ×2.
  - Toutes à **0**.
  - 140200 et 150000 rejouées par-dessus : 0.
  - Enveloppe présente 1 fois.

## 3. Mutants (les miens, 22, dont 16 SQL ; `mut2.py`, `mut2.log`) : **20 tués, 2 survivants**

| tués | survivants |
|---|---|
| Q1–Q3 (MJ-A : nom avec @, name brut, adresse de fonction) | **Q14** : `dispo_nachricht_senden` garde les `reaktionen` du client. Aucun banc ne le voit (le code est juste). |
| Q4–Q7 (MJ-B / m3 : broadcast admet le compte test, tout rôle, un autre topic ; présence admet le compte test) | **C6** : le panneau ne passe pas `lokal` (m7). Le banc m7 appelle `meinStatusSpeichern` directement, jamais le panneau. |
| Q8 (m5 : liste blanche ouverte aux réactions) | |
| Q9, Q10, Q16 (m3 : branche neutre, clé quelconque, `_ich` admet le compte test) | |
| Q11–Q13, Q15 (garde : authenticated passe, vermerken sans destinataire, retrait par autrui, absagen d'une Erinnerung déjà visible) | |
| C1–C5 (visa d'autrui, suppression, inhalt brut, id neuve à chaque essai, repli 42703) | |

## 4. Constats

### Bloquant
Aucun.

### Majeur

**MJ-C — 150400 refuse TOUT écrivain de `state:dispomsgs` qui n'est pas l'une des 4 gestes : la restauration master, le reset admin, la cascade Baustelle et la porte D9.**
- Où :
  - `supabase/migrations/20261106150400_dispoteam_dispomsgs_garde.sql:75-78` : tout JWT `authenticated` → 42501, master compris (banc garde ①) ;
  - `src/lib/backup.js:1842` et `:1887` : restauration ;
  - `src/lib/backup.js:1100` : reset ;
  - `src/lib/baustelleCascade.js:1916` ;
  - `src/lib/umzug/d9.js:27` : dispomsgs est une domaine D9_KERN.
- Scénarios :
  - (1) Le master restaure une sauvegarde depuis le navigateur. `ersetzenMitLoeschGeste("state:dispomsgs")` est refusé, puis « Wiederherstellung bei „state:dispomsgs“ abgebrochen ». Dispomsgs est la clé 15/64 de STATE_KEYS : la maison reste à moitié restaurée, avec une cloche « kritisch ».
  - (2) « Dashboards zurücksetzen » : dispomsgs n'est pas dans `behaltenKeys`, son écriture est refusée, et le geste finit en erreur.
  - (3) On supprime une Baustelle alors qu'un message Dispo la référence (`remapRefRecord`/`filterListe`) : l'écriture de la cascade est refusée.
  - (4) Avec `read_from["schreib_zeile.dispomsgs"]="ein"` (20261103176000 : « ~100 Domänen EIN » en prod), la porte `kv_zeilen_setzen` est refusée. Mesuré : `umzug/d9-pglite` rouge (2 tests, `Keine Berechtigung — state:dispomsgs nur über die Gesten`), alors qu'il est **vert sur la base**.
- La fiche du lot (`TABLEAU/DISPOMSGS-GARDE.md:25`) promet au contraire : « service_role et la restauration master gardent leur voie ». Rien ne l'implémente.
- Ce qu'il faut : une voie explicite et bornée pour ces écrivains (par exemple un GUC posé par une RPC master de restauration ou de reset, ou une exclusion du domaine dans les cascades), des bancs pour (1) à (4), et d9-pglite vert.

**MJ-D — Rouge non déclaré : `josan-v2-001` ⑥ (le semis SQL dérive du code).**
- Le port h2-bis (2c84f63c1) pose `torWache("nachrichten")` (`nachrichtenRepository.js:256`).
- `_matrix-aus-dem-code.js` exige donc la paire `state:dispomsgs|nachrichten` dans `app_state_schreibmatrix`. Aucune migration ne la sème : la tête a 121 paires attendues pour 120 semées.
- Ce banc est vert sur la base, et rouge aussi sur `origin/coord/h2-bis`, ce qui confirme l'héritage.
- Il ne figure dans aucune liste de rouges.
- Ce qu'il faut : semer la paire dans 150400 (sans effet, le trigger ferme déjà), ou déclarer l'exemption dans le comparateur.

**MJ-E — Les rouges « jusqu'à la pose » en cachent deux vrais.**
- J'ai refait la chaîne entière dans un arbre jetable : gate-sweep `ERZEUGEN=1`, kontrollen ×3, liens ×4, profil-tage, joubar, leseplan, leser-anker ×3, poser, sur 4 tours.
- Ce qui passe au vert, et n'était donc que des artefacts : liens ④⑦⑧⑩ (11/11), kontrollen ① ⑦, kontrollen-motif 5/5.
- Ce qui reste **rouge** :
  - kontrollen **②bis** et **③** : « `dispoNachrichtenRepository.aufgabeVermerken#DOUBLE CLICK` (fiche sans bloc doppel), `#IDEMPOTENCE` (fiche sans bloc idempotenz) ». Cause : le port h2-bis a ajouté la garde de double clic, et la fiche de `kontrollen.mjs:2205` n'a pas suivi ;
  - liens ⑨ / kontrollen ③ en cours de chaîne : `dispoNachrichtenRepository.senden#RÜCKWEG` non couvert.
- La passation (« kontrollen ① ⑦ verts après régénération ») ne regardait que ① et ⑦.
- Sur la base, le générateur ne tourne même pas (`fehlendeFakten : 7`), donc ces rouges appartiennent bien à la tête.

**MJ-F — `merge-tree` contre `origin/coord/h2-bis` : des conflits de CODE.**
- Fichiers en conflit :
  - `nachrichtenRepository.js`, `DispoTeamPanel.jsx`, `verlauf/aktionen.js`, `dispoteam-repository.test.js` ;
  - `kontrollen.mjs` : la règle du train (`--ours`) y **jetterait les 8 FAKTEN** ;
  - plus 14 artefacts.
- Contre a1f95e4a4 et 78c7a3e0d : **propre**.
- Le conflit est logique (le lot a porté h2-bis sur la structure modern), mais il n'est ni déclaré ni résolu. Le train doit savoir lequel des deux prend ces fichiers, et ne pas résoudre `kontrollen.mjs` par `--ours`.

### Mineur

- **m-a (Q14)** : aucun banc ne prouve que l'envoi 1:1 écarte les `reaktionen`, `readBy` et `antwort` venus du client (150400:204).
- **m-b (C6)** : m7 n'est banqué qu'au niveau de la fonction. Le branchement du panneau (`DispoTeamPanel.jsx:603`, `lokal`) n'est tenu par rien.
- **m-c (R4)** : `zuruecknehmen` ne vide que text, titel, dateiId, dateiName et bezug (150400:368-369, comme h2-bis).
  - Sur un message modern, `audio.dateiId`, `zitat`, `verweis`, `reaktionen` et `art:"audio"` restent dans `state:dispomsgs`, lisibles par tous les Dispo. Une note vocale retirée reste donc récupérable.
  - L'écran les cache.
- **m-d** : `fromName` de la 1:1 est désormais posé par le serveur à partir du `profiles.name` brut (150400:97), et peut donc valoir un e-mail. Tous les affichages passent par `absenderName` ou `zitatName` (nettoyés). Je n'ai trouvé aucune fuite à l'écran, mais l'e-mail est stocké dans le message et dans `zitat.name`.
- **m-e — Note de pose / kit :**
  - 150400 « avant le client » ET « va avec le client » : entre les deux, l'ancien client en prod est refusé, et la 1:1 est coupée. Il faut l'écrire comme une pose **simultanée**.
  - Ni le kit ni la note ne disent un mot de MJ-C (D9, restauration, reset).
  - Les horodatages 140000–150100 sont **antérieurs** à 140200/150000 déjà posées : il faut `db push --include-all`. L'ordre a été prouvé sans danger (§2).
- **m-f** : `rpcAusDiff` envoie plusieurs RPC sans atomicité. Un échec au milieu laisse un état partiel (les vermerks passés restent). Info.

## 5. Constats précédents

| | état |
|---|---|
| MJ-A | **fermé** (R3 23/23, Q1–Q3 tués, titres sans @) |
| MJ-B | **fermé** côté policies : 2 policies broadcast bornées au topic, Dispo actif, sans test ; Q4–Q6 tués ; hooks.js inchangé. Le Realtime réel n'est pas mesurable ici, même limite que la fois précédente. |
| m1 | fermé (C5 tué) |
| m3 | **fermé** : présence (Q7), lecture (R1, Q9/Q10/Q16), et forge d'Aufgabe ou de `fromId` impossible puisque le serveur impose `fromId` |
| m4 | fermé (C4 tué) |
| m5 | fermé (Q8, C3 tués) |
| m6 | fermé : passation 771ebac57 et kit corrigés, conformes à `glockeZeilen.js:35` et au repli de `repository.js` |
| m7 | fermé dans le code (la RPC rend le jsonb du statut, une erreur passe par le toast). Banc incomplet (m-b). |

## 6. Kit 7e0a10ac6 et note a460eba30

- **Manifeste** : exact pour 4 fichiers. Ordre et dépendances (`ist_testkonto` ← 140000) justes. Compteurs pglite vérifiés : 7 fonctions `dispo_gruppe_*`, 9 SECURITY DEFINER avec la présence. « Aucune ne touche state:* » est vrai pour ces 4.
- **Garde prod** : le kit est un document, sans garde exécutable. Il impose « tout écart arrête la pose » et donne les chiffres prod (16 comptes test).
- **Repli 42703** : juste (m6 ; C5 tué).
- **Retour arrière** : il restaure les bons corps prod (`push_uhr_ticken` 20261022221000, `push_faellige_beanspruchen` 20261022223000). Pour 150400, « rejouer le bloc c15_e19 » est juste aujourd'hui, mais il est plus sûr de sauver `prosrc` avant la pose.
- **Note a460eba30** : ses 25 requêtes collent à la tête. À compléter (m-e, MJ-C).

## 7. Rouges déclarés

| déclaré | après la chaîne refaite |
|---|---|
| liens ④⑦⑧⑩ | artefacts → verts |
| kontrollen ①⑦ | artefacts → verts |
| — | **kontrollen ②bis ③** : vrais rouges (MJ-E) |
| m4-rejeu (« si la chaîne les déplace ») | vert avant la chaîne (17 + 4 sautés). Après : `2026-11-28 master ketteVermerken` passe de 550 à 529. Déclaré, à recaler à la pose, et à justifier : le jour même où les 8 portes entrent. |
| — | **josan-v2-001 ⑥, d9-pglite** : non déclarés (MJ-D, MJ-C) |

## 8. Pour lever le rejet

1. MJ-C : une voie bornée pour la restauration, le reset, la cascade et D9 ; bancs ; d9-pglite vert.
2. MJ-D : semer `state:dispomsgs|nachrichten`, ou exempter.
3. MJ-E : blocs `doppel` et `idempotenz` pour aufgabeVermerken ; couvrir `senden#RÜCKWEG` ; kontrollen 9/9 après la chaîne.
4. MJ-F : un ordre écrit h2-bis ↔ dispoteam-modern pour le train, et `kontrollen.mjs` jamais résolu par `--ours`.
5. Conseillé : m-a à m-e.
