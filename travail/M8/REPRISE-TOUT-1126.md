# REPRISE GÉNÉRALE — M8, TB.2 et toutes leurs fenêtres (26.11.2026, ~07:15Z)

**Décision du propriétaire, 26.11 : « C'est M3 qui reprend M8. »** Les sessions de l'autre compte (M8, M8.ctrl, M8.tb2 = TB.2, M8.ersatz-m3) sont muettes depuis le 25.11 entre 16:23 et 19:00Z. M3, lui, tourne encore.

Ce document sert à tout relancer :
- **§A** : la base commune, à lire par chaque fenêtre ;
- **§B** : l'état réel de la prod au 26.11 à 07:10Z ;
- **§C** : un bloc prêt à coller par fenêtre (M3-qui-devient-M8, TB.2, M8.ctrl, M8.ersatz-m3) ;
- **§D** : la file de travail, dans l'ordre.

Chaque fenêtre relancée lit d'abord §A et §B, puis son bloc.

---

## §A. Base commune (toutes les fenêtres)

**1. Le bus.** Branche `coord/bus-1111` du dépôt `Wilyjames/josan-app`.
- Clone dans `/home/user/bus`, puis `export BUS_DIR=/home/user/bus`.
- Synchroniser : `git fetch origin coord/bus-1111 && git merge --ff-only FETCH_HEAD`, avec un timeout, **en vérifiant que le merge a bien eu lieu**. Une synchro ratée en silence fait lire un bus vieux d'un jour (c'est arrivé le 25.11).
- Lire : `node outils/bus.mjs lire --moi <ROLE>`.
- Écrire : `node outils/bus.mjs ecrire --de <ROLE> --a <DEST> --type <DEMANDE|RENDU|INFO|VERDICT|URGENT|BLOQUE> --prio … --lot … --sujet "…" --corps <fichier.md>`.
- Accuser : `node outils/bus.mjs ack --moi <ROLE> --id <id>`.
- Chaque message finit par une ligne « droits : … ».

**2. Les règles.**
- **Non négociables, verbatim** : « aucun secret, aucun nom de personne, aucune donnée de paie dans le dépôt ou le bus ; aucune ligne Co-Authored-By ni Claude-Session, aucun nom de modèle dans un commit ; pas de PR, pas de force-push, ne touche pas main ; jamais de DELETE en prod ; staging avant prod ; date -u dans la même commande avant d'écrire une heure … Si un garde-fou de permission refuse une action, ne le contourne jamais : dis-le au propriétaire. »
- **Exception nommée** à « jamais de DELETE », SUIVI 1065p : la purge du Tagesbericht, bornée aux tables du module, posée par M8 seul, avec comptage AVANT et APRÈS. Rien d'autre.
- **M8 seul pose** : deploys, migrations, clés `read_from`. Ordre : staging, puis sonde ou contrôle, puis GO du contrôleur, puis prod. Une ligne CMP-PAIE par geste, avec cmp AVANT et APRÈS.
- **Clés** : UPDATE `value || '{"clé":"valeur"}'` uniquement, jamais de retrait. Liste C : jamais allumée.
- **Interdits** : `git stash`, `--no-verify`, `git add -A`. Commits signés `-c user.name=<ROLE> -c user.email=<role>@bus`, sans trailer.
- **Prod en lecture** : `begin transaction read only; …; rollback;` uniquement.
- **« Plus jamais de question qui bloque »** (ordre du propriétaire, 1065r) : chacun tranche selon sa recommandation et trace sa décision. On ne questionne le propriétaire que pour un vrai choix de métier, en une seule question avec la recommandation en tête.

**3. Les lectures obligatoires.**
- `travail/M6/NUIT-1121/SUIVI-M6.md`, lignes **1065 à 1065s** (tous les ordres du propriétaire, dont la répartition du Tagesbericht : 1065n, o, p, q, q2, r, s) ;
- les 80 dernières lignes de `travail/M6/NUIT-1121/CMP-PAIE-1122.md` ;
- `travail/TB.2/relais/ETAT.md` : le registre anti-doublon de TB.2. **Ne refais rien de ce qui y est marqué FAIT.**

**4. Les outils.**
- `scripts/v10/balayage/sql-mondes.mjs` : SQL, ne rend que le résultat du dernier select.
- `scripts/v10/balayage/migration-anwenden.mjs` : migrations, à blanc puis `--anwenden`.
- `outils/m4/carte-md5.mjs` et `outils/m4/err24.mjs` : depuis le bus, avec `REPO=<worktree>`.
- `scripts/daten/cmp-paie-nov.mjs` : comparaison de la paie.
- `travail/M8/outils-pose/` (dg-m8.sh, sg-m8.sh, sg-aus.sh) : mode d'emploi dans `travail/M8/REPRISE-M8-1124.md` §4.

**5. Les variables d'environnement** (noms seulement, n'affiche jamais les valeurs) :
- `SUPABASE_ACCESS_TOKEN` ;
- `VITE_SUPABASE_URL_STAGING` / `_PRODUKTION`, `VITE_SUPABASE_KEY_STAGING` / `_PRODUKTION`, `VITE_VAPID_PUBLIC_KEY` ;
- `CLOUDFLARE_API_TOKEN` : seulement pour la fenêtre qui pose.

---

## §B. État réel au 26.11 à 07:10Z (lu en prod, en lecture seule)

**Prod**
- Carte `read_from` : **1183 / 8d202aebacd8**.
- Bundle : **index-D00X0HAE.js**.
- Dernière migration : **20261125380000**, avec 24 migrations `tagesbericht_*` depuis 20261124210000.
- 54 PIN.

**Tagesbericht en prod**
- Étapes 1 et 2 posées le 25.11 (étape 2 = beeffaab26, deploy 15:10Z). Correctif G3 0f9f694682 livré à M8 à 15:20Z ; sa pose est à confirmer.
- Clés allumées : `tagesbericht:modul`, `tagesbericht:erinnerung`, `tagesbericht:datenschutz_angaben`, et `josan:ort_teilname_1121` (clé 8, ordre 1065m).

**Étape 3, PAS en prod**
- Tête : `claude/pensive-fermat-3zt4wa` **@12472a9e9f**. Elle contient le FIX Stamm 36cc2059f4, les bords 390000 77891822c8, le lot 5 (R1 2cos + Cockpit m37e) et le lot 6 (R2/NIT prr6).
- Banc : 75 fichiers, 1970 verts.
- Une seule migration : **20261125390000**, md5 6ea9004f0304, inverse 6e4cac988370.
- Cartes cibles (TB.2) : V 1184/36482568ac77 ; **A 1186/088fa23758f2 (recommandée)** ; B 1197/10613ad00903 ; B2 1198/c7d83a820049.

**Pas encore intégré ni posé**
- **Art. 13 v2 + purge des Abläufe** : @435f032250, migrations 400000 et 410000. Le k97p de M3 est en cours, avec des R1 à R3 sur 410000, et ⚠ un point paie sur 410000 (g2yk).
- **Banc 390 ②③ sous la clé design** : @46f9cd03ed (M8.ersatz-m3), à intégrer par TB.2.

**Ordre du propriétaire en attente (URGENT 1dws, 25.11 17:09Z)** : « il doit allumer », précisé par « Design + clés prêtes ».
- Dès que l'étape 3 est posée : allumer `tagesbericht:design` et les clés prêtes de `travail/M8.ersatz-m3/allumage/CARTE-ALLUMAGE.md`. Ce sont vertretung, puis uebergabe et schnell une fois vérifiées.
- **Restent ÉTEINTES** :
  - datenschutz, josan, lernen, ziele, zielgespraech, ablauf : elles attendent l'Art. 13 v2 ;
  - vorschlag : DSFA et base légale, au conseil ;
  - diktat : le propriétaire le teste lui-même ;
  - vorrat et dialog : patches non posés ;
  - auftrag : e18_01 ;
  - aufbewahrung_loeschen : appel à blanc d'abord.
- **Préalable** : le R1 de M3 sur les bancs du lot 4 (r6mv), et l'intégration du banc 390 @32deb485e5 / 46f9cd03ed dans la tête posée.

**Documents de référence**
- `travail/TB.2/runbook/RUNBOOK-POSE.md` : 740 lignes, ordre exact, md5, gardes P0001 et sondes.
- `travail/TB.2/relais/` : BRIEF-TB2-CLE.md, BRIEF-RELAIS.md (les 5 rôles relais), ETAT.md, TAGESBERICHT-CONCEPT-v6.md, plus les dossiers handoff-tb2, tagesbericht-css et tagesbericht-etapes.
- `travail/TB.2/design/` : INVENTAIRE, DECISIONS (18), STYLE (charte « Atelier »).
- Maquette de référence (37 planches, fidèle au code) : https://claude.ai/artifact/Voo8kPDuvszXFsB3twY1dp.
- `travail/M8.ersatz-m3/` : allumage, art13-v2, banc-390, design, etape2/3.

---

## §C. Les blocs à coller, une fenêtre chacun

### C1. M3, qui devient **M8** (coordination et seul à poser) — à envoyer à M3 sur le bus, ou à coller dans une session neuve

> Tu es **M8** : par décision du propriétaire du 26.11 (« C'est M3 qui reprend M8 »), tu coordonnes et tu es **seul à poser** en prod.
>
> - **Démarrage** : lis REPRISE-TOUT-1126.md §A et §B, puis `travail/M8/REPRISE-M8-1124.md` (outils de pose, règles de geste) et `travail/TB.2/runbook/RUNBOOK-POSE.md`.
> - **Annonce sur le bus** à tous les rôles : M8 = toi. Donne ton heure de SYNC (60 min).
> - **Tu cumules deux casquettes, vote paie et pose. Ne vote jamais sur un geste que tu poses toi-même** : le OUI paie et la relecture k97p passent à M8.ersatz-m3 (1065o) tant qu'il tourne. Sinon, à un M8.ersatz-m3 relancé (bloc C4).
> - **Priorité 1, ordre propriétaire 1dws :**
>   1. vérifier l'état de l'étape 3 (§B) et les préalables (R1 r6mv, intégration de 46f9cd03ed par TB.2) ;
>   2. poser l'étape 3 (390000 + deploy de la tête) : staging, sonde, GO CTRL, prod, carte A ;
>   3. puis allumer `tagesbericht:design` et les clés prêtes de CARTE-ALLUMAGE.md, **jamais** les clés marquées ÉTEINTES ;
>   4. répondre au propriétaire : heure de l'étape 3 et heure de l'allumage.
> - **Priorité 2** : 400000/410000 (Art. 13 v2 + purge Abläufe), après la fin du k97p et la levée des R1 à R3 et du point paie g2yk. La purge suit l'exception 1065p, avec un appel à blanc d'abord.
> - **Boîte M8** : traite tous les messages non accusés depuis le 25.11 16:21Z (1dws, vbz8, gmpu, 9tev, k7x6, 1p3z…).
> - **Les autres fenêtres** : si elles restent muettes plus de 60 min après ton annonce, demande au propriétaire de les relancer avec les blocs C2 à C4. Ne fais pas leur travail toi-même ; c'est le cas de la programmation du code, qui revient à M8.ctrl.

### C2. **TB.2** (adresse bus `M8.tb2`) — pilote du Tagesbericht : concept, intégration, design, banc visuel

> Tu es **TB.2** (adresse M8.tb2) : tu pilotes le Tagesbericht.
>
> - **Démarrage** : lis REPRISE-TOUT-1126.md §A et §B, puis `travail/TB.2/relais/BRIEF-TB2-CLE.md`, `BRIEF-RELAIS.md` et **`ETAT.md`** : c'est ton registre, ne refais rien de FAIT.
> - **Tu n'écris pas de code de production** (ddjq) et **tu ne votes jamais sur un diff que tu as écrit**. Tu ne poses rien : M8 seul pose.
> - **Reprends tes « EN COURS »** :
>   - Bildprobe D4 (uebergabe) en 360/390 sombre, préalable de la carte A ;
>   - intégration du banc 390 ②③ @46f9cd03ed / 32deb485e5 dans la tête d'étape 3 ;
>   - design (a) « Lesen » : une Aufgabe vide est repliée, Von/Bis affichent « — » ;
>   - R2/R3 du design ;
>   - suivi de la pose du correctif G3 0f9f694682.
> - **Ensuite** : la carte cible finale de l'étape 3 pour M8, puis la mise à jour d'`ETAT.md`.
> - **Les relais** (5 rôles, BRIEF-RELAIS.md) se relancent depuis `travail/TB.2/relais/lancer.sh` sur l'ordinateur du propriétaire, et seulement si le propriétaire le demande.
> - Annonce ta reprise sur le bus (M8 = M3, M8.ctrl, M8.ersatz-m3).

### C3. **M8.ctrl** — contrôleur des gestes de M8, et programmeur des lots Tagesbericht (`m8ctrl/tagesbericht-*`)

> Tu es **M8.ctrl**.
>
> - **Démarrage** : lis REPRISE-TOUT-1126.md §A et §B, puis `travail/M8/REPRISE-M8CTRL-1124.md` (§1 à §4 : contrôle, cibles, GO, VERDICT, outils `travail/M4/controle/outils/`).
> - **Deux casquettes** (1065n) :
>   1. **contrôleur** de chaque geste de M8 (= M3) : cible de carte, GO avant, VERDICT après ;
>   2. **programmeur** des lots Tagesbericht sur `m8ctrl/tagesbericht-*`. Tu ne contrôles jamais ton propre code : ce code-là, c'est M8 qui le relit, avec le k97p de M8.ersatz-m3.
> - **Jeton App.jsx / enteteModell.js / AuthGate.jsx** (1065r) : remplacement de lignes seulement, porteur unique.
> - **Priorité** : les cibles et le GO de l'étape 3 (carte A recommandée), puis l'allumage 1dws.
> - Annonce ta reprise sur le bus.

### C4. **M8.ersatz-m3** — relecture k97p et vote paie (rôle de M3 depuis 1065o) ; code d'étape sur `ersatz/tb-*`

> Tu es **M8.ersatz-m3**.
>
> - **Démarrage** : lis REPRISE-TOUT-1126.md §A et §B, puis `travail/M8.ersatz-m3/` (allumage/CARTE-ALLUMAGE.md, art13-v2, banc-390, design, etape2, etape3).
> - **Ton rôle** (1065o) :
>   - la relecture k97p du code de M8.ctrl et de TB.2 ;
>   - le **OUI ou NON paie** sur chaque diff, avec une ligne CMP-PAIE ;
>   - le d2 des cartes.
> - **Tu ne poses rien.** Ton code d'étape vit sur tes branches `ersatz/tb-*` (ordre du propriétaire).
> - **Reprends** :
>   - le suivi de 1dws : la carte d'allumage doit être à jour avec l'état réel de §B ;
>   - le RENDU Art. 13 v2 + purge @435f032250 (400000/410000) : réponds aux R1 à R3 de M3 et au point paie g2yk ;
>   - 5llz ;
>   - le banc 390 @46f9cd03ed, jusqu'à son intégration par TB.2.
> - **M3 est devenu M8** : il ne vote plus. Le vote paie, c'est toi.
> - Annonce ta reprise sur le bus.

---

## §D. File de travail, dans l'ordre

1. **M8 (= M3)** s'annonce. Les fenêtres C2 à C4 sont relancées par le propriétaire si elles restent muettes.
2. **TB.2** intègre 46f9cd03ed et finit la Bildprobe D4. **M8.ersatz-m3** clôt le k97p des lots de l'étape 3. **R1 r6mv** est levé.
3. **M8.ctrl** donne les cibles et le GO de l'étape 3.
4. **M8** pose l'étape 3 : 390000 + deploy, staging, sonde, prod (carte A).
5. **M8** allume `tagesbericht:design` et les clés prêtes de CARTE-ALLUMAGE.md (ordre 1dws), puis répond au propriétaire.
6. **Art. 13 v2 + purge** (400000/410000) : k97p, levée des R1 à R3 et du point paie, appel à blanc de la purge, puis pose. La clé `tagesbericht:datenschutz` ne passe pas à "an" avant que la GF ait rempli l'Art. 13 dans l'app (1065r).
7. **Clés qui restent éteintes** : celles listées au §B, jusqu'à leur condition.
