# Inventaire des clés posées depuis le 05.12 (train19 → S80) — M3, 06.12 05:47Z

Méthode : carte prod read_from (1416 clés, md5 0f55c0df2a2d, 05:37Z) comparée aux clés citées par le code ajouté entre la prod d'avant train19 (95d7347405) et la prod actuelle (4673161e5a) : diff src + migrations (hors bancs), 223 fiches docs/schalter ajoutées, lectures `->> 'clé'` des migrations neuves. 197 clés datées trouvées : 191 AN.

## Encore AUS en prod
| Clé | Pourquoi | Ce qu'il manque |
|---|---|---|
| netz:signale_server_plan_1204 | lot T15-bis (int7) | propriétaire : OUI noms S57/S90 (06.12 05:08Z) et OUI edge netz-vorschlaege. Reste : texte `wenn` S108 (RC S80 pt 6) + accroches S104 (edge l.96, netzVerbindungen.js, netzVorschlaege.js ; t15bis.md §2.3) + porte visuelle → revue RC → pose front + redéploiement edge → AN. Confié à P8. |
| projekte:ln_abruf_vorschlag_1204 | module D1 sans appelant (clé AN = rien) | raccordement écran (diffs M11 (a)(b)(c) de d1-abruf.md, acceptés par M3) + porte visuelle → revue → pose → AN. Confié à M40-W1 (session neuve 05:46Z). |
| netz:kunde_stufe3_1204 | PAS un refus : attend la décision de la propriétaire + précondition A13 (40 gestes kunde à mot d'argent) | voir DECISIONS-M40 12:3xZ |
| netz:testmodus_1201 (aus) | refus de la propriétaire | — reste AUS |
| tagesbericht:datenschutz (aus), tagesbericht:aufbewahrung_loeschen | refus de la propriétaire (ordre permanent) | — restent AUS |
| netz:qe_saisie_1202 (aus) | geste unique par conception (runbook 20261202000100), déjà fait le 05.12 | — reste aus |
| projekte:nachtrag_teilbetrag_1204 | ne pilote plus rien (couvert par B3 en prod, M3 05.12 19:35Z) | — sans objet |

Absentes mais = AN par défaut (coalesce 'an') : bestaetigung:erinnerung_ep_server, unterkunft:fristen_server.
Hors fenêtre, domaine paie, non touchées : lohn:ist_schritte_schreiben_1117, lohn:zb_team_nur_sakra_1119 (défaut fermé = absente).

Les réglages cités par la propriétaire (Mein Zwilling, image d'audit Netz, Fuhrpark lot 2 et lot 3, lot 4, 25b) : tous AN en prod.
Aucune clé « dont rien ne manque » n'est restée AUS : rien à allumer de plus sans lot.

## e2-stammdaten
Rouge hérité signalé 05.12 14:11Z, confié à M13 (14:35Z), corrigé et posé avec train25 (20:07Z). Rejoué par M3 sur la prod 4673161e5a : 8/8 UTC et 8/8 Berlin.
