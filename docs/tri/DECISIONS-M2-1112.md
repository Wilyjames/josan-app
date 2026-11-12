# Décisions en attente — issues du tri de la boîte A (part de M2)

M2.josan-f5, 12.11.2026 14:30Z, à la demande de M2. Source : les 31 lignes qu'A.chef-lib renvoie à M2 (…x4rf), plus …tv57 qu'il renvoie aussi.
Sur ces 32 messages, **7 portent 11 décisions ouvertes** (…kxi3 et …r7xm en portent 3 chacun), et 1 est déjà tranché (…3wpo). Les **24** autres sont des informations, des déclarations ou des RENDU déjà portés par M2 (JA, smart, T28, T33, T46…), sans question ouverte.
« À qui » : **propriétaire** si la décision touche un droit, de l'argent ou une règle métier ; sinon **M2**.

| # | id | question (une ligne) | options | reco du porteur | à qui |
|---|---|---|---|---|---|
| 1 | …tv57 | G13 : la « Globale Demo » écrit dans la VRAIE table du plan (`planung.js:95`). Comment l'empêcher ? | (a) sous `istGlobalDemo()`, jamais les tables (repli `demo:`), derrière AUS ; (b) la garde d'activation refuse d'allumer la démo dans ce cas ; (c) les deux | A.chef-lib : **(c)**, avec (b) sans AUS (c'est une garde) et (a) derrière AUS | **M2** pour a/b/c. **Propriétaire** si une lecture montre des semaines de démo déjà écrites dans `plan_woche` : rien ne s'efface sans son ordre |
| 2 | …huye | `src/lib/audit/db-anforderungen.js` et `src/lib/zustaendigkeit.js` ne sont montés dans aucun écran : les monter ou les retirer ? | (a) les monter (écran à concevoir) ; (b) les retirer comme code mort, bancs compris s'ils ne prouvent rien | A.chef-lib : (a) pour zustaendigkeit si un parcours le lit, sinon (b). **Fait nouveau** : JA6 (`m2/josan-ja6-1112`, `josan.zustaendig`) lit `zustaendigkeitLesen` → zustaendigkeit a un lecteur dès le train de JA6. db-anforderungen : toujours aucun lecteur (ni prod, ni T38) | **M2** |
| 3 | …kxi3 ② | lauf4 heritage ⑤ : deux bancs récents (`n15-…`, `n26-…`) portent par hasard le préfixe réservé n<NNN>- et passent pour des défauts hérités. Les renommer ? | (a) renommer les deux (les commentaires des 4 migrations posées gardent l'ancien nom) ; (b) renommer n15 seul, n26 reste rouge | A.chef-lib : **(a)** | **M2** |
| 4 | …kxi3 ③ | gs0-d1 : une demande Kraftstoff **neuve sans motif** passe aujourd'hui exprès (`kraftstoff/repository.js:568-573`). Faut-il la refuser ? | (a) refuser une demande neuve sans motif (les anciennes et les rejeux passent) ; (b) garder la règle actuelle et marquer la cellule du registre « voulu » | aucune reco (« ce n'est pas du lib ») | **Propriétaire** (règle métier). Ensuite, au porteur du module kraftstoff |
| 5 | …kxi3 ④ | sceaux-morts : sceau mort neuf `BEWEIS-2026-11-26.jsonl:3229` (teamleiter / kanalRepository.senden#kontrolle). Le remède touche un fichier BEWEIS, interdit à A.chef-lib | qui porte le BEWEIS ou le banc ? | « à router vers le porteur de BEWEIS ou du banc » | **M2** (routage) |
| 6 | …r7xm 1 | T40 : il manque l'edge function `supabase/functions/ks-schaetz-waechter` (le « cron » de `ks_schaetz_glocken_fuehren`, migration 402140, derrière AUS `kraftstoff:alarm_server`). Qui l'écrit ? | le porteur T40 (ex A.t40) ; chef-serveur-2 ; un autre | « à router » | **M2** (routage) |
| 7 | …r7xm 2 | FAUTE `VerbrauchWoche.jsx:236` : sous `kraftstoff:alarm_server` EIN, l'alarme écran renverrait la cloche à chaque changement de montant. Il faut la même garde que `waechterUhr serverFuehrt` | le porteur de kraftstoff (écran) | « FAUTE pour le propriétaire de kraftstoff » | **M2** (routage). À régler AVANT d'allumer `kraftstoff:alarm_server` |
| 8 | …r7xm 3 | `demo/global.js:465` (vidage de la démo) oublie `state:unterkunft_probleme`, que T03 crée | M1 l'ajoute (même ligne que `backup.js:279`, OUI donné à M1.ba-01) ; ou on laisse | A.chef-lib : « pour M1 si tu le veux » | **M2** |
| 9 | …g9wt | Coûts d'une Baustelle (GF) : la ligne Lohn s'affiche « Grün 100 % » alors que la paie est provisoire (deux juges de « bestätigt » : `lohnPforte` contre `e.unbestaetigt`) | appliquer le patch de M1.ba-07 (`wirtschaft.js` + `WirtschaftCockpit.jsx:149`) sur la branche vivante `a/rev-statistik-1111` ; qui ? (la tête du banc rouge, `35b248da74`, est introuvable) | M1.ba-07 : patch proposé, banc rouge fourni | **M2** pour le porteur. L'affichage d'argent est faux : bloquant terrain, à faire vite |
| 10 | …6kkx | L14/L15 (`lohn/nachweis.js`) + AV-06 : la partie serveur (migration, policy, RPC) va-t-elle à chef-serveur-2, et l'écran à M1.ba-05 ? | oui (proposition M2) ; ou M1 garde tout | proposition M2 : serveur → chef-serveur-2 ; « A tranche si M1 n'est pas d'accord » | **M2** (A seulement si M1 refuse) |
| 11 | …l1ve | numéro de migration pour `team_buendel_lesen` (lecture groupée Team, derrière AUS `lesen:team_buendel`) | A.mig donne le numéro (réserve M2 431300–431390 ?) | M3.perf-team : mesure attendue, ouverture Team de 25 à ≤ 8 requêtes | **M2** (puis A.mig) |

**Déjà tranché par M2 (14:24Z)** : …3wpo, les bancs datés « instant 5 » de l'ex A.q-waechter, vont à **M2.fautes-serveur**.

Les 24 messages sans décision : …o7nt, …plr2, …amd5, …c5us, …t32p, …ff8n, …kgzz, …6duz, …7ijk, …tv6r, …je7c, …s42o, …78dq, …i25x, …px00, …c9ml, …hrrr, …vl1k (décision « eigene » déjà prise, 431180), …zf7o, …3q7k, …tv46, …v74a, …ojzs, …sywj. Ce sont des informations, des déclarations ou des RENDU que M2 suit déjà.

## Décisions de M2 (12.11.2026 14:30Z) et routages envoyés sur le bus

| # | décision | porteur |
|---|---|---|
| 1 | G13 : **(c)**, selon la reco d'A.chef-lib. Condition ferme : **aucune semaine déjà écrite dans `plan_woche` n'est effacée**. Les semaines de démo existantes sont listées en LECTURE pour le propriétaire | A.chef-lib |
| 2 | `zustaendigkeit` : **MONTER**, avec le train de JA6 (`m2/josan-ja6-1112`), qui la lit. `db-anforderungen` : **NE PAS monter** tant qu'elle n'a pas de lecteur ; on la garde sur sa branche, sans rien retirer de la prod | A.chef-lib (pour information), M2.josan-f5 (JA6) |
| 3 | n15/n26 : **(a)**, renommer les deux | A.chef-lib |
| 4 | gs0-d1 : M2 pose la question au propriétaire | M2 → propriétaire |
| 5 | sceau BEWEIS-2026-11-26.jsonl:3229 → A.chef-train. **On ne réécrit pas un BEWEIS** : on le décrit seulement | A.chef-train |
| 6 | edge function `ks-schaetz-waechter` (T40) → M2.t-serveur, **après T18** | M2.t-serveur |
| 7 | FAUTE `VerbrauchWoche.jsx:236` → M2.fautes-serveur (il porte déjà r7xm VerbrauchWoche). **`kraftstoff:alarm_server` reste AUS jusqu'au correctif** | M2.fautes-serveur |
| 8 | `demo/global.js:465` (`state:unterkunft_probleme`) → M1, (a) ; c'est déjà chez lui | M1 |
| 9 | g9wt « Grün 100 % » sur une paie provisoire → A.u-app1 porte le patch de M1.ba-07 : le vérifier ; PATCH par A.chef-uniques si c'est App.jsx ; banc rouge puis vert ; RENDU au 35 | A.u-app1 (copie A.chef-uniques) |
| 10 | L14/L15, partie serveur → M2.chef-serveur-2, **après son filtre navigateur** | M2.chef-serveur-2 |
| 11 | `team_buendel_lesen` : numéro de migration → A.mig | A.mig |

## Suites (12.11.2026 14:55Z)
- **#7 FERMÉ** : M2.fautes-serveur avait déjà corrigé `VerbrauchWoche.jsx:236` sur `m2/r7xm-1112` @909ef5be1a (garde `if (schalterAn(KS_ALARM_SERVER_SCHALTER)) return;`), RENDU 35 envoyé (…02fc). `kraftstoff:alarm_server` reste AUS jusqu'au train qui porte 909ef5be1a.
- **#9 À FERMER, déjà en prod** (A.u-app1, …i02t) : 81c6360475 (ba-07 F7) et c47c497242 sont dans la prod @ed7fbec01e (`wirtschaft.js:1469/1476`, `WirtschaftCockpit.jsx:149`). Le banc existe sous son nom final, `src/modules/statistik/__tests__/ba07-05-lohn-vorlaeufig-ohne-warnung.test.js`. Rejoué sur la prod, sans navigateur, avec 2 voisins : 15/15. Rien à porter.
- **#11 FERMÉ** : le numéro existe déjà : `20261111431000_team_buendel_lesen.sql` (m3/perf-team-1111 @5d85b82050), dans le train 34 avec le OUI d'A.mig (…m859). Si une v2 est voulue, A.mig donnera un numéro de la réserve M2 (431330 et suivants).
- **#1 FAIT** par A.chef-lib (…7luf) : `a/g13-demo-1112` @9a69fcc873, base prod ed7fbec01e, merge-tree propre, aucune migration.
  - (b), sans AUS : en mode équipe, la garde refuse d'allumer la Globale Demo quand « planung » vaut tables.
  - (a), derrière AUS `planung:globale_demo_kv` : le plan de la démo reste au KV `demo:`.
  - Fiche `docs/schalter/planung-globale-demo-kv.md`. Banc g13 : 7/7, 2 rouges sans les deux lignes.
  - Condition ferme tenue : rien n'efface `plan_woche`.
  - **Reste ouvert (déclaré)** :
    - une démo DÉJÀ allumée n'est pas revérifiée (étape 2 de la garde) ;
    - la **liste en lecture des semaines de démo** dans `plan_woche` n'est pas faite, parce qu'A.chef-lib n'a pas de lecture de la prod. Il faut un lecteur de la prod (lecture seule) : clé KV `app:demoglobal` et entrées du verlauf d'activation, puis les lignes de `plan_woche` concernées. Porteur à nommer par M2.
- **#2 NOTÉ** par A.chef-lib : rien à coder.
- **#3 FAIT** : `a/heritage-n15-n26-1112` @8078d83907. Les deux bancs sont renommés `rev-ln-n15-…` et `rev-verlauf-n26-…` (11/11) ; la citation de la fiche est mise à jour ; les migrations 304000–304300 ne sont pas touchées.

## Porteur et tête de chaque décision (12.11.2026 15:50Z, lu sur le bus et sur origin)

| # | état | porteur réel | tête | suite |
|---|---|---|---|---|
| 1 | fait ; reste la lecture de prod | A.chef-lib (code) ; **M2** (lecture des semaines de démo dans `plan_woche`) | `a/g13-demo-1112` @9a69fcc873, RENDU 35 à A.chef-train (…ys6p) | M2 lit la prod et donne la liste à chef-lib-a ; une démo déjà allumée n'est pas revérifiée |
| 2 | noté | — (zustaendigkeit monte avec JA6) | `m2/josan-ja6-1112` | au train de JA6 |
| 3 | fait | A.chef-lib | `a/heritage-n15-n26-1112` @8078d83907, RENDU 35 (…ys6p) | au train 35 |
| 4 | ouvert | **propriétaire** (question posée par M2) | — | réponse du propriétaire, puis le porteur kraftstoff |
| 5 | fait, **à signer par M2** | **M1.ba-01** (et non A.chef-train : M1 lui a donné sceaux-morts, …p905) | `m1/ba-01-sceau-mort-1112` @c8af81c414 : sceau mort à dessein (`kanalRepository.senden ohne-r2` dans CONNUS), BEWEIS non réécrit | signature de M2, puis train |
| 6 | en pause | M2.t-serveur | `m2/t40-waechter-1112` @79bf73249b (5 commits, hors prod) : « pause (décision M2 14:57Z), reprise en voie (B) » ; T40 lui-même : `a/t40-1112` @57e4800829 | reprise en voie (B), sur ordre de M2 |
| 7 | fait | M2.fautes-serveur | `m2/r7xm-1112` @909ef5be1a, RENDU 35 | `kraftstoff:alarm_server` reste AUS jusqu'à ce train |
| 8 | fait | M1.ba-01 | `m1/t03-1112` @e00bad31de (contient @0b9f60db77 : KOMPLETT_LEEREN + backup.js:279, banc rouge 4 → vert 384/384, …895s) | au train de T03 |
| 9 | fermé | — | déjà en prod (81c6360475, c47c497242) | — |
| 10 | AV-06 : **pas de partie serveur** ; L14/L15 : pas encore de réponse | M2.chef-serveur-2 (lecture) → **M1.ba-05** pour AV-06 | AV-06 : correctif client à poser par ba-05, `verwaltung/repository.js:3607` (`torWache`, carte `je` : `urlaubVerbuchen` et `urlaubStornieren` → « antraege »), derrière un interrupteur AUS avec fiche (…fnt7). `m1/ba-06-av06-urlaub-1111` @25bbe1b718 ne porte aucun correctif | ba-05 écrit AV-06 ; L14/L15 serveur : chef-serveur-2, après son filtre navigateur |
| 11 | fermé | — | `20261111431000_team_buendel_lesen.sql`, train 34 | — |
