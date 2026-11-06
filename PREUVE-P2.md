# PREUVE-P2 · relecture adverse rappels-push : mineurs m1 à m7 (A) et P2 (B) (LAUF 4)

- A : coord/rappels-push, tête jugée **c55aa58c4**, base 16163a605. patch-id --stable **d83647f7ef893ba4** = l'annonce.
- B : coord/rappels-p2, tête jugée **821fdfab7** = P2 (e54a12f26) + fusion de A. Cumul 16163a605..821fdfab7 : f9472e4eb544bc7d.
- Les branches ont avancé depuis l'annonce : fc98f57dc (A) et 003a1fde8 (B). Ces commits n'ajoutent que `lecture-m3-aktivitaet.json` (docs, 7 lignes, lecture seule). Ils n'ont pas été rejugés.
- Aucune connexion prod ni staging. Worktrees jetables dans le scratchpad, node_modules en lien symbolique, TZ=Europe/Berlin.

## VERDICTS
- **A c55aa58c4 : ACCEPTÉ.** 0 bloquant, 0 majeur, 4 mineurs.
- **B 821fdfab7 : REJETÉ.** 0 bloquant, 1 majeur (sur l'union à 3 du train), 4 mineurs. Le code de P2 pris seul est juste. Le défaut se trouve dans la recette d'union (PLAN §9, `PushEinladung.union.jsx.txt`) et dans le banc d'union réécrit, qui ne le garde plus. Correctif : 2 lignes et 1 épingle.

## 150351 : « mot pour mot » ?
J'ai fait un diff mécanique des corps (`awk` de `create … push_abdeckung()` / `push_abo_erinnern` jusqu'à `end $$;`, plus les revoke et grant), 150350 contre 150351. Il ne reste QUE ceci :
- dans chacune des 2 fonctions, `left join auth.users u` disparaît ;
- `nullif(to_jsonb(u)->>'last_sign_in_at','')::timestamptz >= …` devient `public.push_letzte_aktivitaet(p.id) >= …` ;
- les grants de `push_abo_ist_handy` ne sont pas répétés, ce qui est voulu puisque la fonction n'est pas recréée.

Aucun autre octet ne change, à part les commentaires et le COMMENT ON. **Oui, c'est mot pour mot.**

- **Droits** : `push_letzte_aktivitaet` est SECURITY DEFINER, avec `search_path = public, pg_temp`. Toutes les références à `auth.*` sont qualifiées (`to_regclass('auth.sessions')`, `auth.users`). Elle est révoquée pour public, anon et authenticated, et accordée à service_role seulement. Elle reste appelable dans push_abdeckung (DEFINER), parce que le contrôle porte sur le propriétaire. Le banc vérifie `has_function_privilege('authenticated', …) = false`.
- **Coût** : sur environ 95 profils, la fonction fait 1 lecture par clé primaire dans auth.users, plus 1 `execute` dynamique sur auth.sessions par user_id (GoTrue y pose un index). Cela fait 95 petits plans par appel admin et par cron du lundi. C'est négligeable.
- **Rejeu ×2** : `create or replace` seulement, sans DDL de table ni cron. Le banc rejoue les migrations : même état.
- **Compatibilité avec 150350 déjà posée** : mêmes signatures et mêmes types de retour, donc `create or replace` passe. Les grants de push_abdeckung sont réappliqués à l'identique et le cron n'est pas touché.
- **Note (pas un défaut)** : dans GoTrue, `auth.sessions.refreshed_at` est un `timestamp` SANS fuseau. Le passage par `::timestamptz` le lit dans le TimeZone de la session, qui est UTC sur Supabase, pour pg_cron comme pour PostgREST. Avec un client qui poserait un autre TimeZone, l'écart serait de 1 à 2 h sur une fenêtre de 30 jours. Sans effet pratique.

## rollback-150350.sql
Les cloches sont archivées : `update … set zurueckgezogen_am = now() where typ='push_fehlt' and zurueckgezogen_am is null`, sans aucun DELETE. Ensuite viennent l'unschedule, les 4 drop et `commit`. Il est rejouable. Le banc ⑦ vérifie : même nombre de lignes, plus rien d'ouvert, plus de job ni de fonction, et un second passage sans effet.

## Chiffres
| Contrôle | Base 16163a605 | A c55aa58c4 | B 821fdfab7 |
|---|---|---|---|
| rappels-push + hotfix-0311 (bancs de la tête) | 16 F / 65 V | 16 F / 73 V | 15 F / 96 V |
| bancs de la tête rejoués sur la base | pglite : ROUGE (150351 absente) ; aufs-handy : 1 rouge (m6 tt) ; einladung-rhythmus : ROUGE (module absent) ; repli : vert (il couvre l'existant, rien n'a été annoncé rouge) | | |
| push-abdeckung-pglite | | 16/16 | 16/16 |
| einladung-rhythmus + push-aufs-handy + hotfix-0311/push-einladung | | | verts |
| Rouges ATTENDUS (§10 m7) | | 9 (integration) + 7 (fusion) = **16**, exactement ceux listés | 9 + 6 (fusion réécrite pour l'union, rouge seule) = **15** |
| leser-anker-poser ⑬ + flex-zeilen | rouges (2) | | les mêmes 2, aucun nouveau |
| lauf4/ + audit-schirm-rendu + ma-erreichbarkeit + hotfix-0311 (198 fichiers) | 2 F / 2113 V (⑦ registre, ⑬ ANKER) | | 2 F / 2113 V, les mêmes 2 (diff des noms : 0) |
| Porte liens.mjs --plan --controle | | 0 | 0 |
| Porte refus-motif-leer.mjs | | 0 | 0 |
| vite build | | 0 | 0 |
| ESLint sur les fichiers du diff | | | 0 (1 erreur préexistante ailleurs : NotificationCenter.jsx:156 ; la base en avait 3) |
| Invariants App.jsx / roles.js / styles.js | | 22520 / 1901 / 21440 | 22520 / 1901 / 21440 |
| merge-tree --write-tree vs a1f95e4a4 et 78c7a3e0d | | 0 conflit (×2) | 0 conflit (×2) |

## Mutants (les miens)
**SQL 150351**, sur push-abdeckung-pglite : 8 tués sur 12.
- Tués :
  - S1 `return v_anmeldung` ;
  - S2 `least` ;
  - S3 grant à authenticated ;
  - S4 et S5 : retour à last_sign_in_at dans erinnern et dans abdeckung ;
  - S7 sans `user_id = $1` ;
  - S12 nom de table faux.
- Survivants :
  - S6 `max` → `min` : un seul session par compte dans le banc ;
  - S8 et S9 (refreshed_at ou updated_at retiré) : les deux sources sont égales dans le banc ;
  - S10 `security invoker` : PGlite tourne en superutilisateur, donc ce n'est pas testable ici ;
  - S11 30 j → 60 j : le dormant du banc a 69 jours (préexistant, déjà vrai pour 150350).

**rollback**, 4 tués sur 5 :
- tués : R1 DELETE, R2 sans update, R3 sans drop de push_letzte_aktivitaet, R4 sans unschedule ;
- survivant : R5, sans `and zurueckgezogen_am is null`. Ce mutant réécrit la date de retrait des cloches déjà retirées. La trace est faussée, le banc ne le voit pas.

**einladungRhythmus.js**, 8 tués sur 9, sur einladung-rhythmus :
- tués : seuils 6/3, borne de durée, plafond même endroit, 14 j → 7 j, remise à zéro, D5 « gezeigt », lendemain de Berlin ;
- survivant : P6, la règle « ancienne marque = 1 Später » mise à 0.

**PushEinladung.jsx**, 6 tués sur 9, sur les 3 bancs verts ci-dessus :
- tués : plafond, priorité QR, remise à zéro, tagBelegen, 14 j du bloqué, `!mobil` ;
- survivants :
  - E3 `bereit = true` : l'« attente du serveur sans clignotement » n'est épinglée par AUCUN banc ;
  - E7 sans `verweigertMerken` : le « Ok » ne persiste rien, c'est l'effet qui fait les 14 jours, et il n'est pas épinglé côté composant ;
  - E9 l'astuce iPhone qui ignore `frei`.

## Constats
### MAJEUR M1 (B, union à 3) : la fenêtre Team casse le rythme gradué de l'accueil
- `PushEinladung.union.jsx.txt:105-107` : `const sichtbar = ios || !!art;` puis `useEffect(() => { if (sichtbar) einladungMerken(); }, [sichtbar]);`. Ces lignes s'exécutent aussi quand `ruheTage > 0`, c'est-à-dire pour la fenêtre Team. `einladungMerken` écrit la clé GLOBALE `SPAETER_KEY` avec `ART_KEY = "gezeigt"`, ce qui efface l'état « Später ».
- **Scénario, prouvé par un banc jetable** : 6 « Später » le 06.11 donnent une pause de 30 j (`einladungRuht(10.11) = true`). La fenêtre Team s'affiche le 07.11, ce qui déclenche `einladungMerken`. Le 08.11, `einladungRuht = false` : l'invite de la Lage revient au lendemain au lieu de J+30. Le « au plus 7 invites en 30 j » tombe pour toute Dispo qui voit la fenêtre Team.
- La règle d'union de A (c55aa58c4, push-einladung-fusion:66) épinglait `const sichtbar = !ruheTage && !weg && …` (« le jour se note à l'affichage SEULEMENT en mode jour »). Le banc réécrit sur B a perdu cette épingle, et son test « Team ne tait pas l'accueil » ne teste que le Später, pas l'affichage.
- **Correctif** (il garde l'épingle D5 de ma-erreichbarkeit, qui exige le littéral `useEffect(() => { if (sichtbar) einladungMerken(); }, [sichtbar]);`) :
  - `const sichtbar = !(ruheTage > 0) && (ios || !!art);`
  - `useEffect(() => { if (ios || art) tagBelegen(wer); }, [ios, art, wer]);`
  - remettre dans push-einladung-fusion un test qui fait AFFICHER Team et vérifie que la clé de l'accueil reste intacte.

### Piège `sichtbar` / useEffect en double (union × ma-erreichbarkeit)
- Il est confirmé et bien signalé dans PLAN §9. Git fusionne EN SILENCE `const sichtbar = !weg && (status === "inaktiv" || …)` et son `useEffect`, qui viennent de ma-erreichbarkeit:56-57. Comme rappels-p2 les porte plus bas, le résultat est un `sichtbar` déclaré deux fois, soit une erreur de compilation.
- Le banc d'union (« une seule fois le calcul de sichtbar ») le garde. **K3 doit supprimer ces 3 lignes à la main**, et il faut aussi le correctif M1 ci-dessus.

### Mineurs
- **n1 (A)** : survivants S6, S8 et S9. Aucun banc n'a plusieurs sessions par compte, ni `refreshed_at` frais avec un `updated_at` ancien. Ajouter 1 ligne de décor.
- **n2 (A)** : survivant R5 du rollback. Épingler qu'une cloche déjà retirée garde sa date `zurueckgezogen_am`.
- **n3 (A)** : survivant S10. SECURITY DEFINER n'est pas vérifiable sous PGlite. Il faudrait au moins une épingle textuelle (`security definer` + `set search_path`) sur `push_letzte_aktivitaet`.
- **n4 (A)** : la note sur le fuseau de `refreshed_at` (voir plus haut). Aucune action requise.
- **n5 (B)** : `PushEinladung.jsx:91-93`. La ligne « bloqué » (et l'astuce iPhone) appellent aussi `einladungMerken`, ce qui écrase un « Später » gradué. Scénario : 6 Später (30 j), le navigateur bloqué un jour (ligne montrée), puis débloqué. L'invite revient le lendemain au lieu de J+30. Le correctif est le même que M1 : ne noter D5 que pour `art === "einladung"` / `ios`, ou garder `ART_KEY` tel quel s'il vaut « spaeter ».
- **n6 (B)** : le plafond « au plus 7 invites en 30 j » ne vaut que pour quelqu'un qui CLIQUE « Später » (banc einladung-rhythmus:56). Qui ignore l'invite (D5 : elle se tait le jour même) la revoit chaque jour, soit 30 fois en 30 j. C'est conforme à D5 (« au plus une fois par jour »), mais le PLAN présente « 7 en 30 j » comme un plafond. C'est à trancher par Wilfrid si la promesse doit couvrir ce cas.
- **n7 (B)** : survivants E3, E7, E9 et P6 (voir les mutants). Le « sans clignotement », le plus visible des quatre, n'a pas de banc.
- **n8 (B)** : `VerweigertZeile:60`. « So erlaubst du sie » mène à `/download/`, qui n'explique que l'autorisation au premier lancement (index.html:1106), pas comment débloquer dans le navigateur. Le texte « Schloss-Symbol neben der Adresse » ne vaut pas dans une PWA installée sur Android, qui n'a pas de barre d'adresse.

### P2, le reste
- **Rythme exact** :
  - Später 1 et 2 → lendemain (jour de Berlin) ;
  - 3 à 5 → 7 × 24 h ;
  - 6 et plus → 30 × 24 h ;
  - remise à zéro sur `status === "aktiv"`.
- **Plafond 1/jour** : `tagFrei` / `tagBelegen` est partagé entre l'invite, la ligne bloqué (même endroit « einladung ») et le QR (« qr »).
  - Sur PC, l'invite attend `abdeckung` (`bereit`) : il n'y a donc pas de rendu intermédiaire. La lecture du code tient, mais le banc ne l'épingle pas (n7).
  - Sur PC sans téléphone, le QR passe d'abord et l'invite comme la ligne bloqué rendent `null`, y compris pendant les 7 jours de repos du QR. Cela me semble voulu.
- **tt()** : tous les textes nouveaux passent par `tt()`. `tt` est l'identité, ce qui veut dire que l'allemand reste dans la source.
- **Contraste** : le lien prend `.push-einladung-ja` (`--akzent` / `--auf-akzent`), avec les mêmes jetons que le bouton existant. L'anneau de focus est ajouté à `a`. `startseiteFein.js` : 2 lignes remplacées sur place, rien d'autre.
- **Rien de bloquant pour l'usage** : aucun dialogue au chargement, et le bouton « Ok » est toujours présent.
