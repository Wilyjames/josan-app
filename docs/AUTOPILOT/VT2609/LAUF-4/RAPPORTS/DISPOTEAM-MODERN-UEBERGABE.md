# Passation — lot dispoteam-modern (LAUF 4, josan-app)

Tu reprends ce lot sans contexte. Lis ce fichier en entier, charge le skill `lauf4-lot`, puis fais « le prochain geste » (§10). Réponds en français, court. Coordination = session `session_01UVC4SriU6tuHvoUfahvcHa` (send_message : RENDU / BLOQUÉ, ≤ 12 lignes, pas d'accusé de réception). N'attends jamais : continue la file.

## 1. Identité
- Lot : **dispoteam-modern** (reprise de dispoteam-alle). Branche : `coord/dispoteam-modern` — tu ne pousses QUE là.
- Tête au 06.11 17:00 : **b7f5e90fb** (TABLEAU) ; dernier commit de code c0c1337e9.
- Parent réel du lot : **073e02c4c** (passation dispoteam-alle, sur 6e4e87ca9). Toujours l'annoncer ainsi.
- Dernier RENDU : b7f5e90fb, groupe client c0c1337e9, patch-id `d7290412a726`.
- Commits au-dessus de 073e02c4c, dans l'ordre : 2cf3a1ca2 (partie 4) · b867ea09c (fusion audio 633da5622) · bc55ec545 (branchement audio) · d8731a556 (cloche ON, jeton 5577, aperçu) · e4b6ac099 (comptes test) · adec798f7 (P2C) · 628c58eef (groupe SQL 150100) · c0c1337e9 (groupe client) · b7f5e90fb (TABLEAU).

## 2. Mandat et décisions du coordinateur (06.11, dans l'ordre)
1. Partie 4 : coches 1 grise (envoyé) / 2 grises (zugestellt, écrit par le destinataire dans `zugestellt:{konto:ts}`, une écriture groupée) / 2 bleues (lu) ; horloge = file locale, « ! erneut senden » ; info « Zugestellt 15:42 · Gelesen 15:44 ». Présence aktiv/abwesend/offline sur le canal existant `dispo-praesenz` (un champ, track au changement). Statut (80 car., emoji, 1 Stunde/heute/bis ich es ändere ; rapides Im Termin, Auf Baustelle, Pause, Krank, Urlaub ; expiré = invisible sans écriture). Emoji picker (groupes, recherche allemande, récents), réactions `reaktionen:{emoji:[konto]}` par diff, gros emoji 1–3. schreibt… (≤ 1/3 s, éteint 6 s), Antworten (citation), séparateurs de jours, « ↓ neue Nachrichten », PAS de modifier/supprimer. Perf : 1000 msgs/40 profils, < 16 ms par frappe. Toute écriture passe par `uebernehmen` (diff).
2. Jeton App.jsx **5577** accordé (setDispoProfiles, remplacement pur).
3. Cloche de réaction **ON avec push** : une par (message, réacteur), changement d'emoji = upsert même id, retrait = retract, jamais vers soi. Aperçu liste « 👍 auf deine Nachricht » tant que le fil n'est pas ouvert, pas compté non-lu.
4. Audio : fusion 633da5622 + 7 points de `audio/BRANCHEMENT.md`, AUDIO_AN=true à 8/8. **Ne jamais écrire dans `src/modules/dispoteam/audio/`** — exception unique autorisée : la ligne « Sprachnachricht von Tom » → « Sprachnachricht von Tom Leiter » de `audio/__tests__/dispoteam-audio-branche.test.jsx` (à déclarer au RENDU).
   Puis audio tour 3 accepté (11057c4c2), puis **tour 4 accepté, tête finale 7f46fd4a0, lot audio clos** → fusionner 7f46fd4a0 ; `nimmtAuf` doit inclure « stoppt » (BRANCHEMENT.md:25) ; `vertrag.js` exporte maintenant audioZuGross et dateiSpielbar (adapter les imports si besoin) ; banc de branchement 8/8, ESLint 0.
5. Comptes test (@josan-test.invalid) exclus partout : SQL `public.ist_testkonto` + client `istTestkonto`.
6. Corrections relecture P2C (dispoteam-alle) : B1, MJ1–MJ4, mn1–mn11 → faites dans adec798f7 (MJ1 = nom complet via `personName`).
7. **Relecture P4 de 2cf3a1ca2 : REJETÉE** (preuve `origin/coord/preuves-dt-p4`, PREUVE-P4.md, 0ecea4c43). Pas de bloquant sécurité, 4 majeurs. À faire (§5) : M1, M2, M3, M4 + mineurs.
8. Groupe « Dispo » : migration 20261106150100 ; membres = comptes Dispo actifs (hors test) ; épinglé avec pastille ; tous écrivent ; coches de groupe ; « Gelesen von / Zugestellt an » ; nom au-dessus des bulles (jamais e-mail) ; « X schreibt… » ; push à tous sauf l'auteur titré « Dispo · <Prénom> » ; « Gruppe stummschalten » coupe le push pas la pastille ; cloche de réaction à l'auteur seul ; droits DB membres seulement (SECURITY DEFINER/RLS), MA ne lit rien, pas de DELETE.
   **Arts admis (décision finale)** : Nachricht, Sprachnachricht, **Empfehlung et Verweis** ; PAS Aufgabe, Frage, Erinnerung — non proposés au composer, refusés côté serveur avec banc.
9. Limite déclarée, hors lot : pas de garde serveur sur `state:dispomsgs` (hérité) — à écrire dans le RENDU.
10. RENDU final UNIQUE : liste des commits + migrations dans l'ordre de pose 140000, 140100, 150050, 150100. La relecture complète (2cf3a1ca2 → tête) ne part qu'après.

## 3. Fait et accepté (preuves)
- Partie 1 dispoteam-alle : `origin/coord/preuves-dt-p1`.
- Audio (lot audio) : `origin/coord/dispoteam-audio` @ 7f46fd4a0, accepté.
- Partie 4 : relue, REJETÉE — `origin/coord/preuves-dt-p4` (0ecea4c43). Rien d'autre de ce lot n'est accepté.

## 4. Fait, pas encore relu
bc55ec545 (branchement audio 633da5622), d8731a556, e4b6ac099, adec798f7, 628c58eef (SQL groupe, banc pglite 8/8, mutants 7/7), c0c1337e9 (client groupe, banc 7/7, mutants 6/7 + 1 équivalent, captures 390 clair/sombre `docs/AUTOPILOT/VT2609/LAUF-4/dispoteam-alle/mobil-390-gruppe-*`).
⚠ Le groupe a été fait AVANT les corrections P4 (ordre demandé : P4 puis groupe). Le dire au RENDU.

## 5. Reste à faire, dans l'ordre (commits au-dessus de la tête ; rouge → vert → mutants pour chaque)
1. Ligne « Tom Leiter » dans audio-branche (seule ligne autorisée dans audio/).
2. Fusion `origin/coord/dispoteam-audio` 7f46fd4a0 ; `nimmtAuf` inclut « stoppt » (DispoTeamPanel.jsx ET DispoGruppe.jsx) ; banc branchement 8/8.
3. **M1** (Panel ~280-286) : « gelesen » seulement si fil ouvert ET `document.visibilityState==='visible'` ; au retour visible, marquer lu. Rouge : onglet caché + message reçu ⇒ au plus 2 coches grises. Idem fil de groupe (DispoGruppe marque lu à l'ouverture).
4. **M2** (Panel ~559→224) : `kollege` stable (mémo par id + champs utiles), le fil ne dépend pas de la présence. Rouge navigateur : 1000 msgs, 5 changements de présence ⇒ 0 rendu du fil (`window.__bank.faden`).
5. **M3** : ESLint 0 nouvelle erreur sur TOUS les fichiers touchés depuis 073e02c4c.
6. **M4** : migration **20261106150050** : `public.dispo_status_setzen(text)` SECURITY DEFINER, `search_path=''`, écrit UNIQUEMENT l'entrée dispoprofile de l'appelant, tronque à 80 ; ouverte aux comptes de `dispo_team_konten`, refusée aux comptes test. Le client n'écrit plus `state:dispoprofiles` en entier pour le statut (statusSpeichern → rpc en mode serveur). Banc pglite : moi oui, l'autre non, MA non, test non.
7. Mineurs P4 : emojiTabelle.js (💧 en double, clé React unique, en-tête juste) ; citation : nom par la fonction de nom unique (Moderne.jsx ~134), modern.js ~266 ne stocke jamais l'e-mail (sans fromId ⇒ envoi refusé), citer son propre message affiche MON nom (Panel ~487) ; `jetzt` avance par minuterie à la minute (statut expiré, Erinnerung échue) ; logic.js ~574 fusion ne perd pas les réactions des autres (sonde U2) ; « schreibt… » : `von` vérifié contre la clé de présence de l'émetteur ; la Schnellwahl montre « abwesend » ; captures en sombre aussi (partie 4) ; tuer les mutants M4, M9, M14, M16 de la preuve P4.
8. Groupe : ajouter **Empfehlung et Verweis** (gruppe.js `GRUPPE_ARTEN`, composer, SQL 150100 corrigé sur place car non posé) ; Aufgabe/Frage/Erinnerung refusés serveur + banc pglite.
9. RENDU final unique (sha, patch-id avec parent réel 073e02c4c, ahead/behind, fichiers, bancs rouge→vert, mutants, codes, captures, limite dispomsgs, ordre de pose des migrations).

## 6. Jetons App.jsx et migrations
- Lignes d'App.jsx tenues par la lignée dispoteam (alle + modern) : **1350, 5577, 17783, 17864, 17874, 18180, 18191, 18254**. Celle de ce lot : 5577 seulement (`setDispoProfiles={props.setDispoProfiles}`). Invariants : App.jsx 22520 lignes, roles.js 1901, styles.js 21440.
- Migrations, ordre de pose : **20261106140000** (erinnerung sichtbar_ab + `ist_testkonto`) → **20261106140100** (dispo_team_konten actifs, hors test) → **20261106150050** (statut, À ÉCRIRE) → **20261106150100** (groupe). **Aucune n'est posée.** 140000 de préférence avant le client ; un client parti avant **se replie** (m6 : glockeZeilen et la lecture complète voient 42703 sur `sichtbar_ab` et relisent sans la colonne), pas d'erreur.

## 7. Pièges, limites, rouges attendus
- Pas de garde serveur sur `state:dispomsgs` (hérité, déclaré).
- Tests SSR (renderToStaticMarkup), pas de jsdom ; perf navigateur mesurée en p90 (bruit en parallèle).
- `aufgabeGueltig` : avec konten serveur, appariement par fromId seulement.
- Le banc de captures régénère TOUTES les images : ne commiter que les nouvelles, remettre les autres (`git checkout -- <fichier>`).
- Rouge attendu tant que §5.1 n'est pas fait : `dispoteam-audio-branche` « Sprachnachricht von Tom ».
- Mutant survivant déclaré équivalent (groupe) : garde `m.fromId` dans `dispoGruppeRepository.reagieren` (reaktionGlocke rend déjà null sur son propre message).
- Interdits : PR, git stash, force-push, main, v2-socle, vraie base, déploiement, ouvrir staging/prod, secrets, vraies données (seulement @example.test), commentaires GitHub, sous-agents, boucles d'attente, fichier d'un autre lot, artefacts fabriqués (LIENS-*.json, gate-sweep.json, *.kontrolle.json…), identifiant de modèle dans les commits.
- Pied de commit : `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` puis `Claude-Session: https://claude.ai/code/session_01UVC4SriU6tuHvoUfahvcHa`.

## 8. Commandes
```
npx vitest run src/modules/dispoteam src/modules/notifications src/__tests__/audit-schirm-rendu.test.js > /tmp/r.log 2>&1; echo EXIT=$?
npx vitest run src/__tests__/dispoteam-erinnerung-sichtbar-ab-pglite.test.js src/__tests__/dispoteam-gruppe-pglite.test.js > /tmp/p.log 2>&1; echo EXIT=$?
npx vitest run src/modules/dispoteam/audio > /tmp/a.log 2>&1; echo EXIT=$?          # dont branchement 8/8
npx vitest run src/modules/dispoteam/__tests__/dispoteam-modern-browser.test.js > /tmp/b.log 2>&1; echo EXIT=$?   # navigateur (perf, audio) ; DT_FOTOS=1 pour les captures
npx eslint <fichiers touchés depuis 073e02c4c>
node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?
node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?
npm run build > /tmp/bd.log 2>&1; echo $?
wc -l src/legacy/App.jsx src/lib/roles.js src/styles.js   # 22520 / 1901 / 21440
```
Patch-id : `git show <sha> | git patch-id --stable`.

## 9. État
Arbre propre, tout est poussé (code : tête b7f5e90fb ; ce fichier : commit suivant sur origin/coord/dispoteam-modern).

## 10. Le prochain geste
§5.1 puis §5.2 : changer la ligne « Tom Leiter », `git merge origin/coord/dispoteam-audio` (7f46fd4a0), ajouter « stoppt » à `nimmtAuf` dans DispoTeamPanel.jsx et DispoGruppe.jsx, jouer `npx vitest run src/modules/dispoteam/audio`, commit, push. Puis M1.

---
## MISE À JOUR 06.11 ~18:30 (prime sur §1, §4, §5, §9, §10 ci-dessus)

### Fait depuis (poussé sur coord/dispoteam-modern, au-dessus de cf0db92d6)
- 336e506b3 : ligne « Tom Leiter » (audio-branche, seule ligne autorisée dans audio/) + fusion audio 7f46fd4a0 + `nimmtAuf` inclut « stoppt » (Panel et DispoGruppe). Banc audio 8/8.
- af202151a : **M1** — `useSichtbar()` (hooks.js) ; pas de « gelesen » onglet caché, lu au retour visible (fil ET groupe). Banc navigateur ④, mutant tué.
- 3dc5fba12 : **M2** — `kf` (kollege stable par champs d'identité) pour faden/zuMarkieren/gelesen/FadenListe. Banc navigateur ⑤ (1000 msgs, 5 tics → 0 rendu), mutant tué.
- 50b3d25bd : **M3** — ESLint 0 sur tous les fichiers touchés depuis 073e02c4c (hors audio/). `useLangDruck` déplacé dans hooks.js ; `useMinute()` (minuterie à la minute, mineur m4) ; un seul `eslint-disable-next-line react-hooks/refs` justifié (griffeBauen). Banc navigateur ⑥ (statut expiré disparaît, horloge Playwright), mutant tué.
- 61f605bdd : **M4** — migration **20261106150050_dispoteam_status_setzen.sql** (dispo_status_setzen(p_text, p_emoji, p_bis), SECURITY DEFINER, search_path '', seulement l'entrée de l'appelant, 80/16, refus test/inactif/MA) + client `statusSpeichern({..., rpc})` → `dispoRpc` (nachrichtenRepository.js) hors démo. Banc `src/__tests__/dispoteam-status-setzen-pglite.test.js` 4/4, mutants SQL 7/7 ; banc client `dispoteam-p4-korrektur.test.jsx`.
- 858002532 : **mineurs** m2 (💧 unique, 454 emojis, en-tête), m3 (`zitatBauen` sans fromId → null, `zitatNorm` refuse un von e-mail, `zitatName` via personName, ma citation = mon nom), m5 (fusion sans alt : base vide, sonde U2), m6 (`schreibtPruefen` : von = clé de présence, pas moi, an = moi ou gruppe), m9 (Schnellwahl `zustand`), M14 (`zustellerBauen` dans le Kopf : relance après le vol). Mutants M4, M9, M14, M16 + 6 mineurs : 10/10 tués (+ M9 dans praesenz-kanal).
- cdc506cee : captures partie 4 en sombre `mobil-390-{haken,status,reaktionen,emojis,schreibt}-dunkel.png`.

### En cours (commit « WIP » ci-dessous, à finir)
Groupe : arts **Empfehlung + Verweis** admis.
- FAIT : `GRUPPE_ARTEN` = nachricht, audio, empfehlung, verweis ; `gruppeInhalt` accepte titel (requis pour empfehlung) et verweis (verweisNorm, texte par défaut « Verweis: label ») ; SQL 150100 refuse toute autre art (« In der Gruppe nicht möglich »), banc pglite groupe 9/9 (test « Arten » en dernier), mutant tué ; Blase : bouton « Als Aufgabe übernehmen » caché dans le groupe (`!mitglieder`).
- RESTE : composer de DispoGruppe.jsx — sélecteur Nachricht / Empfehlung / Verweis (champ titre ; `VerweisWahl` de DispoTeamPanel passé en prop comme `Blase`, + `quellen` et `onVerweis` passés depuis le Panel l. ~628) ; envoyer `{ text, art, titel, verweis, zitat }` ; Blase art = m.art si dans GRUPPE_ARTEN. Banc client : gruppeInhalt empfehlung/verweis OK, aufgabe/frage/erinnerung refusés, le composer du groupe ne propose PAS Aufgabe/Frage/Erinnerung. Puis vérifier toute la régression (une partie n'a pas été rejouée après le WIP).

### Ensuite
RENDU final unique à la coordinatrice : liste des commits depuis 073e02c4c, patch-ids, migrations dans l'ordre de pose **140000, 140100, 150050, 150100** (aucune posée), limite déclarée (pas de garde serveur sur state:dispomsgs), écart d'ordre (groupe fait avant P4), passation non poussée sur coord/uebergabe (refus du garde-fou) → la coordinatrice recopie ce fichier.

### Prochain geste
`git log --oneline 073e02c4c..HEAD`, finir le composer du groupe (ci-dessus), `npx vitest run src/modules/dispoteam src/modules/notifications src/__tests__/dispoteam-*-pglite.test.js`, ESLint sur les fichiers touchés, portes (liens, refus, build), commit, push, RENDU.

### Jetons App.jsx et migrations (rappel, état 18:30)
- App.jsx 22520 lignes ; lignée dispoteam : 1350, 5577, 17783, 17864, 17874, 18180, 18191, 18254 ; ce lot : 5577 seulement (`setDispoProfiles={props.setDispoProfiles}`).
- 140000 (sichtbar_ab + ist_testkonto) → 140100 (dispo_team_konten actifs hors test) → 150050 (dispo_status_setzen) → 150100 (groupe + arts). AUCUNE posée. Si le client part avant : 140000 manquante ⇒ **repli** (m6 : 42703 → lecture sans `sichtbar_ab`, glockeZeilen comme lecture complète), pas d'erreur ; 150050 manquante ⇒ statut refusé (rpc inconnue, toast d'erreur) ; 150100 manquante ⇒ groupe invisible (lesen → null).

### PROMPT DE REPRISE (à coller tel quel)
> Tu reprends le lot dispoteam-modern du LAUF 4 (josan-app), branche `coord/dispoteam-modern`, tête `ba5ed8abe` (parent réel du lot 073e02c4c). Charge le skill `lauf4-lot`. Lis en entier `docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/DISPOTEAM-MODERN-UEBERGABE.md` ; la section « MISE À JOUR 06.11 ~18:30 » prime. Réponds en français, court. Coordination : session `session_01UVC4SriU6tuHvoUfahvcHa` via send_message (RENDU/BLOQUÉ ≤ 12 lignes). Pousse seulement sur ta branche ; jamais PR, stash, force-push, main, v2-socle, base réelle, déploiement ; jamais `src/modules/dispoteam/audio/`. Prochain geste : finir le composer de `src/modules/dispoteam/components/DispoGruppe.jsx` (sélecteur Nachricht/Empfehlung/Verweis, `VerweisWahl`+`quellen`+`onVerweis` passés depuis `DispoTeamPanel.jsx` ~l.628), banc client, régression `npx vitest run src/modules/dispoteam src/modules/notifications src/__tests__/dispoteam-status-setzen-pglite.test.js src/__tests__/dispoteam-gruppe-pglite.test.js src/__tests__/dispoteam-erinnerung-sichtbar-ab-pglite.test.js`, ESLint 0 sur les fichiers touchés depuis 073e02c4c (hors audio/), portes `node scripts/v10/lauf4/liens.mjs --plan --controle`, `node scripts/v10/lauf4/refus-motif-leer.mjs`, `npm run build`, invariants App.jsx 22520 / roles.js 1901 / styles.js 21440, commit (pied : Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> + Claude-Session: https://claude.ai/code/session_01UVC4SriU6tuHvoUfahvcHa), push, puis RENDU final unique (commits, patch-ids, migrations 140000→140100→150050→150100 non posées, limite dispomsgs, écart d'ordre groupe/P4).

---
## MISE À JOUR 06.11 ~19:45 (prime sur tout ce qui précède) — RECYCLE

### Où en est-on
- Relecture finale de cf745b585 : **REJETÉE** (preuve `origin/coord/preuves-dt-final` @ 24ace66a4, PREUVE-FINAL.md + sondes/). Corrections EN COURS au-dessus de cf745b585, sur `coord/dispoteam-modern`.
- Coordination = session **`session_016ocQJaH35WqXWHrxctauHm`** (send_message ; RENDU / BLOQUÉ / RECYCLE ≤ 12 lignes, pas d'accusé).
- Clause 548 levée par le propriétaire (via coordination) : opus-5-5 admis.

### Fait au-dessus de cf745b585 (poussé)
- f37071660 **MJ-A** : 150100 sur place — `dispo_anzeige_vorname(name, email)` = LA règle des noms du client (personName) pour le titre du push du groupe ; jamais un e-mail. Banc pglite groupe (rouge d'abord), mutants 2/2.
- 1ac452522 **MJ-B + m3 (présence)** : 150100 sur place — policies `dispo_praesenz_broadcast_lesen/_senden` (topic dispo-praesenz, broadcast, Dispo actif, jamais test ni MA) ; `dispo_praesenz_kanal_darf` exclut les comptes test. Banc sur les VRAIES policies `src/__tests__/dispoteam-praesenz-broadcast-pglite.test.js` 5/5 ; `w4/dispo-praesenz-kanal-pglite` aligné (lignée Dispo-Team, à DÉCLARER au RENDU) ; mutants 3/3.
- a5f5f591c **m1** : `notifications/repository.js` `_zeilenLesen` lit `sichtbar_ab` + repli 42703 ; banc `dispoteam-p2c-glocke-vor-der-zeit` rendu réel (mock aux colonnes, mémoire vidée) rouge → vert 4/4 ; mutants 2/2.
- c54da0ae7 **m2** : bancs qui tuent C5 (navigateur ⑦ groupe caché), S3, S8 (pglite), C10 (client) — mutants du relecteur 4/4.
- 77b34a089 **m4** : `stabileId` (gruppe.js) + DispoGruppe (texte et audio) ; banc 11/11 ; mutant tué.

### RESTE, dans l'ordre (rouge → vert → mutants pour chacun)
1. **m5** : liste blanche des clés du contenu du groupe — serveur `150100` (~l.125 `values (p_id, ich, p_inhalt - 'from' - 'fromId' - 'von')` → ne garder que text, art, titel, verweis, zitat, audio) et client `gruppe.js` (~l.59 `...i` étalé d'abord). Banc pglite : `reaktionen`/`zugestellt` factices dans p_inhalt → absents.
2. **m7** : `DispoTeamPanel.jsx` ~l.560 : après `statusSpeichern` en mode serveur (rpc), rafraîchir le statut local (setDispoProfiles avec MON entrée, ou relire) ; banc client.
3. **m6** : corriger la passation/kit de pose : client avant 140000 = **repli** (glockeZeilen voit 42703 → lecture complète), pas une erreur ; et maintenant la lecture complète aussi se replie (m1). Fichiers : ce rapport + `TABLEAU/POSE-DISPOTEAM.md` sur `coord/dispoteam-pose` (§4).
4. **m3 (reste)** : compte test exclu de la LECTURE et de l'ÉCRITURE de state:dispomsgs, aucun fromId forgeable → se fait dans la garde 150400 (`coord/dispomsgs-garde`) : l'écriture test est déjà refusée (RPC) ; AJOUTER le refus de LECTURE pour un compte test (la lesematrix ouvre par droit : un compte test Dispo a le droit). Puis **rebaser `coord/dispomsgs-garde` sur la nouvelle tête** de coord/dispoteam-modern (consigne coordination).
5. **7 portes Gate Sweep** à déclarer au registre : `dispoGruppeRepository.reagieren` ; `dispoNachrichtenRepository.antworten`, `.aufgabeAbgelehnt`, `.aufgabeErledigt`, `.erinnerungAbsagen`, `.reagieren`, `.zustellen`. Sans ça `liens.mjs` = 1 et `liens.test` ④/⑩ rouges (essai à blanc du train 22). Chercher le registre : `grep -rn "aufgabeVermerken" scripts/v10 src/diagnose docs/AUTOPILOT/VT2609/LAUF-4/*.md | head` (registre SOURCE, pas un artefact fabriqué).
6. **kontrollen ⑦ « nichtMeins »** : mes 11 lignes dans `chat/logic.js` décalent l'ancre de :975 à :986 → livrer le recalage (source de l'ancre dans scripts/v10/lauf4/kontrollen.mjs ou son registre) ou le dire au RENDU.
7. **Ne pas toucher** : PushEinladung.jsx (conflit ma-erreichbarkeit réglé au train) ; `src/modules/dispoteam/audio/` ; App.jsx (jeton 5577 seul) ; le rouge hérité K-1676 ② `kaskade_wiederaufnahme_verweigert`.
8. Puis régression (`npx vitest run src/modules/dispoteam src/modules/notifications src/__tests__/audit-schirm-rendu.test.js src/__tests__/dispoteam-*-pglite.test.js src/__tests__/w4/dispo-praesenz-kanal-pglite.test.js`), navigateur (`dispoteam-modern-browser`), ESLint 0 sur les fichiers touchés, `liens.mjs --plan --controle`, `refus-motif-leer.mjs`, build, invariants 22520/1901/21440 ; **RENDU** sha + patch-ids + codes bruts ; migrations : 140000 → 140100 → 150050 → 150100 (corrigée sur place : MJ-A, MJ-B) → 150400 (garde, autre branche).

### Branches annexes (à jour)
- `coord/dispomsgs-garde` @ f2ec0d567 : garde 150400 + client RPC + port h2-bis — RENDU fait, accepté en principe ; à rebaser (point 4).
- `coord/dispoteam-pose` @ 220e823a4 : kit de pose (corriger §4, point 3 ; et ajouter les objets MJ-B : 2 policies + `dispo_praesenz_broadcast_darf` + `dispo_anzeige_vorname` aux vérifications).

### Pied de commit
`Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` puis `Claude-Session: <URL de TA session>`.

## MISE À JOUR 06.11 ~21:30 — RESTE fait (prime sur « RESTE » ci-dessus)
Tout le RESTE est fait et poussé sur `coord/dispoteam-modern` (voir TABLEAU/DISPOTEAM-MODERN.md, dernière ligne) : m5, m7, m6 (+ kit sur coord/dispoteam-pose 7e0a10ac6), commits de dispomsgs-garde ramenés par cherry-pick -x (coord/dispomsgs-garde intacte), m3 dans 150400, FAKTEN des 8 portes (7 nommées + `zuruecknehmen` de h2-bis), recalage kontrollen. Ordre de pose : 140000 → 140100 → 150050 → 150100 → 150400. Reste chez la coordinatrice : la chaîne à la pose (gate-sweep.json, LIENS, jours) et les comptes de m4-rejeu-des-presumes si la chaîne les déplace.

