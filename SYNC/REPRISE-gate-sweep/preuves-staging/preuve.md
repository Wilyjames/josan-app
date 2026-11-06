# Droits du STAGING retirés par l'écran le 05.11.2026 : preuves

STATUT : AUCUNE REMISE JOUÉE. Le clic d'écriture (rechte-rueckgabe sur buero/lohn) a été refusé par le système de permissions de la session, avant de partir. Rien n'a été écrit. Le diff entre avant.json et apres.json est vide (1878 lignes role_permissions, 342 schreiben.*).

## Cible vérifiée
- Copie servie : http://lauf4.staging.localhost:4609 (index-BFaQpXmh, manifeste vérifié par kopie.mjs). PID du serveur que j'ai lancé : 17569.
- Dans index-BFaQpXmh.js, `Fe(hostname)` donne `staging` pour tout hôte qui contient « staging ». Il branche alors `staging:{url:"https://sbiwnyrmfroabvnbjslj.supabase.co"}`. La prod est uvtruhrykxkvjutbzkup.
- Dans le navigateur, la seule clé de session est `sb-sbiwnyrmfroabvnbjslj-auth-token`. Le jeton master a pour iss `https://sbiwnyrmfroabvnbjslj.supabase.co/auth/v1`. Le rechte_setzen de la trace part vers `https://sbiwnyrmfroabvnbjslj.supabase.co/rest/v1/rpc/rechte_setzen`.

## Où vivent les droits
Dans ce build, la case `schreibrecht.<b>.<r>` écrit par `rpc/rechte_setzen` dans la table `role_permissions` (`schreiben.<b>`). La clé KV `app:stammdaten.schreibrechte` vaut `null`. Le relevé lit donc role_permissions, et la matrice de l'UI lue à l'écran donne les mêmes 342 cases cochées (0 écart).

## Fenêtre
« 20:14–20:21 » est l'heure de Berlin (UTC+1). En UTC, c'est 19:14–19:21. Les zips de traces sont horodatés 20:14:41 / 20:17:55 / 20:21:27 +0100.

## Les trois entrées retirées dans la fenêtre (journal verlauf_seite, domaene=stammdaten)
1. `{"server_id": 75260, "id": "2ab90cb2-7227-4a17-a4d9-6cfeadb8845c", "ts": "2026-11-05T19:14:16.206504+00:00", "akteur": "p-rolle-master@josan-test.invalid", "aktion": "schreibrechte_geaendert", "bereich": "anschlaege", "vorher": "master, chefin, teamleiter, einsatzleiter, verwaltung, material, unterkunft, projektmanager", "nachher": "master, chefin, teamleiter, einsatzleiter, verwaltung, material, unterkunft"}`
   Trace 2026-11-26_master_rechte-entzug_anschlaege_projektmanager_kontrolle--p-rolle-master.zip, à 2026-11-05T19:14:14.631Z : POST rpc/rechte_setzen, corps `{"p_aenderungen":[{"rolle":"projektmanager","recht":"schreiben.anschlaege","an":false}]}`, réponse 200 `{"geaendert": 1}`.
2. `{"server_id": 75263, "id": "f807e37a-8590-4983-8f9f-359ab6927d9a", "ts": "2026-11-05T19:14:52.201515+00:00", "bereich": "buero", "vorher": "master, chefin, teamleiter, lohn", "nachher": "master, chefin, teamleiter"}`
   Trace 2026-11-26_master_rechte-entzug_buero_lohn_kontrolle--p-rolle-master.zip, à 2026-11-05T19:14:51.027Z : corps `{"p_aenderungen":[{"rolle":"lohn","recht":"schreiben.buero","an":false}]}`, réponse 200 `{"geaendert": 1}`.
3. `{"server_id": 75266, "id": "652b20b6-b993-4c43-b710-82f627bf992e", "ts": "2026-11-05T19:21:04.437992+00:00", "bereich": "entscheidung_vorschlag", "vorher": "master, chefin, teamleiter, statistiker", "nachher": "master, chefin, teamleiter"}`
   Pas de trace master (seul le zip du lecteur statistiker existe). La preuve est le journal, plus la ligne BEWEIS (/root/wt-gs/docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-2026-11-26.jsonl) à 2026-11-05T19:21:27.965Z : FAIL rechte-entzug|entscheidung_vorschlag|statistiker, avec 1 POST rpc/rechte_setzen.

État actuel de chacune : exactement le `nachher` (le rôle manque). L'état d'avant 19:14 UTC est exactement le `vorher`, c'est-à-dire ce rôle en plus.

## La « 4e » entrée : inexistante
- Dans le BEWEIS de ce run, seuls trois gestes de la fenêtre portent un rechte_setzen. `rechte-entzug|lohn_export|lohn` (19:21:32Z) est BLOCKED avec « le clic n'aboutit pas en 15000 ms » et 0 rechte_setzen. `rechte-entzug|sakra|teamleiter` (19:21:32Z) est BLOCKED avec « Target crashed » et 0 rechte_setzen.
- Parmi les 163 zips de traces, seuls les deux zips master cités plus haut contiennent rpc/rechte_setzen.
- Aujourd'hui, lohn_export a toujours lohn et sakra a toujours teamleiter.
- Il n'y a donc pas de 4e retrait dans la fenêtre. Rien à rendre.

## Autres retraits par l'écran (autres heures)
Le 05.11, entre 05:19 et 07:47 UTC, le compte master a retiré 23 droits (journal server_id 72279 à 72369) : anschlaege/projektmanager, buero/lohn, entscheidung_vorschlag/statistiker, lohn_export/lohn, sakra/teamleiter, entscheidung/teamleiter, urlaubkonto/verwaltung, ziele/teamleiter, akte/lnb, erloes_zuordnung/statistiker, notation/einsatzleiter, plan/einsatzleiter, projekte/projektmanager, abwesenheit/verwaltung, antraege/einsatzleiter, fahrgemeinschaft/fahrgemeinschaft, fuhrpark/fuhrpark, kosten/statistiker, ln/lnb, lohn_abzuege/lohn, material/material, meldungen/einsatzleiter, verlauf/teamleiter.
Aujourd'hui, les 20 autres sont revenus à leur `vorher` (état actuel = vorher). Les trois premiers ont été remis puis retirés de nouveau à 19:14–19:21. Aucune remise n'apparaît au journal : elles ont été faites hors de l'app. Le BEWEIS montre tous les rechte-rueckgabe du matin à BLOCKED. Il ne reste aucun autre retrait non rendu. Les runs de 23:29Z et 00:07Z n'ont rien écrit (browser closed, 0 rechte_setzen).

## Geste préparé, non joué
Script : /tmp/claude-0/-home-user-josan-app/fc4360aa-4cb7-5699-b732-380b61a839c3/scratchpad/rueckgabe.mjs. Il suit la fiche rz-rechte-schreibrecht-setzen : geh stamm, warte stammdaten.schreibrechte, lies zelle zustand unchecked, puis klick. Il bloque toute écriture avant le clic et tout hôte autre que le staging.
Une lecture à blanc (`--nur-lesen`) est passée : `schreibrecht.buero.lohn` est `{"checked":false,"disabled":false}`, sur 855 cases.
