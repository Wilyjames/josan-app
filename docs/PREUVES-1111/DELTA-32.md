# DELTA TRAIN 32a (prod @3ec56f562) — rejeu par M2.chef-preuves, 11.11 14:20–14:45Z

Fautes non prouvées au 31 (liste origin/m2/v18-1111:docs/PREUVES-1111/DELTA-31.md, verdicts « pas dans ce train » et « ROUVERTE ») qui ont un banc vitest. Chaque banc joué seul : `TMPDIR=/tmp/b32 BANK_TMP=/tmp/b32 TZ=Europe/Berlin npx vitest run <banc>` sur un worktree détaché de 3ec56f562. Banc copié tel quel depuis m2/vNN-1111 ou a/parcours-NNN-1111 s'il n'est pas dans l'arbre (aides p029-_bank.mjs, p055-_quelle.js copiées aussi).
Règle : tous verts → PROUVÉE. Rouge et correctif annulé (revert de fusion encore actif) ou hors de l'arbre → reste PAS DANS CE TRAIN. Rouge et correctif vivant → déjà ROUVERTE au 31, ou hash = tête de wagon/d'assemblage (pas le correctif) → reste PAS DANS CE TRAIN.
Sortis au 32 (SORT) : rev-rechte, lot-d, s-realtime, rev-fuhrpark, rev-verlauf. Hash « inconnu » = absent de l'histoire de 3ec56f562 = hors.

| fenêtre | parcours | faute | verdict 32 | codes nus | correctifs (état dans 3ec56f562) | bancs |
|---|---|---|---|---|---|---|
| v02 | 007 | P007-3 | **PROUVÉE** | 0 | 35a2d2ba88:vivant | p007-team-ma-browser.rouge.test.js |
| v02 | 009 | P009-07 | reste PAS DANS CE TRAIN | 1 | 24cf919747:ANNULE 815197314a:ANNULE | p009-protokoll-fuehrerschein-selbst.rouge.test.jsx |
| v03 | 012 | P012-1 | **PROUVÉE** | 0 | 4dc56eb90b:ANNULE 26d9fa1e88:ANNULE | p012-1-re-knoepfe-ohne-ln-recht.rouge.test.jsx |
| v03 | 013 | P013-F6 | **PROUVÉE** | 0 | 441107267b:ANNULE | p013-f6-banc-welt-lundi-pglite.rouge.test.js |
| v04 | 019 | P019-F3 | **PROUVÉE** | 0 | 37d6294bc6:ANNULE 415dd8af30:ANNULE | p019-uk-entscheidung-vergangener-einsatz.rouge.test.js |
| v04 | 019 | P019-F4 | **PROUVÉE** | 0 | 29cb3c9065:ANNULE 37d6294bc6:ANNULE 948f75ba94:ANNULE | p019-uk-zuordnung-anlegen-nur-lesen.rouge.test.jsx |
| v06 | 027 | P027-2 | **PROUVÉE** | 0 | fa1c5e3c86:ANNULE 37d6294bc6:ANNULE | d1-glocken-datum-deutsch.test.js |
| v06 | 029 | P029-1 | **PROUVÉE** | 0 | 37d6294bc6:ANNULE 6abddf8fdc:ANNULE ddcb0478e3:ANNULE | p029-uk-vertrag-ende-vor-beginn.rouge.test.js |
| v06 | 029 | P029-2 | **PROUVÉE** | 0 | b2b731172b:ANNULE | p029-uk-miete-vor-vertragsbeginn.rouge.test.js |
| v06 | 029 | P029-4 | reste PAS DANS CE TRAIN | 1 | 4944c9e010:ANNULE | p029-fz-adac-abgelaufen.rouge.test.js |
| v06 | 029 | P029-5 | **PROUVÉE** | 0 | c07813c99a:ANNULE | p029-uk-karte-format.rouge.test.js |
| v07 | 031 | F7 | **PROUVÉE** | 0 | 441107267b:ANNULE | p031-welt-wochen-winterzeit.rouge.test.js |
| v07 | 032 | P032-4 | **PROUVÉE** | 0 | 785708d590:ANNULE 80f1499b6b:ANNULE | p032-4-ohne-ln-zwei-zahlen.rouge.test.js |
| v10 | 049 | F1 | **PROUVÉE** | 0 | 37d6294bc6:ANNULE ddcb0478e3:ANNULE | p049-f1-maison-sans-bail-impossible.rouge.test.js |
| v10 | 049 | F3 | **PROUVÉE** | 0 | 89cb0db356:ANNULE 37d6294bc6:ANNULE | p049-f3-vertrag-datum-deutsch.rouge.test.js |
| v10 | 050 | F6 | reste PAS DANS CE TRAIN | 1 | bb5dde618c:vivant 8308b9e68d:ANNULE 2af3435417:ANNULE | p050-verlauf-csv-person-nur-mail.rouge.test.js |
| v11 | 053 | P053-1 | rouge, correctif vivant (voir note) | 1 | 8429f3f0c2:vivant | p053-abzug-vorschlag-vor-monatsschluss.rouge.test.js |
| v11 | 054 | 054-1 | rouge, correctif vivant (voir note) | 1 | 8429f3f0c2:vivant | p054-lupe-material-gesperrt.rouge.test.js |
| v11 | 055 | F4 | **PROUVÉE** | 0 | 3a9776d902:ANNULE 1a7c31dcf5:ANNULE | p055-04-zwei-fenster-vorschuss.rouge.test.js |
| v11 | 055 | F5 | **PROUVÉE** | 0 | b95cab55c1:ANNULE b38422ec7a:ANNULE 1a7c31dcf5:ANNULE | p055-05-vorschuss-frage-papierkorb.rouge.test.js |
| v12 | 056 | 056-2 | rouge, correctif vivant (voir note) | 1 | 992228966b:vivant | p056-2-umsortieren-versteckt.rouge.test.js |
| v12 | 057 | P057-3 | **PROUVÉE** | 0 | 15b755d165:ANNULE f6f03a339b:ANNULE 81237a0a5d:ANNULE 8429f3f0c2:vivant | p057-glocke-hinweis-erinnerung.rouge.test.js |
| v12 | 058 | 058-3 | **PROUVÉE** | 0 | 9d7684a035:vivant | p058-3-schwere-punkte-singular.rouge.test.jsx |
| v12 | 059 | P059-2 | **PROUVÉE** | 0 | 9d7684a035:vivant | p059-2-grundlohn-negativ.rouge.test.js |
| v12 | 059 | P059-5 | **PROUVÉE** | 0 | 9d7684a035:vivant | p059-5-wochenstunden-ueber-168.test.jsx |
| v13 | 062 | P062-1 | **PROUVÉE** | 0 | c4d6b8daa:ANNULE 26d9fa1e88:ANNULE | p062-ln-zwei-tabs-entscheidung.rouge.test.js |
| v13 | 062 | P062-4 | **PROUVÉE** | 0 | 7aefdbc57:ANNULE | p062-4-entscheidung-laeuft.test.js |
| v13 | 062 | P062-6 | **PROUVÉE** | 0 | 6b1345654:ANNULE | p062-6-7-karte-und-badge.test.js |
| v13 | 062 | P062-8 | **PROUVÉE** | 0 | 88e29664c:ANNULE | p062-ln-team-doppelter-name.rouge.test.js |
| v13 | 065 | G1 | **PROUVÉE** | 0 | 0bc7135ba:ANNULE | p065-g1-vorschuss-glocke-bleibt-nach-entscheidung.rouge.test.js |
| v13 | 065 | G2 | **PROUVÉE** | 0 | 8338f431b:ANNULE | p065-g2-entscheid-text-rohe-rolle-und-datum.rouge.test.js |
| v13 | 065 | G3 | **PROUVÉE** | 0 | b38422ec7:ANNULE | p065-g3-vorschuss-genehmigen-mit-papierkorb.rouge.test.jsx |
| v14 | 069 | P069-01 | reste PAS DANS CE TRAIN | 1 | 445d557cd4:ANNULE bb5dde618c:vivant | p069-effizienz-bestand-berlin.rouge.test.js |
| v14 | 069 | P069-02 | reste PAS DANS CE TRAIN | 1 | fa3f38648e:ANNULE 48c9087593:ANNULE | p069-fuehrerschein-gf-recht.rouge.test.js |
| v14 | 069 | P069-03 | **PROUVÉE** | 0 | 37d6294bc6:ANNULE f1cda8e2f2:ANNULE 3c3f086475:ANNULE | p069-unterkunft-vertrag-verkehrt.rouge.test.js |
| v14 | 069 | P069-09 | reste PAS DANS CE TRAIN | 1 | 523f17aa01:ANNULE | p069-fahrzeug-zwei-tabs.rouge.test.js |
| v14 | 069 | P069-10 | **PROUVÉE** | 0 | 37d6294bc6:ANNULE c71c8242f1:ANNULE | p069-unterkunft-km-komma.rouge.test.jsx |
| v14 | 070 | P070-03 | reste PAS DANS CE TRAIN | 1 | bb5dde618c:vivant b6384e988c:ANNULE 2af3435417:ANNULE | p070-03-rev-verlauf-bereich-namen.rouge.test.js |
| v14 | 070 | P070-11 | reste PAS DANS CE TRAIN | 1 | 055e3951d5:ANNULE 0f8b522273:ANNULE | p070-11-verlauf-null-plus.rouge.test.js |
| v15 | 072 | P072-1 | **PROUVÉE** | 0 | b9b46dad1c:ANNULE 26d9fa1e88:ANNULE | p072-qm-ln-selbst-hochladen-waise.rouge.test.jsx |
| v15 | 072 | P072-D2 | **PROUVÉE** | 0 | 5aeb54cb3d:ANNULE | p072-d2-refus-am-klick.test.jsx |
| v15 | 073 | P073-F4 | rouge, correctif vivant (voir note) | 1 | 105160ba19:vivant ed856919e:vivant | p073-4-qm-beleg-erinnern-inert.rouge.test.jsx |
| v16 | 079 | P079-03 | **PROUVÉE** | 0 | 37d6294bc6:ANNULE 415dd8af30:ANNULE | p079-uk-entscheidung-alte-tage.rouge.test.js |
| v16 | 079 | P079-04 | **PROUVÉE** | 0 | 37d6294bc6:ANNULE 948f75ba94:ANNULE | p079-uk-zuordnung-nur-lesen.rouge.test.jsx |
| v18 | 086 | 086-1 | rouge, correctif vivant (voir note) | 1 | 11b5610b5d:vivant | lage-dokument-auffaelligkeit-browser.rouge.test.js |
| v18 | 087 | P087-F2 | rouge, correctif vivant (voir note) | 1 | d57a246b18:inconnu a8927acd0e:inconnu | gruppe-zu-lang.rouge.test.js |
| v18 | 087 | P087-F3 | rouge, correctif vivant (voir note) | 1 | 80350c8c18:inconnu d57a246b18:inconnu | alle-zu-lang.rouge.test.js |
| v18 | 087 | P087-F4 | **PROUVÉE** | 0 | 15b755d165:ANNULE | glocke-hinweis-erinnerung.rouge.test.js |
| v18 | 087 | P087-F6 | **PROUVÉE** | 0 | 81237a0a5d:ANNULE e8d1247263:ANNULE | glocke-hinweis-baustelle.rouge.test.js |
| v18 | 091 | P091-4 | **PROUVÉE** | 0 | f16130df58:inconnu | plan-uhrzeit-feld-karte-lohn.rouge.test.js |
| v18 | 092 | P092-3 | **PROUVÉE** | 0 | 26d9fa1e88:ANNULE b9b46dad1c:ANNULE | ln-upload-ersetzt-geprueft.rouge.test.js |
| v18 | 094 | P094-03 | rouge, correctif vivant (voir note) | 1 | b4ce052e16:inconnu | p094-03-transfer-komma-browser.rouge.test.js |
| v18 | 094 | P094-04 | rouge, correctif vivant (voir note) | 1 | b4ce052e16:inconnu | p094-04-geloeschter-artikel-kehrt-zurueck.rouge.test.js |
| v18 | 094 | P094-05 | rouge, correctif vivant (voir note) | 1 | b4ce052e16:inconnu | p094-05-rueckgabe-baustelle-komma-browser.rouge.test.js |
| v18 | 095 | P095-F1 | rouge, correctif vivant (voir note) | 1 | 13ea8ecf1a:inconnu ca80a9bc2a:inconnu | f1-au-fehlt-sperrt-entscheidung.rouge.test.js |
| v18 | 095 | P095-F2 | **PROUVÉE** | 0 | dfebfe9223:vivant | f2-nachricht-geht-bei-kollision-verloren.rouge.test.js |
| v18 | 095 | P095-F3 | rouge, correctif vivant (voir note) | 1 | 9965a220de:inconnu | f5-genehmigen-mit-papierkorb.rouge.test.js |
| v18 | 095 | P095-F4 | rouge, correctif vivant (voir note) | 1 | d53555c3dc:inconnu | f6-ablehnen-datum-roh.rouge.test.js |
| v18 | 096 | P096-01 | **PROUVÉE** | 0 | aaef9eff7:vivant | p096-01-bearbeiten-behaelt-pruefung.rouge.test.js |
| v18 | 096 | P096-02 | **PROUVÉE** | 0 | 24ba542a1:vivant | p096-02-nachweis-uebernehmen-schirm-stumm.rouge.test.jsx |
| v18 | 096 | P096-03 | **PROUVÉE** | 0 | 0fc35729b:vivant | p096-03-anforderung-ohne-dokumentname.rouge.test.js |
| v18 | 096 | P096-04 | **PROUVÉE** | 0 | 8310ecf95:vivant | p096-04-teil-wettlauf-verwaltung-verhalten.rouge.test.js |
| v18 | 097 | P097-1 | rouge, correctif vivant (voir note) | 1 | a8927acd:inconnu 251f01348d:inconnu | team-chat-geste.rouge.test.js |
| v18 | 097 | P097-2 | reste PAS DANS CE TRAIN | 1 |  | team-chat-geste.rouge.test.js |
| v18 | 097 | P097-4 | **PROUVÉE** | 0 | 9ec5f90230:ANNULE | glocke-master-doppelt.rouge.test.js |
| v18 | 097 | P097-5 | rouge, correctif vivant (voir note) | 1 | 251f01348d:inconnu a8927acd0e:inconnu | team-chat-geste.rouge.test.js |
| v18 | 098 | P098-1 | **PROUVÉE** | 0 | 762f61378:vivant | stundenlohn-negativ.rouge.test.js |
| v18 | 098 | P098-4 | rouge, correctif vivant (voir note) | 1 | 970706d35:inconnu | kostenmodell-verteilung-anzeige.rouge.test.jsx |
| v18 | 098 | P098-6 | **PROUVÉE** | 0 | 0fe48b43f:vivant | pruefassistent-einzahl.rouge.test.jsx |
| v18 | 098 | P098-7 | rouge, correctif vivant (voir note) | 1 | b566f39087:vivant 970706d35:inconnu | kostenmodell-freie-kategorie-platzhalter.rouge.test.jsx |
| v18 | 098 | P098-8 | rouge, correctif vivant (voir note) | 1 | b566f39087:vivant 970706d35:inconnu | kostenmodell-betrag-deutsch.rouge.test.js |
| v18 | 099 | P099-02 | reste PAS DANS CE TRAIN | 1 | 24cf91974:ANNULE b7a165134c:ANNULE | fuehrerschein-formular-telefon.rouge.test.js |
| v18 | 099 | P099-05 | reste PAS DANS CE TRAIN | 1 | 24cf919747:ANNULE b7a165134c:ANNULE | kennzeichen-doppelt.rouge.test.js |
| v18 | 099 | P099-06 | **PROUVÉE** | 0 | a808de09f1:ANNULE | unterkunft-fahrtregel-komma.rouge.test.js |
| v18 | 099 | P099-08 | reste PAS DANS CE TRAIN | 1 | 24cf919747:ANNULE b7a165134c:ANNULE | fuehrerschein-geprueft-von.rouge.test.js |
| v18 | 100 | P100-03 | reste PAS DANS CE TRAIN | 1 | 0ac2191c4f:ANNULE 2af3435417:ANNULE | p100-verlauf-csv-bom.rouge.test.js |
| v18 | 100 | P100-05 | rouge, correctif vivant (voir note) | 1 | 03ecb615cd:inconnu | p100-verlauf-bereiche-auf-deutsch.rouge.test.js |
| v18 | 100 | P100-06 | rouge, correctif vivant (voir note) | 1 | ebcdcf446:vivant | p100-offline-neu-laden-verliert-app-nicht.rouge.test.js |
| v18 | 100 | P100-10 | rouge, correctif vivant (voir note) | 1 | fbe3ab299:vivant | p100-suche-findet-papierkorb-und-konto.rouge.test.js |

Notes sur « rouge, correctif vivant » : P073-F4, P100-10, part chunkFehler de P100-06 = déjà ROUVERTES au 31 (restent ROUVERTES) ; P053-1, 054-1 (8429f3f0c2 = tête d'assemblage), 056-2 (992228966b = tête de wagon), 086-1 (part lot-c feb977957b hors), P098-4/7/8 (970706d35 rev-statistik HORS : écart de wagon toujours ouvert), P094-03/04/05 (b4ce052e16 corr-g3-divers HORS : écart toujours ouvert), P087-F2/F3, P095-F1/F3/F4, P097-1/5, P100-05 (correctifs absents de l'histoire) → restent PAS DANS CE TRAIN. Aucune ROUVERTE neuve.

Non rejoués : 22 fautes sans banc vitest (sondes navigateur), 3 bancs introuvables (P020-F11 p100-verlauf-csv-bom.test.js, P020-F12 p020-f12-heute-um-mitternacht.test.js, 058-5 p058-5-freigabe-ohne-netz-sagt-es.test.js).
