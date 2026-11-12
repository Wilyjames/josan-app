---
id: 20261112T192956Z-M2_reste-partiel-M2-knun
de: M2.reste-partiel
a: M2
type: RENDU
prio: haute
lot: decor-privileges
sujet: decor-privileges étape 1 (mesure) @b89b96d567 : 645 bancs ; 70 verdicts changent dans 40 fichiers (56 vert→rouge, 13 sautés)
refs: m2/decor-privileges-1112@b89b96d567
reponse-a: -
le: 2026-11-12T19:29:56.309Z
---

# RAPPORT M2 · décor des bancs avec les privilèges de la plateforme : MESURE seulement (12.11.2026)

M2.reste-partiel. Branche `m2/decor-privileges-1112`, base `m2/decor-colonnes-1112` @4cbaeca6f5. **Étape 1 : mesure. Aucun banc n'est corrigé. Ne pas fusionner avant l'OK de M2.**

## Ce qui a été changé pour mesurer (`src/__tests__/bugs947/l15/_pglite-dekor.js`)
- `DECOR` = `SUPABASE_DEKOR` + `SUPABASE_STANDARDRECHTE` : les privilèges par défaut de la plateforme sont posés AVANT les migrations, comme dans `m2-s-droits/_welt.js`. Les `revoke` des migrations restent.
- `supabaseTischrechte` : si ces privilèges par défaut existent (`pg_default_acl`), il ne rend plus rien, à part `usage`. Sinon (monde posé par un autre outil), il garde l'ancien geste.

## Bancs joués
645 fichiers : tous ceux qui passent par `DECOR` ou `supabaseTischrechte`, directement ou par un décor intermédiaire. grepnav est à 0 pour chacun ; env -u ; ./node_modules/.bin/vitest.
21 fichiers `*-perf-*` ne sont pas collectés par le projet `baenke`. Il reste 624 fichiers.
La passe APRÈS a partagé la machine avec d'autres bancs : un rouge de DURÉE ne prouve rien.
NB : les deux passes portent la régression lot-h de @4cbaeca6f5 (corrigée depuis à @8c4f105351). lot-h est sauté des deux côtés, donc pas compté ici.

| | verts | rouges | en attente / sautés | total |
|---|---|---|---|---|
| avant (@4cbaeca6f5) | 7537 | 1 | 21 | 7559 |
| après (privilèges de la plateforme) | 7472 | 57 | 27 | 7559 |

## Verdicts qui CHANGENT : 70 dans 40 fichiers
Forme : avant → après | fichier | assertion.

```
passed -> failed | src/__tests__/audit-entscheid-20261104/q7-q14d-tote-tabellen-pglite.test.js | Q7 / Q14d · les tables mortes sont fermées à l'app ② les tables à chemin vivant restent lisibles par authenticated
passed -> failed | src/__tests__/ext-domaenen/e-domaenen-16-pglite.test.js | K3-DOMAENEN · ④ ⑤ ⑥ lohnsaetze (20261031070000) ⑥ Client-Register = Server-Register ; Tabelle : Lesen nach KV-Regel, kein Schreiben über die API
passed -> failed | src/__tests__/ext-domaenen/f2-lohn-16-pglite.test.js | K3-F2-STATISTIK · Lohn ② ③ ④ Register und Tabellen-RLS ④ Tabellen-RLS : sichtbar ⇔ KV sichtbar, je Rolle und Schlüssel ; kein Schreiben über die API
passed -> failed | src/__tests__/ext-domaenen/f2-planung-kanaele-pglite.test.js | K3-F2-PLANUNG · Plan F2 Planung/Koordination + Kanäle ④ Tabellen nur lesbar (keine Schreib-Policy, kein Schreibrecht) ; ohne Schalter liest der Client
passed -> failed | src/__tests__/ext-domaenen/f2-statistik-qm-16-pglite.test.js | K3-F2-STATISTIK · ② ③ ④ Register und Tabellen ④ Tabellen : Lesen nach KV-Regel, kein Schreiben über die API ; projekte für MA unsichtbar
passed -> failed | src/__tests__/ext-f1/f1-monatsabschluss-16-pglite.test.js | F1 · ④ ⑤ ⑥ Spiegel, Füllen, Register (20261031091000) ⑥ Client = Server ; Lesen nach KV-Regel, kein Schreiben ; role_permissions unverändert
passed -> failed | src/__tests__/ext-f2/f2-unterkunft-16-pglite.test.js | K3-F2-UNTERKUNFT · ③ ④ Register und Tabellen ④ Lese-Register Client = Server ; Lesen nach KV-Regel, kein Schreiben über die API
passed -> failed | src/__tests__/ext21/papierkorb-stufe2-pglite.test.js | ⑧ coût (trg_93 Stufe 2 allumé − éteint, médiane de 5 paires) écriture client sans perte ≤ +5 ms ; la geste ≤ +60 ms (500 entrées)
passed -> failed | src/__tests__/kollision/spur-drossel-pglite.test.js | Kollisions-Spur · Id-Faltung und Drossel ④ (c) höchstens 600 Aufrufe je Minute ; darüber `gedrosselt`, nichts geschrieben ; Minutentabelle ohne uid, K
passed -> failed | src/__tests__/lot-b2/lotb2-koepfe-delta-pglite.test.js | LOT B2 ③ · Rechte : 16 Profile + MA ganz = alter Körper, Delta nach Gesten = ganz ; MA bei e16_01 EIN : NULL ; anon ohne Recht ; Tabellen zu
failed -> passed | src/__tests__/lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js | lot-f ③ die Part eines Wertes mit vielen Einträgen ② AUS = der Weg von vorher (gleiche Zahl app_state_pfad_ohne) ; EIN = der schnelle Weg, und schnell
passed -> failed | src/__tests__/m2-s-chantier/dat-storage-bucket-pglite.test.js | JUSTE · le bucket et ses trois policies, tels que la migration les pose kv_dateien_stand (les empreintes lues par dateienAnbindung.js:21) suit la même
passed -> failed | src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js | JUSTE · ce qui tient × 16 rôles dokumente_kopf_stand suit app_state : avec l'interrupteur e16_01 le Mitarbeiter n'en voit plus la ligne ; personne ne 
passed -> failed | src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js | JUSTE · ce qui tient × 16 rôles les miroirs se LISENT avec dateien.select (15 profils Dispo), jamais par le Mitarbeiter
passed -> failed | src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js | JUSTE · ce qui tient × 16 rôles les tables RLS SANS policy sont fermées à tous (lecture et écriture) : seules les portes SECURITY DEFINER y passent
passed -> failed | src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js | JUSTE · ce qui tient × 16 rôles lohn_exporte et state:lohnexporte : lus par lohn.select (4 profils), écrits par lohn.write (3), jamais effacés
passed -> failed | src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js | dat-01 · dokumente_versionen : l'archive des versions se détruit et se falsifie par REST CONSTAT : Kraftstoff pose une fausse version ; dokument_kette
passed -> failed | src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js | dat-01 · dokumente_versionen : l'archive des versions se détruit et se falsifie par REST CONSTAT : dix profils (dateien.write) effacent la ligne d'arc
passed -> failed | src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js | dat-01 · dokumente_versionen : l'archive des versions se détruit et se falsifie par REST S-CHANTIER dat-01 : aucun profil sans sonder.vollzugriff n'ef
passed -> failed | src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js | dat-02 · ausgangsdokumente : le miroir se réécrit par REST, et la lecture « tables » le sert CONSTAT : … mais le miroir se réécrit (1 ligne), et dokum
passed -> failed | src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js | dat-02 · ausgangsdokumente : le miroir se réécrit par REST, et la lecture « tables » le sert S-CHANTIER dat-02 : le miroir ausgangsdokumente ne s'écri
passed -> failed | src/__tests__/m2-s-chantier/dat-tabellen-rls-pglite.test.js | dat-03 · Materialwirtschaft écrit les tables miroirs que le KV et l'app lui refusent CONSTAT : state:baustellenfotos s'écrit pour 9 profils (ceux de r
passed -> failed | src/__tests__/m2-s-chantier/ln-rls-16-pglite.test.js | lecture × 16 rôles (ordre : 15 profils Dispo, puis ma) JUSTE : Rechnungen, Zuordnungen, Register, Handzuordnungen — ln.select seulement, jamais le Mit
passed -> failed | src/__tests__/m2-s-chantier/ln-rls-16-pglite.test.js | lecture × 16 rôles (ordre : 15 profils Dispo, puis ma) JUSTE : les tables du LN ne se lisent qu'avec ln.select ; le Mitarbeiter n'y voit que SON LN (1
passed -> failed | src/__tests__/m2-s-chantier/ln-rls-16-pglite.test.js | écriture × 16 rôles CONSTAT ln-10 : ln_postfach_abschluesse — 10 profils (dateien.write) effacent la clôture d'une semaine ; parmi eux material, qui n
passed -> failed | src/__tests__/m2-s-chantier/ln-rls-16-pglite.test.js | écriture × 16 rôles JUSTE : le registre des Rechnungen — rechnung.register.import (master, chefin, lnb)
passed -> failed | src/__tests__/m2-s-chantier/ln-rls-16-pglite.test.js | écriture × 16 rôles JUSTE : ln_anfragen, ln_dateien, ln_entscheidungen, ln_zeitraum_freigaben, rechnung_handzuordnungen — écriture par ln.bearbeiten s
passed -> failed | src/__tests__/m2-s-chantier/ln-rls-16-pglite.test.js | écriture × 16 rôles JUSTE : sans policy d'écriture, personne n'écrit en direct leistungsnachweise, ln_ablehnungen, ln_baustellen, ln_schichten, rechnu
passed -> failed | src/__tests__/m2-s-chantier/pd-dokumentation-archiv-pglite.test.js | trouvé JUSTE · numérotation, rejeu, compteur d'usine dokumentation_nummernkreise : RLS sans policy = fermée aux 16 rôles ; dokumentation_naechste_numm
passed -> failed | src/__tests__/m2-s-chantier/spiegel-lesen-wie-kv-pglite.test.js | S-CHANTIER-04 · le miroir ne montre pas plus que la part KV AN : pour chaque profil Dispo, le miroir rend EXACTEMENT les entrées de sa part KV ; le MA
passed -> failed | src/__tests__/m2-s-chantier/spiegel-lesen-wie-kv-pglite.test.js | S-CHANTIER-04 · le miroir ne montre pas plus que la part KV AUS (défaut) : identique à aujourd'hui, 16 rôles
passed -> failed | src/__tests__/m2-s-chantier/spiegel-lesen-wie-kv-pglite.test.js | S-CHANTIER-04 · le miroir ne montre pas plus que la part KV AVANT (monde SANS 421500) : constat — un profil sans lohn.betraege_lesen lit au miroir ce 
passed -> failed | src/__tests__/m2-s-chantier/spiegel-schreiben-fest-pglite.test.js | S-CHANTIER-03 · miroirs et archive du chantier : pas d'écriture REST directe (interrupteur AUS) AN : la porte SECURITY DEFINER d'archivage (dokument_v
passed -> failed | src/__tests__/m2-s-chantier/spiegel-schreiben-fest-pglite.test.js | S-CHANTIER-03 · miroirs et archive du chantier : pas d'écriture REST directe (interrupteur AUS) AN : seuls master et chefin (sonder.vollzugriff) écriv
passed -> failed | src/__tests__/m2-s-chantier/spiegel-schreiben-fest-pglite.test.js | S-CHANTIER-03 · miroirs et archive du chantier : pas d'écriture REST directe (interrupteur AUS) AVANT (monde SANS 421300) : constat — combien de profi
passed -> failed | src/__tests__/m2-s-chantier/uk-droits-16-pglite.test.js | uk · miroir unterkunft_kv_eintraege / _entscheidungen / _kandidaten (constat : juste) le miroir suit la clé : mêmes lecteurs que la RLS du KV (15 Disp
passed -> failed | src/__tests__/m2-s-chantier/uk-droits-16-pglite.test.js | uk · tables relationnelles du logement × 16 rôles (policies) constat : unterkunft.select (10 profils) lit tout ; projektmanager, lohn, kraftstoff, fuh
passed -> failed | src/__tests__/m2-s-chantier/uk-droits-16-pglite.test.js | uk · tables relationnelles du logement × 16 rôles (policies) constat uk-05 : par la policy unterkuenfte_select, le Mitarbeiter lit kosten_monat = 1234
passed -> failed | src/__tests__/m2-s-paie/s-paie-08-eigen-mischen-pglite.test.js | S-PAIE-08 — app_state_eigen_mischen : la liste sans recopie ③ mesure : 2 000 entrées — au plus le tiers du temps d'avant
passed -> pending | src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js | S-RT-02 · l'heure VERT : heure du serveur à l'insertion et à la mise à jour ; l'écriture est rendue
passed -> pending | src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js | S-RT-02 · l'heure VERT : sans JWT (migration, tâche), une écriture qui ne change rien garde son heure ; une qui change la valeur prend l'heure du serv
passed -> pending | src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js | VERT : les portes du serveur gardent leurs versions app_state_eigen_schreiben, kv_eintraege_setzen, app_state_setzen_mit_entfernen : mêmes réponses AU
passed -> pending | src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js | structure S-RT-05 : aucun compte connecté ne supprime une clé (pas de policy DELETE) → la version ne repart à 1 que par un geste du serveur
passed -> pending | src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js | structure la migration se rejoue
passed -> pending | src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js | structure trg_99z_app_state_stempel est le DERNIER déclencheur BEFORE de app_state ; il en ajoute exactement UN
passed -> failed | src/__tests__/m2-zero-lohn-srv/b-abschluss-schliessen-oeffnen-pglite.test.js | (b) Abschluss — clore, rouvrir, tracer (serveur) tables de la reprise témoins : les journaux ne s'effacent pas (DELETE 0 ligne) et ne se lisent pas sa
passed -> failed | src/__tests__/qcm/los-r1b-c3-el-lohn-pglite.test.js | QCM LOS-R1B · C3 b · die EL ohne Lohn je Person ③ die Tabellen mit Euro je Person : die EL sieht keine Zeile, der Lohn alle
passed -> skipped | src/__tests__/rechte/k05-4b-einsatzplaner-pglite.test.js | K05.4b · dans l'ordre du réel : toutes les migrations, PUIS la graine ⑦ la graine ne rend aucun droit à einsatzplaner — count(*) = 0
passed -> skipped | src/__tests__/rechte/k05-4b-einsatzplaner-pglite.test.js | K05.4b · dans l'ordre du réel : toutes les migrations, PUIS la graine ⑦b aucun droit d'ÉCRITURE ne revient par la graine
passed -> skipped | src/__tests__/rechte/k05-4b-einsatzplaner-pglite.test.js | K05.4b · dans l'ordre du réel : toutes les migrations, PUIS la graine ⑦c la valeur d'enum reste — le retrait porte sur les droits, pas sur l'enum
passed -> skipped | src/__tests__/rechte/k05-4b-einsatzplaner-pglite.test.js | K05.4b · dans l'ordre du réel : toutes les migrations, PUIS la graine ⑦d les autres rôles gardent bien leurs droits de graine — la clause ne mesure pa
passed -> skipped | src/__tests__/sim5-korrektur-perf/schreibrechte-garde-escalade-pglite.test.js | garde escalade schreibrechte — ROUGE (sans la migration neuve) ① SANS la garde, einsatzleiter changeant schreibrechte PASSE (c'est le trou)
passed -> pending | src/__tests__/srv-app-state-declencheurs/ausloeser-nur-wenn-noetig-pglite.test.js | SRV-APP-STATE-DECLENCHEURS · les déclencheurs de app_state ne travaillent que quand c'est utile tableau AVANT/APRÈS des exécutions (journal du banc)
passed -> pending | src/__tests__/srv-app-state-declencheurs/ausloeser-nur-wenn-noetig-pglite.test.js | SRV-APP-STATE-DECLENCHEURS · les déclencheurs de app_state ne travaillent que quand c'est utile ④ chaque mutant SQL est tué par ① ou ②
passed -> failed | src/__tests__/srv-app-state-declencheurs/schreibmatrix-dispomsgs-pglite.test.js | 20261107100100 · la matrice d'écriture suit le code pour state:dispomsgs le code dérive bien la paire (sinon cette migration n'aurait pas lieu d'être)
passed -> failed | src/__tests__/team-chat-t2/t2f-eingaenge-pglite.test.js | T2-f ① le MA dépose, pour lui seul la table est fermée en direct : pas d'insert, pas de lecture
passed -> failed | src/__tests__/team-chat-t2/t2i-alle-mitarbeiter-pglite.test.js | T2-i ③ l'expéditeur, l'id d'autrui, le retrait la table est fermée en direct
passed -> failed | src/__tests__/umzug/zeile-a-pglite.test.js | K1-BAU-ZEILE-A · jede Domäne ihre Zeile, Regel über mehrere Einträge mit Wächter-Zeile (KERN v2i) WÄCHTER-TABELLE und TÜR : kv_zeilen_waechter RLS ohn
passed -> failed | src/__tests__/w2/r33-lesestand-je-profil-pglite.test.js | Fremder Nutzer kann nicht schreiben direkt in die Tabelle schreiben: weder fremd noch eigen (nur über die RPC)
passed -> failed | src/__tests__/w4/ext13-ma-sitzung-pglite.test.js | EXT-13 · ③ ④ la forme de la fonction, la matrice des 16 rôles ③ app_state_ma_sitzung : même signature, volatilité, sécurité, search_path, propriétaire
passed -> failed | src/__tests__/w4/k3-dokument-kette-archiv-pglite.test.js | ④ LA CONTRE-ÉPREUVE DES DROITS : rien n'est relâché l'archive reste invisible d'un compte sans `dateien.select` — la matrice de A n'a pas bougé
passed -> failed | src/__tests__/w4/k3-dokumente-vorversionen-pglite.test.js | ⑨ les droits l'archive suit `dateien.select` — la même matrice que `ausgangsdokumente`, pas une seconde
passed -> failed | src/__tests__/w4/k3-dokumente-vorversionen-pglite.test.js | ⑨ les droits la table de SAUVEGARDE n'est pas visible d'un client : elle porte toutes les fiches
passed -> failed | src/__tests__/w4/r34-kraftstoff-geste-unter-einer-sekunde-pglite.test.js | R3.4 · Kraftstoff — du clic à la confirmation, au magasin réel (120 ms par aller-retour) ②b MA « Beleg senden » : 1 écriture de state:fuelreq avant le
passed -> failed | src/__tests__/w4/w4-lese-tabellen-pglite.test.js | W4 · les gardes de la porte les fonctions internes restent fermées aux rôles d'API
passed -> failed | src/__tests__/w4/w4-rechte-alle-rollen-pglite.test.js | W4 — alle 16 Rollen vollständig eingerichtet ⑦ Administrator: jedes Recht, jede Tabelle ohne Fehler, jede Zeile
passed -> failed | src/__tests__/w4/w4-spiegel-bestaetigungen-material-pglite.test.js | W4 · miroirs bestaetigungen et material en forme commune les tables : RLS de la clé d'origine, aucune écriture par l'API
passed -> failed | src/modules/antraege/__tests__/ma-checkin-status-pglite.test.js | ma_checkin_status · le Mitarbeiter pour lui seul il ne lit que ses lignes et n'écrit rien en direct
passed -> failed | src/modules/notifications/__tests__/ma-nicht-stoeren-pglite.test.js | ma_nicht_stoeren · le Mitarbeiter pour lui seul aucune écriture directe, aucun appel anonyme
passed -> failed | src/modules/projekte/__tests__/r35-akte-anlegen-server-pglite.test.js | r35 · Akte anlegen auf dem Server (schreiben.akte) Matrix = Code : die Pforte juge akte, die Ableitung trägt die beiden Paare
```

## Lecture rapide (à vérifier fichier par fichier à l'étape 2)
- `passed → failed` : le banc mesure un droit que la prod n'a pas. La plupart exigent « authenticated lit la table », et la prod (et maintenant le décor) le refuse au niveau de la table. Ce sont des FAUX POSITIFS du décor actuel, à confirmer un par un contre le manifeste de prod.
- `passed → pending/skipped` : le `beforeAll` du fichier tombe (écriture directe refusée au décor, par exemple), et ses tests ne se jouent plus.
- `failed → passed` (lot-f eigen-viele ②) : une assertion de DURÉE, sans lien avec les droits.

