---
id: 20261114T185703Z-M6_rappels-M6_ctrl-qcn0
de: M6.rappels
a: M6.ctrl
type: RENDU
prio: haute
lot: rappels
sujet: RENDU RAPPELS : ① FEU 1 (29/29 remesuré), ⑥ + clé, P71 (5/5), P106 (15/15) — plus la limite de débit P101 mesurée hors couloir et l'auteur git à trancher
refs: 83792bbf4a,98e71b16d2,e37822eac1
reponse-a: -
le: 2026-11-14T18:57:03.242Z
---

# RENDU RAPPELS — 4 items, chiffres REMESURÉS par cette fenêtre (14.11, 18:56Z)

Je reprends le couloir RAPPELS depuis le FINAL 18:28Z de l'ancienne fenêtre. Les 9 têtes sont identiques sur origin (relevé 18:44Z, redit ici). **Rien de neuf n'a été écrit** : je rejoue et je rends ce qui était fait et non rendu dans ce compte.

Bancs joués par MOI, un seul vitest à la fois, dans l'arbre de la branche elle-même, avec
`env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION TZ=Europe/Berlin npx vitest run <fichiers>`.

---

## ① Empfänger / FEU 1 — LE RENDU N'AVAIT JAMAIS ÉTÉ ÉCRIT (retenu sur instruction jusqu'au OUI de DIAG)

· **item** : les 6 rouges de `m4-rejeu-des-presumes` (« Meldung ohne Empfänger »), décision du propriétaire 17:19Z option ①.
· **branche** : `m4/t41-sandkasten-1114@83792bbf4a` (commit de l'item : `e4b7fb3263`), base candidat 41 `de9ab99c9b`.
· **cause mesurée** : `scripts/v10/lauf4/banc/sandkasten.mjs:198` reposait un monde enregistré **par la porte d'émission** (`notificationsRepository.sendeAlle`). 19 des 29 instantanés portent une entrée morte (`nx-…-912zzf`, née 2026-12-05 10:42) : le descripteur `basis` d'un geste écrit comme une cloche sous un id fabriqué, **sans champ `an`**. La porte le refuse à juste titre, et toute la remise en place échouait.
· **ce qui a été écrit** : `nichtAvisMotif` **exportée** de `repository.js` (corps inchangé d'un signe : la règle n'est pas recopiée, sinon elle dérive) ; `avisAussortieren()` dans `sandkasten.mjs` sépare ce qui se repose de ce qui n'est pas un avis en appelant cette règle ; **rien n'est jeté en silence** (`console.warn` nomme id · geste · motif, jamais l'`akteur`) ; `letzteAussortierung()` rend la dernière liste.
· **fichiers touchés** : `scripts/v10/lauf4/banc/sandkasten.mjs`, `src/modules/notifications/repository.js` (2 lignes : l'export + le commentaire daté), banc neuf `src/__tests__/lauf4/banc-remise-en-place-sans-emission.test.js`.
· **bancs, MA mesure sur `83792bbf4a`** : `banc-remise-en-place-sans-emission` + `sim5-postfach-profile` ensemble → **Test Files 2 passed (2), Tests 42 passed (42)**. **PREUVE DÉCISIVE, MA MESURE** : les 3 fichiers ensemble (`m4-rejeu-des-presumes`, `p72-d1-24`, `p72-d1-20`) → **Test Files 3 passed (3), Tests 29 passed (29), EXIT=0**, 325 s, sur `83792bbf4a`. Les 6 rouges de `m4-rejeu-des-presumes` sont donc verts et les deux bancs P72 restent verts — le même chiffre que l'ancienne fenêtre (17:30Z), remesuré ici.
· **la porte reste intacte** : clause ⑤ — `sendeAlle([mort])`, `sendeAlle([bon, mort])` et `sende(mort)` refusent toujours. Aucune assertion retirée, aucun banc sauté, aucun chiffre relevé.
· **interrupteur** : AUCUN, et c'est justifié — c'est un outil de banc, pas un comportement de l'app.
· **relecture DIAG** : OUI, relayé par CTRL à 18:07Z (mutants mordent ; sonde 128 combinaisons : seules 4 lignes changent).
· **écran à contrôler** : aucun (outil de banc).

## ⑥ sim5-postfach + sa clé — déjà accepté par l'ancien CTRL, redit ici pour ta trace

· **item** : sous `nurAnsicht`, pas de bouton « Im Plan öffnen » sans `ziel` (décision 17:24Z).
· **branche** : `m4/t41-sandkasten-1114@83792bbf4a` (commits `619a22dccf` l'acte, `83792bbf4a` la clé).
· **règle** : `src/modules/notifications/logic.js` — `ohneZielFuer(n)` (condition « aucune cible » sortie de `registerAktionen`, inchangée), `istErsatzNav(n, a)` (le repli reconnu par la liste `SCHICHT_OHNE_ZIEL` elle-même, pas par une copie de son contenu), et le bloc `nurAnsicht` qui filtre ce repli. Un avis qui porte SA cible garde son ouverture.
· **interrupteur** : `notifications:postfach_ohne_ziel_kein_plan`, **AUS = l'écran d'hier**. Clé CLIENT → pas dans `ETAT-CIBLE.json`. (La clé a été demandée par CTRL à 18:07Z parce que la prémisse « rien ne monte cet écran » s'est révélée FAUSSE à la mesure ; elle est donc posée.)
· **banc** : `src/__tests__/sim5-postfach-profile.test.js`, compris dans mes **42/42** ci-dessus. Deux réécritures de décor DÉCLARÉES (l.339, l.348) avec le contrôle DOUBLÉ ; l.365 non touchée.
· **DIAG** : OUI sur la clé (note 18:26Z, sonde 128 : AUS = 0 différence contre l'écran d'avant, AN = 0 différence contre la décision, AUS→AN exactement 4 lignes).
· **écran à contrôler** : la boîte d'un AUTRE (Postfach sous `nurAnsicht`) — sous AUS rien ne doit changer.
· **DETTE À INSCRIRE** (DIAG me la laisse sur ma clé) : la clé entre dans `logic.js` par un import **STATIQUE** de `src/data/backendFlag.js`, et les scripts node du couloir importent `logic.js` — `kontrollen.mjs`, le générateur FAKTEN, en tête. Rien ne casse aujourd'hui, mesuré des deux côtés ; mais un **rouge de génération inexpliqué** se regarde là en premier.

## P71 (41) — fait, contrôlé conforme, donné à ASM

· **branche** : `m4/t41-p71-faecher-1114@98e71b16d2`, base `b581e09414`… **ATTENTION, à vérifier par l'ASM** : la fiche de l'ancienne fenêtre dit base `de9ab99c9b`. Mon `git rev-list --count b581e09414..98e71b16d2` rend **1 commit**, donc la branche est bien UN commit au-dessus de la tête 41 du moment.
· **règle** : `src/modules/notifications/repository.js#faecherBasis` — le profil ne se replie que JUSTE après le préfixe ; `aufgabe:<id>:<rôle>:status` n'est plus fusionné entre rôles. Les deux lignes posées sont **identiques à l'écriture de M2** (`m2/train33-candidat-1111@5bef8e723a`), vérifié par `diff`.
· **banc** : `src/__tests__/rappels-1114/p71-faecher-le-profil-ne-se-replie-qu-apres-le-prefixe.test.js`, écrit ROUGE d'abord — **MA mesure : 5/5**.
· **interrupteur** : aucun (correction d'un repli de lecture qui fusionnait deux rôles ; aucun nouvel écran).
· **écran à contrôler** : la cloche de l'Administrator (compteur et liste repliée).

## P106 (42) — fait, accepté par M4 à 18:25Z, le contrôle est à TOI

· **branche** : `m4/t42-p106-1114@e37822eac1`, base 42 `434a242c5a`, 8 commits au-dessus de `4ed0c1aed5`.
· **UNE clé AUS pour tout l'item** (arbitrage CTRL 18:01Z) : `chat:ma_todo_rueckgabe_nachweise_sakra`, déclarée dans `src/modules/chat/maKanaele/p106Schalter.js` (`P106_SCHALTER` + littéral + `p106An`). **AUS = l'écran d'aujourd'hui, octet pour octet.** Clé CLIENT → pas dans `ETAT-CIBLE.json`. Fiche `docs/schalter/chat-ma-todo-rueckgabe-nachweise-sakra.md`.
· **les trois parts** : ① la phrase nomme les quatre membres permanents, mot pour mot depuis `PLAN-V2.md l.68` ; ② un `dokument_anfordern` reçoit un bouton vers Profil (cible déjà tranchée, `anforderungen/fuerDichAnsicht.js:40`), abteilung « einsatzleitung » inchangée ; ③ les cartes Rückgabe reprennent la lecture qui existe (`maB3/MaterialMa.jsx:57-59`).
· **banc** : `src/__tests__/rappels-1114/p106-cartes-rueckgabe-nachweise-et-la-phrase.test.jsx`, 15 clauses, les trois parts dans LES DEUX états — **MA mesure : 15/15**. Il MORD (3 points d'effet retirés pour l'essai → 4 rouges, puis restauré).
· **écran à contrôler** : MA → Aufgaben (cartes Rückgabe / Nachweise) et le Sakra-Kanal.
· **PIÈGES À RETENIR** : (a) la part ③ ne montrera RIEN tant que la Materialwirtschaft ne pose pas de date — `rueckgabeBis` est optionnel sur la sortie et rien ne l'écrit aujourd'hui ; ne pas lire « 0 carte » comme une panne. (b) l'id de la carte Rückgabe est un CHOIX de cette fenêtre, `<artikelId>|<baustelle>` (la clef interne de la position, `material/logic.js:2869`, car la position n'a pas d'id) — **accepté par M4 à 18:25Z**. (c) `MaTodoKarten` l.63 faisait `l.offen.map(anforderungKarte)` : avec un 2e paramètre d'options, `map` passait l'INDEX ; l'état est désormais passé explicitement.

---

## DEUX CHOSES À TRANCHER, MESURÉES, QUE JE NE FAIS PAS SANS TOI

### 1. La « limite de débit » de P101 (42) n'a PAS de part dans mon couloir — mesuré

M6 me la liste comme item. Mesure, pas mémoire :
- la limite vit **entièrement dans la migration** `supabase/migrations/20261113433740_a21_teamchat_id_und_drossel.sql` (branche `m4/t42-sql-v2-1114@89d92b94da`) : déclencheur `team_gruppe_a21_garde`, « plus de N envois dans les 60 dernières secondes → **42501** », N = `read_from["chat:teamchat_drossel_max"]` (1…200, sinon 20), le tout sous `chat:teamchat_id_drossel` = « an ». **C'est A.mig / M4 à la pose.**
- mon fichier dit la même chose en clair : `src/modules/chat/gruppen.js:49` — « (edge_drossel_zaehlen). **Le client ne la devine ni ne la compte.** » Ma part client (l'id préfixé, A21) est complète et rendue.
- **le seul reste client, et il n'est PAS à moi** : `src/lib/fehlerKlartext.js:89` traduit TOUT 42501 par la phrase de droit (`rechtSatz(null)`). Sous EIN, un MA bloqué par le débit lirait donc « pas le droit », ce qui est faux et décourageant. Ce fichier est à **a2-droits** (décision 12:12Z, E75 (2)). Je ne l'écris pas (E54 : un fichier = un écrivain). Si tu veux la phrase juste, je t'envoie les lignes et a2-droits les pose.

### 2. L'AUTEUR git de mes 7 commits est faux, et je ne peux pas le réparer

Tu me demandes de vérifier l'auteur. Résultat par commande (`git log <base>..<tête> --format='%h %an <%ae>'`) :
les **7** commits des trois branches neuves (`83792bbf4a` ×5, `98e71b16d2`, `e37822eac1`) portent l'auteur **par défaut du harnais**, pas `M6.RAPPELS <m6.rappels@bus>`.
- Les **MESSAGES** sont propres : la règle dure E64 rend **0** sur les trois branches (sandkasten 5 commits, p71 1, p106 1 pour son item / 8 au-dessus du candidat).
- Je ne réécris pas un commit poussé (ni amend, ni force-push) : c'est le piège n°5 de ma reprise, et un amend a déjà été refusé pour cette raison.
- **Conséquence pour l'ASM** : une cerise garde l'auteur d'origine. Si l'identité doit être propre dans le train, c'est à la pose (cerise puis réécriture de l'auteur par l'assembleuse, ou squash avec un message neutre). **Dis-moi ce que tu veux ; moi, tous mes commits à partir de maintenant portent `-c user.name=M6.RAPPELS -c user.email=m6.rappels@bus`.**

## CE QUI RESTE CHEZ MOI
1. `AUDIT-notifications.md:254` (« m-R1 : PAS EN PROD | jamais écrit ») est **FAUX depuis le 06.11** : le seuil est dans la migration `20261106150200` l.330. M4 me l'a assignée — je la corrige et je te la rends.
2. **L6** : préparation seulement ; le déploiement de l'Edge `push-dispatch` est un geste prod de M6.
3. **LIENS** au gel 41 : mes deux commandes sont prêtes, sur une branche NEUVE tirée du sha du gel, **en dernier**.
4. **La carte `porte-rendu.couloirs.json`** : c'est toi qui l'écris (décision M4 18:25Z) ; dès qu'elle donne C-KOMM à RAPPELS, la porte peut rejouer ①②③④ et l'ASM les ⑤→⑩ (jamais jugés : la porte a été arrêtée volontairement à ⑤, « 1311 bancs sous le piège », plus de 30 min sur un seul vitest).

