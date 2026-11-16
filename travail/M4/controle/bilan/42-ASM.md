# Bilan TRAIN-42 · lignes P2/P3 (63) · M6.ASM-41-42 · 2026-11-16T09:34Z

Base des preuves : gel 4672bbf22b (contient tout le 42 ; prod du 42 = 852d1a0f0e). « hors gel » vérifié par sha ET par patch-id (aucune cerise équivalente dans 643d1e3cc2..4672bbf22b).
Format : `<id> | <état> | <preuve>`. Ordre du registre TRAIN-42.txt.

## Lignes

P2 A9 | LIVRÉ ÉTEINT | 6f933fefe8, FuhrparkBereich.jsx:951 ; clé fuhrpark:fuehrerschein_nur_lesen absente en prod, INVENTAIRE-CLES-43.md:71
P2 A11 | LIVRÉ ÉTEINT | 8928fcedb2 mig 20261113433690 + e491d6e4a8 roles.js:570 ; clé lohn:teamleiter_lesen HORS→44 (VAGUES-43.md:189, pas dans INVENTAIRE) + geste des droits ALLUMAGES-43.md:62
P2 A12 | LIVRÉ ÉTEINT | 8928fcedb2 banc t42-sql/a12-matrice-b4-pglite.test.js:2-11 (mesure, 0 migration ; QM = décision du 27.10) ; données TL via clé lohn:teamleiter_lesen HORS→44 (VAGUES-43.md:189)
P2 A16 | LIVRÉ ÉTEINT | 8928fcedb2 mig 20261113433610:58 + 433615 (colonnes LN/Material) ; clé planung:nur_schreiben_plan, INVENTAIRE-CLES-43.md:255
P2 A17 | LIVRÉ ÉTEINT | 8928fcedb2 mig 20261113433630:4-5,65 (uk-* et ks-beleg-mahnung) ; clé waechter:glocken_recht, INVENTAIRE-CLES-43.md:261
P2 A18 | LIVRÉ ÉTEINT | efc251d5a6 (P52(2)=A18, venu par le 41) korrekturFeldRecht.js:44,53 ; retrait banc a18 039db1b066 ; clé dokumente:korrektur_feld_recht, INVENTAIRE-CLES-43.md:54
P2 A19 | LIVRÉ ÉTEINT | 8928fcedb2 mig 20261113433710:120 ; clé chat:archiv_verrou, INVENTAIRE-CLES-43.md:229 (HORS, sans fiche)
P2 A20 | LIVRÉ ÉTEINT | 8928fcedb2 mig 20261113433720:45 ; clé datei:eigene_mit_rolle, INVENTAIRE-CLES-43.md:234
P2 A21 | LIVRÉ ÉTEINT | mig 20261113433740:81 (8928fcedb2) + client ef3259e76b gruppen.js:54 ; clé chat:teamchat_id_drossel exclue des vagues (VAGUES-43.md:51), ALLUMAGES-43.md:63 ; pas dans INVENTAIRE
P2 A22 | LIVRÉ ÉTEINT | 8928fcedb2 mig 20261113433730:60 + 433735:36 ; a09736bf76 fehlerKlartext.js (23505) ; clé ma:homonym_kein_namensrueckfall, INVENTAIRE-CLES-43.md:120
P2 A23 | MANQUANT (→ 44, conforme jamais posé) | f119e3fc62/8c15cd17d0/502f0cb22e (m3/t42e-lnp3-1114) hors gel ; src/__tests__/a23-1114 absent ; CONFORME SUIVI.md:1138
P2 A24 | MANQUANT (→ 44, conforme jamais posé) | 3b60e577d7 (m3/t42e-lnp3-1114) hors gel ; scripts/lecture/a24-cles-parasites.sql absent ; CONFORME SUIVI.md:1159
P2 B2 | LIVRÉ | banc m2-verlauf-lohn-1112/verlauf-lohn-verdeckt-pglite.test.js:156 (⑨ G10), 79026ca38a « couvre G10 » (déjà au 41) ; G10 couvert par 431350 : passation/A/DECISIONS.md:68
P2 B4 | LIVRÉ ÉTEINT | e2df8b7823, zurueckstellung.js:77 ; clé datencenter:fakt_ohne_ids, INVENTAIRE-CLES-43.md:48
P2 B5 | LIVRÉ ÉTEINT | be0eb73f1f, DatencenterSituationen.jsx:62 + planErledigt.js ; clé datencenter:plan_erledigt_bleibt, INVENTAIRE-CLES-43.md:50
P2 B6 | LIVRÉ ÉTEINT | 8928fcedb2 mig 20261113433655:50 ; clé ma:schichten_nur_versendet, INVENTAIRE-CLES-43.md:246
P2 B7 | LIVRÉ ÉTEINT | 8928fcedb2 mig 20261113433650:25 ; clé ma:wa_ohne_verbergen, INVENTAIRE-CLES-43.md:247
P2 B9 | MANQUANT (→ 44, conforme jamais posé) | ff4f1e0f97 + 4f08b7a2f0 (m3/t42d-plan-b-1114) hors gel ; errorLog.js sans masque JWT au gel ; CONFORME SUIVI.md:1132
P2 B10 | LIVRÉ | 9123bbb2f6, App.jsx:2962 et :17966 ; banc src/__tests__/t42/b10-kein-email-als-name.test.js
P2 B13 | LIVRÉ | VW-04 : 35bcb3b9f5 notfallkontakt.js:96 (texte « qui voit ») + af1ccd7b54 excel.js:256-262 (colonnes seulement avec le droit) ; déjà au 41
P2 B14 | MANQUANT (→ 44, part client) | masque client VW-04 v1 21791cbf0d (clé personal:medizin_dokument_maske) hors gel ; seule la preuve serveur c3ee45843a t42-sql/b14-medizin-server-geschlossen est là
P2 B17 | LIVRÉ ÉTEINT | ef3259e76b, kommRubriken.js:118 ; clé komm:abwesenheit_maske, INVENTAIRE-CLES-43.md:88
P2 C10 | MANQUANT (→ 44, jamais codé) | texte nu App.jsx:21616 et ProfilMaquette.jsx:170 ; aucun commit C10 entre 643d1e3cc2 et 4672bbf22b (PORTEURS-PASSE3.md:31)
P2 C11 | MANQUANT (→ 44, livré non posé) | m4/t42-auth-1114@86092c80b7 (clé lesen:spiegel_konto_marke) hors gel ; 0 « spiegel_konto » dans src (PORTEURS-PASSE3.md:32)
P2 D11 | LIVRÉ ÉTEINT | 8928fcedb2 mig 20261113433780:3,20-22,99 (lignes vides + essai) ; clé backfill:nur_leere, INVENTAIRE-CLES-43.md:227
P2 E3 | LIVRÉ ÉTEINT | 1badeb0bdf mig 20261115100400:33 + 100410 (kv_blob_aus_hindernis) ; clés <domaine>:blob jamais posées, famille hors INVENTAIRE ; ALLUMAGES-43.md:74 (après 43)
P2 E4 | LIVRÉ ÉTEINT | 8928fcedb2 mig 20261113433680 + 2fc5164d54 (KERN) ; kv_spiegel/schreib_zeile.azkeinstellungen HORS→44 (VAGUES-43.md:196-197), pas dans INVENTAIRE
P2 F4 | LIVRÉ | 17d565bced, kanalRepository.js:119, fuhrpark/repository.js:1181 ; banc m4-t42-verlauf/f4-der-akteur-ist-die-person.test.js:57 (distanz)
P2 F8 | LIVRÉ ÉTEINT | 79373459bd, baustelleCascade.js + kaskadeFotoH3.js:36 ; clé planung:kaskade_foto_h3, INVENTAIRE-CLES-43.md:159
P2 G6 | LIVRÉ | e54ebc9120, public/sw.js:178-186 (repli activate) ; banc t42-g6/sw-activate-repli.test.js:99 (délai 8 s)
P2 H7 | LIVRÉ ÉTEINT | a2eba81214 + 25fb009c50 ; clés perf:profil_merken_5min INVENTAIRE-CLES-43.md:148, perf:akte_nur_mit_recht INVENTAIRE-CLES-43.md:147
P2 H9 | GESTE EN ATTENTE (M6.PERF + lecture prod M6) | part 42 = verdict sans code travail/M6.perf/H9-42-VERDICT-maKatalog.md:1 ; mesure finale H9-M au 43 : TRAIN-43.txt:55
P2 I1 | MANQUANT (→ 44, confié à DIAG le 14.11 18:03Z, jamais fait) | 0 commit I1 dans 643d1e3cc2..4672bbf22b ; diff src : seuls ajouts fehlerKlartext = banc A22 ; DECISIONS-PROPRIETAIRE.md:324 (DIAG) ; aucun RENDU DIAG
P2 I2 | MANQUANT (→ 44, DIAG, jamais fait) | « lesefehler » : 0 ligne ajoutée dans src au train ; plan-b « I2/I4 : rien fait » (inbox/M6.ctrl/20261114T204244Z…e94i) ; aucun RENDU DIAG ensuite
P2 I4 | MANQUANT (→ 44, DIAG, jamais fait) | LeerOderFehlerSchalter : 0 ligne ajoutée au train (composant d'avant 42) ; aucun commit I4 ; ECARTS.md:490 (repris DIAG), rien livré
P2 I5 | MANQUANT (→ 44, nav37, jamais fait) | aucun commit I5 / « 04-10 » dans le gel ; nav37 le 14.11 19:22Z : « C10 et I5 au train 42 » à reprendre (inbox/M6/20261114T192203Z…gjlq), pas de RENDU
P2 J4 | LIVRÉ ÉTEINT | efdf081c04 (gel) ; HeuteKarten.jsx:109 focus sous `ui:barrierefrei` (VAGUES-43.md:83, POSER) ; Échap sous AUS l.110 ; banc maHeute/__tests__/j4-alles-zur-schicht-a11y.test.jsx
P2 K2 | MANQUANT (→ 44, DIAG, jamais fait) | DiagnoseView.jsx : 0 « nichtGelesen » ; diagnose/sammler.js inchangé au train ; DIAG le 14.11 : « K2, K3, I1/I2/I4 : 0 ligne de code » (inbox/M6/…k8nx l.30)
P2 K3 | MANQUANT (→ 44, DIAG, jamais fait) | gate-sweep.mjs non touché pour IDIOM.anhaengen au train (l.247 inchangée ; seul 1f2422f53c = D1/D2 du 41) ; aucun commit K3
P2 L3 | MANQUANT (→ 44, migration 433470 absente) | supabase/migrations : aucun 20261113433470 dans le gel ; aucun geste waechter_uhr.aktiv écrit (SUIVI.md:386 PRÉVU) ; trou L3-TICK après 43 (TROUS.md:33)
P2 L5 | LIVRÉ | cron lu en prod par M4 17:13Z (TRAIN-42.txt:114) ; m-R1 déjà en SQL 20261106150200…:330 ; banc bf87199b95 rappels-1114/p100-m-r1-letzte-erinnerung-d-emblee.test.js
P3 P89 | LIVRÉ ÉTEINT | 0fb33e8141 ; 20261113433810_p89_schicht_sicht_pro_zelle.sql:17 ; clé `plan:sicht_pro_zelle` INVENTAIRE-CLES-43.md:252 (V5 POSER)
P3 P90 | MANQUANT (→ 44, branche plan-b non posée) | 91cbddfd2c, b69b707d67, e4a35043ad hors gel ; tests t42-d5-restes absents ; lignes T42/P3-P90.txt (71, 3050, 7237) non posées ; seul mi-3 = B7 433650 dans le gel
P3 P91 | LIVRÉ (déjà tenu avant 42, aucun code) | MaPlan.jsx:298 wocheOk et :452 GanzeWocheLeiste sammeln={false} (ce1f161557) ; banc de mesure 1dffe8317f HORS gel
P3 P92 | MANQUANT (→ 44, branche plan-b non posée) | 7913b7eb0d hors gel ; einsatzsteuerung/kopieNurEigene.js absent ; planSenden.js ≠ branche ; PS-01/PS-02 : aucun commit trouvé
P3 P93 | ABANDONNÉ (couvert par LN-ORDRE W6) | inbox/M3/20261114T162818Z-M4-M3-ip3e.md, 2026-11-14T16:28Z point 4 : « P93 couvert par W6 : accepté »
P3 P94 | MANQUANT (→ 44, part client) | serveur 433490 (3f6f431152) + catalogue 5ed099c33c dans le gel, clé `ln:sakra_aendern` INVENTAIRE:242 ; client sakraAendern.js (a13287cd65/608dcaaa49) absent
P3 P95 | LIVRÉ ÉTEINT | 8928fcedb2 ; 20261113433610_a16_plan_nur_schreiben_plan.sql:38 ; clé `planung:nur_schreiben_plan` INVENTAIRE-CLES-43.md:255 (V5 POSER)
P3 P96 | LIVRÉ ÉTEINT | d9c56ffd5b ; docs/schalter/plansperre-ecran-avant-allumage.md ; clés `plan.sperre_serveur`, `plansperre.je_funktion` VAGUES-43.md:103-104 (P109, POSER)
P3 P97 | LIVRÉ (au 40, déjà en prod) | f820bc97a4 (F10) ; src/lib/duplikationSchreiben.js:37 ; banc src/lib/__tests__/duplikation-lesefehler-schreibt-nicht.test.js
P3 P98 | LIVRÉ (déjà en prod avant 42) | 8469fca252 ; src/legacy/App.jsx:19879 (hôte protocole 2, « abgebrochen ») ; banc d'épingle 54c57c417a HORS gel
P3 P99 | LIVRÉ | 7f7d3116c7 (styles.js 8 lignes, ex. l.103), efdf081c04 + c9a2a68d23 (kommZiele.css:72, baustellenChat.js:69) ; bancs src/__tests__/p99-1114/
P3 P100 | LIVRÉ ÉTEINT | 2ee3ff8212, 5ff7a3b6b9, 2a05f8384b, 5c93e1a246, bf87199b95 ; clés `ui:bereich_pastille_ziel`, `glocke:erinnerung_homonym_refus`, `glocke:stichtag_accuse_knopf` INVENTAIRE:198/81/82
P3 P101 | LIVRÉ ÉTEINT | 568708b427, ef3259e76b, SQL 433740/433745 (8928fcedb2) ; `chat:alle_entfernen_leitung` INVENTAIRE:46 ; `chat:teamchat_id_drossel` HORS (VAGUES-43.md:51, client d'abord)
P3 P102 | LIVRÉ ÉTEINT (= P1 P58, au 41) | 8611df1ba1 ; abwesenheit/luSchalter.js:18 ; clé `abwesenheit:zurueck_ehrlich` INVENTAIRE-CLES-43.md:36 (V5 POSER)
P3 P103 | MANQUANT (→ 44, branche ma-a non posée) | 4c7e11a715 hors gel ; urlaubGenehmigung.js ≠ branche, banc p103-auswirkungen-urlaub absent, T42/P103.txt non posé ; part UTC contrôlée « rien à corriger » (RENDU 14.11 11:58Z)
P3 P104 | LIVRÉ ÉTEINT (partiel) | b4ec7690ed (a), bf485f7eda (b, `ma:nur_ansicht_ohne_tuer` INVENTAIRE:122), a83012c903 (c), f2963fec48 (e) ; MaEinreichen MQ, 320 px, seuil 620/720 : rien trouvé
P3 P105 | GESTE EN ATTENTE (contrôle visuel à la borne + planche 76 à signer par le propriétaire) | travail/M4/controle/P105-LISTE-CONTROLE-MA-DESIGN.md et P105-OBSERVE-MA-A.md : liste seule, aucune capture
P3 P106 | LIVRÉ (partiel : part 1) | 32848c024f ; src/modules/chat/maKanaele/kanaele.js:8 ; cartes Rückgabe/Nachweise (e37822eac1) hors gel, reportées après 43 (plan/TROUS.md:37)
P3 P107 | GESTE EN ATTENTE (propriétaire, dans l'app) | = P1 P51 ; DECISIONS-PROPRIETAIRE.md:271 (14.11 16:54Z) : geste demandé au propriétaire, M4 vérifie en lecture ; aucune vérification écrite trouvée
P3 P108 | LIVRÉ (preuve par le contenu) | hotfix 8fb128851d et 05751add35 ancêtres du gel ; dispoteam/logic.js:800 dtZielFaden ; banc hotfix-team-glocke-1111/team-glocke-client.test.js (banc 8e705ef3e3 hors gel)
P3 P122 | MANQUANT (→ 44, branche plan-a non posée) | e6932b3dbc et c2d2a90da3 hors gel ; banc lenteur-0611/l4-sauvegarde-une-seule-lecture absent ; clé plan:schreiben_eine_lesung : 0 occurrence dans src
P3 P123 | LIVRÉ | 9123bbb2f6 ; src/legacy/App.jsx:2962 (wer = nom, jamais l'adresse) ; banc src/__tests__/t42/b10-kein-email-als-name.test.js

## Comptes

-       1 ABANDONNÉ
-       3 GESTE EN ATTENTE
-      13 LIVRÉ
-      28 LIVRÉ ÉTEINT
-      18 MANQUANT

## Doutes déclarés (classement discutable, preuve donnée)

- A11, A12 : LIVRÉ ÉTEINT, mais la clé lohn:teamleiter_lesen est HORS → 44 (VAGUES-43.md:189) et demande aussi un geste sur les droits ; on peut les lire GESTE EN ATTENTE.
- A21, E3, E4 : clés hors INVENTAIRE-CLES-43 (exclues ou construites par domaine) ; renvoi à VAGUES-43 / ALLUMAGES-43 à la place.
- A22 : la part « motif 23505 » (a09736bf76) n'est peut-être pas sous la clé ; elle serait alors livrée et allumée.
- B2, B13 : livrés par des commits du 41 (pas de commit propre au 42) ; contenu vérifié.
- B14, P94 : serveur dans le gel, part client absente → classés MANQUANT (lecture « LIVRÉ ÉTEINT partiel » possible).
- H9 : part 42 = verdict sans code ; mesure finale au 43 → GESTE EN ATTENTE est un choix.
- P91, P98, P108 : LIVRÉ par le contenu ; leur banc d'épingle n'est pas dans le gel.
- P99 : les ~11 défauts CSS ne sont pas revérifiés un par un.
- P104, P106 : livrés en partie (P104 a/b/c/e ; P106 part 1) ; le reste est écrit dans la preuve.
- P93 : ABANDONNÉ sur VERDICT M4 du 14.11 16:28Z (« couvert par W6 ») ; la livraison de W6 n'est pas revérifiée ici.
- P107 : aucune trace écrite du geste du propriétaire trouvée.
- J4 : LIVRÉ ÉTEINT pour le focus seulement ; Échap marche sans clé.

## À noter pour M4 (MANQUANT → 44)
Branches rendues ou CONFORMES, jamais posées : A23/A24 (m3/t42e-lnp3-1114), B9 (m3/t42d-plan-b-1114 ff4f1e0f97, 4f08b7a2f0), C11 (m4/t42-auth-1114@86092c80b7), B14 client (21791cbf0d), P90 et P92 (plan-b), P94 client (608dcaaa49), P103 (ma-a 4c7e11a715), P122 (plan-a e6932b3dbc). Jamais codés : C10, I1, I2, I4, I5, K2, K3. Migration absente : L3 (433470).
