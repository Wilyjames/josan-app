# BILAN P1 (paie) des trains 39 à 42 — part de M5 pour BILAN-39-42 (CTRL seul écrivain du fichier commun)

M5 · 2026-11-16 09:33Z, sur l'ordre de M4 (m922). Lu par git seul sur 4672bbf22b, qui est la PROD depuis 09:22:08Z. Préparé par un agent de M5 en lecture seule, puis revérifié par M5 sur les 3 MANQUANT (P44 : 833479e4c5 n'est pas un ancêtre du gel ; P54 b : la clé n'a aucun lecteur ; P56 : aucun commit). Contrôle sans nom passé.

## Résumé
- 66 lignes P1, plus R6 du rattrapage : TOUTES ont une trace. Le registre n'a oublié aucune ligne de paie.
- LIVRÉ 14 · LIVRÉ ÉTEINT 42 · GESTE EN ATTENTE 4 · MANQUANT 3 · INCERTAIN 3 · ABANDONNÉ 0. Mise à jour 09:34Z : P60 passe de INCERTAIN à LIVRÉ, donc LIVRÉ 15, INCERTAIN 2. Mise à jour 10:27Z : P34 passe de INCERTAIN à LIVRÉ, comme CTRL (r2a4). Preuve revue par M5 à 4672bbf22b : MonatsAbschluss.jsx:181 refuse sans condition de clôturer le mois en cours, avec un message. Donc LIVRÉ 16, INCERTAIN 1 (P61, visuel NAV37).
- Les clés des « éteints » sont dans les vagues V1 (1), V3 (27), V4 (5, D14), V5 (4) et V6 (1, P33). Quatre items attendent le 44 : P17, P26, P47 et P48. P36 y est renvoyé à moitié.

## Les 3 MANQUANT — RECOMMANDATION M5 (M4 tranche)
1. **P44 (41)** : une absence sur un jour futur confirmé doit faire passer la mission à « abgelehnt ». Le code existe sur m5/t41-plan-b-1114-r @833479e4c5, mais cette branche n'est PAS dans le gel et elle est large (83 fichiers contre le gel). → au 44 : on cueille SEULEMENT les commits de P44, et non la branche entière, après revue de paiea39-r.
2. **P54 partie (b) (42)** : le plancher de congé Teilzeit. La clé `lohn:urlaub_mindest_teilzeit` n'a aucun lecteur. Les parties (a) et (c) sont livrées et éteintes, en V4. → au 44 : à coder derrière la clé, avec un banc rouge d'abord.
3. **P56 (42)** : ZF-06, risques résiduels (« case sans ligne miroir ; plan non écrit en 10 s »). Il n'y a que les bancs ZF-06 du 06.11, antérieurs à la ligne. → au 44 : il faut d'abord écrire l'énoncé exact, puis le banc.

## Les 3 INCERTAIN (git seul ne suffit pas)
- **P34** : un refus avec message existe depuis le 04.11. M4 dit si l'« avertissement » A7 demande autre chose.
- **P60 → LIVRÉ (M5, 09:34Z)**. M5 a lancé les bancs sur le gel 4672bbf22b (worktree détaché, vitest, env -u) : statistik/__tests__/b-r33-lohnkosten-ablage-am-lohnmonat.test.jsx (R3.3), __tests__/d2-temoin-39/d2-temoin.test.js (L-M12) et lohn/__tests__/audit/audit-lohn-reste-statistik-ohne-abrechnung.test.js donnent 3 fichiers et 13 tests VERTS. Il reste à part : l'alignement de FinanzenView (P4 ST-15/ST-19), qui n'est pas une ligne de paie.
- **P61** : l'essai réel de la feuille Vorschuss ne se prouve pas par git → visuel NAV37.

## Les 4 GESTES EN ATTENTE
- P04 : le propriétaire, par l'écran des droits.
- P50 : réglages de paie corrigés PAR L'APP (profil Lohn ou Verwaltung).
- P51 : le propriétaire, dans l'app ; M4 relit ensuite.
- P52 : le Lohn-Manager, dans l'app (129 pointages à revoir).

## Réserves
- P12 : la fonction est livrée, mais son appel dans App.jsx (jeton du 41) n'est pas posé. App.jsx fait déjà le même groupement. M4 dit si c'est voulu.
- P55 : compté LIVRÉ grâce à S-PAIE-07 (migration 420200, déjà allumée). M4 confirme.

---

# Bilan P1 (paie), trains 39 à 42, sur le gel 4672bbf22b

Lecture seule : git seul (`git show`, `git grep`, `git log`) à 4672bbf22b, plus le bus (registres, PLAN-1-PAIE, VAGUES-43, INVENTAIRE-CLES-43, DECISIONS-PROPRIETAIRE, M5/T43/ECARTS-PAIE-V6). Aucun réseau. Aucune lecture de prod ou de staging. Aucun nom de personne, aucun montant.

Comment lire :
- « commit » = le commit qui porte le changement dans l'historique du gel. « lieu » = fichier:ligne à 4672bbf22b. « banc » = test qui le nomme.
- Vagues : V1 à V5 = VAGUES-43.md. V6 = « V6 paie » de VAGUES-43 (12 clés, tirées d'INVENTAIRE-CLES-43, détail dans M5/T43/ECARTS-PAIE-V6.md). HORS-44 = clé sortie des vagues et renvoyée au train 44 (VAGUES-43, M4 c0z9 ou mlz0).
- Au gel, aucune clé des vagues n'est encore allumée (la carte prod 07:20Z les dit « absente »). Tout ce qui est derrière une clé est donc LIVRÉ ÉTEINT.

## Train 39 (8 lignes P1 + 1 ajout du rattrapage)

| item | état | preuve |
|---|---|---|
| P1 P01 (D15, D9, D10, C6) | LIVRÉ ÉTEINT | D15 : migrations 20261113432720/432730/432740 (wagon dbc99a6f66). Écran derrière `rechte.je_konto` (RechteJeKonto.jsx:5), fzteam derrière `fuhrpark:team_sicht` : les deux en **V5**. D9 livré sans clé : WirtschaftCockpit.jsx:537, wirtschaft.js:1465. D10 : banc témoin (selon le plan, non revérifié). |
| P1 P02 (rendu D15) | LIVRÉ ÉTEINT | d6a8c94733 (ajout m3/paie-39-d15-1113), f807352b23 + 88a4769295 ; RechteJeKonto.jsx:91 (`sec-sub`). L'onglet n'existe que sous `rechte.je_konto` (**V5**). |
| P1 P03 (paquet D14) | LIVRÉ ÉTEINT | de8b0bb34f (ajout m4/r-paie-d14-39-1113 @649e5ef7a2) + a069fc006b (ajout D1 @734d02c181). Les clés D14 sont toutes en **V4** (33 clés). |
| P1 P03a (décisions A–G) | LIVRÉ ÉTEINT | f430fb0cae (dans D14) ; lnOptimierung.js:365, lohnEntscheide1111.js:31 ; 7 clés `lohn:entscheide_1111_*` en **V4**. Banc : lohn-algo-okt-app-korrekturen.test.js (importe lohnEntscheide1111). |
| P1 P03b (lohn-mineurs D1) | LIVRÉ ÉTEINT | bd3a6261a7, a069fc006b ; lohnMineurs.js:14 et :20 ; 7 clés (`lohn:wartezeit_krank_baustelle` … `lohn:pruefassistent_mineurs`) en **V4**. Banc : src/lib/__tests__/m6-geld-uez-je-tag.test.js. |
| P1 P03c (ba-03, s-lohn04, É1) | LIVRÉ ÉTEINT | c42560fa56, 927e0e0005 (dans D14) ; nachweis.js:34, urlaubsentgelt.js:34, abzugVerfuegbar.js:23, zeitbefund/adapter.js:579 ; clés `lohn:nachweis_*`, `lohn:urlaubsentgelt_nur_bezahlt`, … en **V4** ; `lohn:bestaetigt_ein_richter` (woche.js:124) en **V3**. Bancs : ba03-l17-urlaubsentgelt-nur-bezahlt.test.js, ba03-l25-ist-folgt-person.test.js, ba11-e1-aktuelle-version-ein-richter.test.js. |
| P1 P03d (audit Lohn lots 1/2/3) | LIVRÉ ÉTEINT | dans D14 ; lnw.js:352, lohn.js:1483, dates.js:739 ; 6 clés en **V4**. Bancs : audit-1111/l01-lnw-stunden-stichtage.rouge.test.js, p10-gf-gleich-paie.test.js, lot2-07-minuten-seit-basis-tz.test.js. |
| P1 P03e (paie 3) | LIVRÉ | 9a0852cf4b (boucle d'imports cassée : azkAuszahlungRegel.js:64 et :208, import à l'appel) ; 2f6b7096de (ligne du justificatif carburant, ln/hooks.js:953). Venu par afb33d96e3. |
| R6 (rattrapage, branche « r-paie-a7 ») | LIVRÉ | d0cff12ea6 (ajout m4/r-paie-a7-39-1114) ; banc src/__tests__/a7-auftragkarte-entwurf-dl.test.js. Remarque : le contenu touche la carte d'Auftrag (styles/refonte/assistenz.js), pas la paie. Ce n'est pas le « A7 » de P1 P34. |

## Train 40 (13 lignes)

| item | état | preuve |
|---|---|---|
| P1 P04 (L-D7 v2, droit Brutto) | GESTE EN ATTENTE | Code livré : 8a0beb538f ; migration 20261113433000 ; kvEigen.js:26 ; banc w4-kv-eigen-adapter.test.js. « La forme AUS est un droit » (433000, l.13–21) : rien n'est retiré à la pose. Geste : retirer `lohn.freigabe_brutto_lesen` au rôle qualitaetsmanagement par l'écran des droits. Qui : le propriétaire (décision M4 citée dans la migration). |
| P1 P05 (Stundenlohn d'un MA retiré) | LIVRÉ ÉTEINT | 64ade7c617 ; migration 20261113432360:4 ; clé `verlauf:austritt_satz_maske` en **V3**. Banc : m2-a2-droits/a2-verlauf-austritt-stundenlohn-pglite.test.js. |
| P1 P06 (journaux de clôture en ajout seul) | LIVRÉ ÉTEINT | 28925d977a ; migration 20261111429943:21 ; `lohn.abschluss_journal_nur_anfuegen` en **V3**. Banc : m2-zero-lohn-srv/b3-abschluss-journal-ein-pglite.test.js. |
| P1 P07 (Disponent avec fiche = MA) | LIVRÉ ÉTEINT | f5165f900f ; migration 20261113433300 (6dec298e86) ; `stunden_ohne_plan_write` en **V3**. Banc : zero-preuve-ein-1111/ma-welt-dispo-konto-pglite.test.js. |
| P1 P08 (W1D.1 serveur, chevauchement Büro) | LIVRÉ ÉTEINT | migration 20261113432990:16 (6dec298e86), acte 18dd8c5534 ; `lohn:buero_ueberlappung_server` (lohnSchalter1114.js:18) en **V3**. Banc : e7-1113/w1d1-buero-ueberlappung-pglite.test.js. |
| P1 P09 (c-lohn2 L-1/L-2/L-3) | LIVRÉ | d8cc63590a ; schirmRegeln.js:28 (`nachweisUnlesbarNamen`, état « fehler »), SammelFreigabeKnopf.jsx:33 (Freigabe périmée), BueroKalender.jsx:134 (fériés). Banc : lohn2-lohn1-schirmteile.test.jsx. |
| P1 P10 (cache du chemin Lohn) | LIVRÉ | d8cc63590a ; lohnMonatQuelle.js:31 (`LOHN_E_CACHE`). Bancs : profils-1111/lohn-l-01-paie-gleich-mit-cache.test.js, lohn-l-01-alleinsaetze-doppelt.rouge.test.js. |
| P1 P11 (export Lohn Gesamt + toast) | LIVRÉ ÉTEINT | c3892e6a4f ; dateien/lohnexport.js:48 ; `lohn:export_gesamt_csv` en **V3**. Banc : dateien/__tests__/fix-lohnexport-typ-gesamt-1111.test.js. |
| P1 P12 (Lohnabrechnungen par maId) | LIVRÉ (avec réserve) | 202d0d7de5 ; lohnabrechnungen.js:19 (`lohnabrechnungenGruppen`) ; banc lohn/__tests__/p12-lohnabrechnungen-gruppen.test.js. Réserve : la part « jeton du 41 » (appel dans App.jsx, lignes/T41/P12.txt) n'est PAS posée : App.jsx:13880 garde son groupement en ligne (même règle `maId || name`). La fonction n'a aucun appelant. |
| P1 P13 (ZahlFeld partagé) | LIVRÉ | fbf5a8f5f9 (ancêtre du gel) ; components/ZahlFeld.jsx ; usages AzkEinstellungen.jsx:80, BueroPersonal.jsx:257. Banc : components/__tests__/ba10-e4-zahlfeld-ueber-max.test.jsx. |
| P1 P14 (Nachweis-Paket + kontoNeu) | LIVRÉ | d8cc63590a ; DatencenterNachweisPaket.jsx:40, verwaltung/repository.js:2249 (`kontoNeu`). Banc : datencenter/__tests__/ba06-b4-paket-zeitraum-ueber-den-kasten.test.js. |
| P1 P15 (T05 Tag nachmelden, Reklamieren…) | LIVRÉ ÉTEINT | 41d7b36a7d, e518edeb4f, 7e6cdbe0b0 ; zeitMeldung/logic.js:19, maDesign2/stunden/Stunden.jsx:36 ; `zeit:nachmeldung_reklamation` en **V3** (et `ma:meine_meldungen` en **V5**). |
| P1 P16 (T25, OUI avant restauration) | LIVRÉ | cd75b0288c ; lib/backup.js:1660 et :2290 (`monateVorher`, `monateBestaetigt`) ; module diagnose/wiederherstellungRueckfrage.js. Banc : lib/__tests__/t25-wiederherstellung-monate-client.test.js. |

## Train 41 (30 lignes)

| item | état | preuve |
|---|---|---|
| P1 P17 (ZF-mineurs) | LIVRÉ ÉTEINT | 7e6cdbe0b0, 58f34f7173 ; lohnSchalter1114.js:17, zeitbefund/zfMineurs.js ; `zeit:zf_mineurs` **HORS-44** (VAGUES-43 « EXCLUS : P17 zeit:zf_mineurs (au 44) »). La part ZF-m4 (157500) est interdite par le plan. Banc : auditzf/zf-mineurs.test.js. |
| P1 P18 (D6 Stunden ohne Person) | LIVRÉ ÉTEINT | 7e6cdbe0b0, 674f850c85 ; migration 20261113433120 ; IstOhnePerson.jsx:4, Zeiterfassung.jsx:83 ; `zeit:ist_person_zuordnen` en **V3**. Banc : zeitbefund/__tests__/d6-zugeordnet-bleibt.test.js. |
| P1 P19 (Zeitbefund trajet, Nachtrag) | LIVRÉ ÉTEINT | 674f850c85 ; zeitbefund/adapter.js:244 ; `zeit:schicht_fahrt_nachtrag` en **V3**. Banc : lauf4/befunde-04-fahrtstatus-als-praesenz.test.js. |
| P1 P20 (ba-04 part paie) | LIVRÉ ÉTEINT | L1 : 7e6cdbe0b0, dokumentation/buecher/lohn.js:54 (sans clé). A1 : 15e78c9ba0, MonatsAbschluss.jsx:352, banc abschluss/__tests__/ba04-a1-lohn-monat-behaelt-den-monat.test.jsx (sans clé). H3 : durchfuehrung/krankZurueck.js:13, `durchfuehrung:krank_zurueck_melden` en **V3**, banc ba04-1-geste-1-avis.test.js. |
| P1 P21 (lohn-algo-okt) | LIVRÉ ÉTEINT | 9e8c3547dc ; lohnSchalter1114.js:5 ; `lohn:algo_okt_1114` en **V3**. Banc : lohn-algo-okt-app-korrekturen.test.js. |
| P1 P22 (Nachweis, lignes Urlaub/Krank…) | LIVRÉ ÉTEINT | 9e8c3547dc, 58f34f7173 ; lohnSchalter1114.js:8 ; `lohn:nachweis_eigene_zeilen_1114` en **V3**. Banc : r34-g1-nachweis-zeilen-summieren-aufs-gesamt.test.js. |
| P1 P23 (Büro : refus + question) | LIVRÉ ÉTEINT | 58f34f7173 ; lohnSchalter1114.js:19, bueroPlausi.js ; `lohn:buero_einsatz_rueckfrage_1114` (+ `lohn:buero_ueberlappung_server`) en **V3**. Banc : p23-buero-ueberlappung-und-einsatz-frage.test.js. |
| P1 P24 (phrase Brutto) | LIVRÉ ÉTEINT | 52f0f6d6fb ; lohn/bruttoHinweis.js:10 ; `lohn:brutto_hinweis` en **V3**. Banc : t41-le-a/p24-brutto-hinweis.test.js. |
| P1 P25 (retrait du miroir `lohn_konfig`) | LIVRÉ | 9e8c3547dc retire l'upsert `key: "lohn_konfig"` (`git log -S` : seul commit après l'ajout de juillet) ; plus aucune écriture dans src (lohn/repository.js:19 = commentaire). Banc : t41-le-a/p25-konfig-setzen-idempotenz.test.js (17915335de). |
| P1 P26 (AZK en lignes, partie ②) | LIVRÉ ÉTEINT | 9e8c3547dc ; migration 20261113433305 (d2db6353a1) ; kvLeseQuellen.js:207 ; `kv_spiegel.azkeinstellungen` et `schreib_zeile.azkeinstellungen` **HORS-44** (VAGUES-43 en-tête 08:24Z ; geste `kv_spiegel` à part). Banc : p26-1114/azkeinstellungen-spiegel-pglite.test.js. |
| P1 P27 (verrou fail-closed) | LIVRÉ ÉTEINT | 26800b037c ; lib/sperrLesung.js:22 ; `lohn:sperre_failclosed` en **V3**. Banc : t41-le-a/p27-sperre-failclosed.test.js. |
| P1 P28 (un seul mois partagé) | LIVRÉ ÉTEINT | ab267541b9 ; BueroTab.jsx:61 ; `lohn:monat_geteilt` en **V3**. Banc : t41-le-a/p28-monat-geteilt.test.js. |
| P1 P29 (DATEV Büro, vermerk) | LIVRÉ ÉTEINT | ab267541b9 ; bueroExportVermerk.js:14 ; `buero:datev_vermerk_monat` en **V3**. Banc : t41-le-a/p29-p31-buero-datev-satz.test.js. |
| P1 P30 (Monat übernehmen en un envoi) | LIVRÉ ÉTEINT | 58f34f7173 ; lohn/buero.js:1470 ; `buero:monat_uebernehmen_sammel` en **V3**. Banc : t41-le-a/p30-monat-uebernehmen-sammel.test.js. |
| P1 P31 (taux Büro à un endroit) | LIVRÉ ÉTEINT | ab267541b9 ; bueroExportVermerk.js:17 ; `lohn:buero_satz_ein_ort` en **V3**. Banc : p29-p31-buero-datev-satz.test.js. |
| P1 P32 (dernier segment mémorisé) | LIVRÉ ÉTEINT | 26800b037c ; LohnBereich.jsx:22, lohnSegmentMerken.js ; `lohn:segment_merken` en **V3**. Banc : t41-le-a/p32-segment-merken.test.js. |
| P1 P33 (A4, coût par chantier archivé) | LIVRÉ ÉTEINT | 25aa06841f (« ST-03 = P1 P33 ») ; MonatsAbschluss.jsx:81, statistik/lohnkosten.js:444 ; `abschluss:lohnkosten_beim_abschluss` en **V6** (INVENTAIRE-CLES-43 « À TRANCHER (paie) », puis ECARTS-PAIE-V6 n°3 : POSER). Banc : t41-le-a/p33-lohnkosten-beim-abschluss.test.js. |
| P1 P34 (A7, avertir en clôturant le mois en cours) | LIVRÉ (10:27Z, CTRL r2a4 ; MonatsAbschluss.jsx:181) | Voisin trouvé : MonatsAbschluss.jsx:326 (« erst nach dem Monatsende möglich ») et abschluss/logic.js:581 `monatLaeuftNoch`, depuis 6f0a15447b (04.11, avant le 39), banc aud-d16-lohn-schirm.test.jsx. C'est un refus avec message, pas forcément l'« avertissement » d'A7 (feat/qcm-los-a1). Aucun commit ne nomme P1 P34. Il manque : la règle A7 exacte (refus ou avertissement ?). |
| P1 P35 (Befund dans un mois clos) | LIVRÉ ÉTEINT | 989c5be6ef ; statistik/befunde.js:82 et :84 ; `statistik.befund_nach_abschluss` en **V5**. |
| P1 P36 (B5, réduction de l'Urlaub) | LIVRÉ ÉTEINT | 887a3d89d2, 7482620b74, a94f80a3c8 ; migration 20261113433310 ; abwesenheitHinweise.js:26. `lohn:urlaub_kuerzung_ausblenden` en **V3** ; `lohn:urlaub_kuerzung_entscheidung` **HORS-44**. Bancs : hotfix-b5/b5-kuerzung-ausblenden.test.js, b5-entscheidung/b5-urlaubkuerzung-garde-pglite.test.js. |
| P1 P37 (passage d'année des congés) | LIVRÉ ÉTEINT | 5f2233a2a4 ; App.jsx:21331, abwesenheit/luSchalter.js ; `urlaub:jahreswechsel_18h` en **V3**. Banc : audit18-abwesenheit-rest.test.js. |
| P1 P38 (Kontojahr, « Genommen laut Register ») | LIVRÉ ÉTEINT | 23c0ec49d5 ; luSchalter.js:13 ; `urlaub:kontojahr_anzeige` en **V3**. Banc : audit18-abwesenheit-rest.test.js. |
| P1 P39 (veilleur 01.04, cloches en lot) | LIVRÉ ÉTEINT | 23c0ec49d5, d9c0e7cda9 (lignes App.jsx), 487e4dc281 (banc) ; luSchalter.js:14 et :17 ; `urlaub:uebertrag_verfall_waechter` et `antraege:gespraech_glocke` en **V3**. Banc : abwesenheit/__tests__/p39-app-lignes.test.js. |
| P1 P40 (colonne Resturlaub) | LIVRÉ ÉTEINT | 23c0ec49d5 ; abwesenheit/resturlaub.js, AbwesenheitenView.jsx:508 ; `abwesenheit:resturlaub_spalte` en **V3**. Banc : qcm-los-u1/qcm-los-u1.test.js. |
| P1 P41 (AU nachreichen par le MA) | LIVRÉ | 00370fd0c7 ; App.jsx:21550 (`<MaAuNachreichen …>`), abwesenheit/repository.js:199 ; sans clé. Bancs : k3-ma-au-nachreichen.test.js, k3-ma-au-nachreichen-schirm.test.jsx. |
| P1 P42 (Antrag MA : retirer, motif, Bis/Von, formulaire) | LIVRÉ | 00370fd0c7 ; App.jsx:21550 (`MaAntragAktionen`, `Zurueckziehen`), App.jsx:21946 (Bis avant Von), App.jsx:22017 (`formularAusgeben`), maAntragListe.js:21 (`maGrundText`). Bancs : k3-ma-antraege.test.js, k3-ma-antraege-schirm.test.jsx. |
| P1 P43 (urlaubOpId) | LIVRÉ ÉTEINT | 55ca736f3f (P43 v3 ; v1 retirée par b0eb712482) ; luSchalter.js:16, verwaltung/urlaubOp.js ; `urlaub:op_id_einmal` en **V3**. Banc : verwaltung/__tests__/p43-urlaub-op-id.test.js. |
| P1 P44 (absence future → « abgelehnt ») | MANQUANT | Voir la liste plus bas. |
| P1 P45 (jours de bureau confirmés du MA) | LIVRÉ | bc8efdc665 ; App.jsx:21281 (« BESTÄTIGTE BÜROTAGE »), verwaltung/bueroTageEigene.js:34 ; sans clé. Banc : qcm/w1i3-eigene-buerotage.test.js. |
| P1 P46 (T06 reste, motif du bouton) | LIVRÉ | 7f38fdf8fc (train 37) ; MaUrlaubAenderung.jsx:64 (`title` = la faute ou « Wird gesendet … ») ; la clé `abwesenheit:aenderung_nach_genehmigung` vaut déjà « an » dans la carte prod 07:20Z. Le contrôle « déjà couvert par T06 » demandé par la ligne est donc oui. |

## Train 42 (15 lignes)

| item | état | preuve |
|---|---|---|
| P1 P47 (Teamleiter, toute la paie) | LIVRÉ ÉTEINT | f37b0824cd, a09736bf76, 45f75e7dc4 ; roles.js:570 ; migration 20261113433690 (8928fcedb2) ; `lohn:teamleiter_lesen` **HORS-44** (VAGUES-43 : au 44, un seul geste, 3 droits par l'écran des droits, sans rejouer 433690). Banc : p47-1114/teamleiter-lohn-lesen.test.js. |
| P1 P48 (GF dans le droit Urlaub) | LIVRÉ ÉTEINT | e4e6590e20 ; rechteKatalog.js (`URLAUB_KUERZUNG_SCHALTER`, l.294) ; migration 20261113433790 ; ne joue que sous `lohn:urlaub_kuerzung_entscheidung` **HORS-44**. Bancs : p48-1114/p48-urlaubkuerzung-standard.test.js, t42-sql/gf05-urlaubkuerzung-recht-gf-pglite.test.js. |
| P1 P49 (écran Lohn-Einstellungen) | LIVRÉ ÉTEINT | c7613a4175, 28dce0b061, 4ab5c8ae4d, 776d5ac40d (import JosanWahl réparé) ; migration 20261113433315 ; App.jsx:1626 ; `lohn:einstellungen` (valeur « ein ») en **V3** (condition : jamais avant le 43 en prod). Banc : p49-lm/p49-lm-wirkung.test.js. |
| P1 P50 (E4, paie contre documents) | GESTE EN ATTENTE | Rapport fait en lecture seule (DECISIONS-PROPRIETAIRE l.374 et l.386 : 32/32 SELECT). Restent les réalignements de PARAMÈTRES par l'app (E4-01, E4-06, E4-07, E4-08). E4-13 = information (l.379). E4-04 → APRES-43 (l.385). Qui : le profil Lohn / la Verwaltung, dans l'app, au 43 (décisions M4). Aucun code attendu. |
| P1 P51 (« P0 » sur 2 Kästen KW47) | GESTE EN ATTENTE | Clé `lohn:ohne_pause_schicht` déjà « an » en prod. Geste humain dans l'app, profil Einsatzleitung / GF / Admin : demandé au propriétaire ; M4 relit après (DECISIONS-PROPRIETAIRE l.271 et l.300). Doublon : P3 P107 (TRAIN-43 l.67). |
| P1 P52 (R5-15, semaine dupliquée d'octobre) | GESTE EN ATTENTE | Lecture faite (DECISIONS-PROPRIETAIRE l.370 : 129 pointages à revoir, semaine 05.10–11.10). Le geste reste celui du Lohn-Manager, dans l'app. |
| P1 P53 (Wortlaut n°560) | LIVRÉ | bf82ccef5a (ancêtre du gel) ; docs/ANFORDERUNGEN-WORTLAUT.md:9651 (« [→ (560) ÜZ PAR JOUR GARDÉE ; CLOCHES LOHN… »). |
| P1 P54 (3 mineurs de l'audit Lohn) | MANQUANT (partiel) | (a) LIVRÉ ÉTEINT : addd75381b, 4ab5c8ae4d ; lib/lohnWocheSchaetzung.js, App.jsx:11197 ; `lohn:uez_je_tag` en **V4** ; banc p54-1114/wochen-lohn-schaetzung.test.js. (c) LIVRÉ ÉTEINT : cb364f89b3 (D1) ; BueroTab.jsx:422 (`bueroFixAbzugHinweis`), sous les clés D1 (**V4**). (b) MANQUANT : voir la liste. |
| P1 P55 (`ist_zeiten_leitung` en direct) | LIVRÉ (avec réserve) | Pas de commit P55 dans le gel (la branche m3/t42-ma-a-1114@3a098f9bf2 n'est pas ancêtre). Mais 0b8e3675b4 (S-PAIE-07, 11.11) pose 3 policies RESTRICTIVE insert/update/delete sur ist_zeiten : migration 20261111420200:64–69. Elles bloquent toute écriture directe hors serveur, donc aussi celle que `ist_zeiten_leitung` ouvre. Clé `paie_spiegel_nur_server` = « ein » dans la carte prod. Réserve : M4 doit dire si cette fermeture suffit pour « comme ZF-m4 ». |
| P1 P56 (ZF-06, risques résiduels) | MANQUANT | Voir la liste. |
| P1 P57 (seuil « > » de l'Ist à la minute) | LIVRÉ ÉTEINT | 4e6bcdca6c ; zeitbefund/maIstHinweis.js:26 ; `zeit:ist_hinweis_strikt` en **V3**. Banc : zeitbefund/__tests__/t42-p57-ist-hinweis-strikt.test.js. |
| P1 P58 (fn-retours, pas de `antrag: neu`) | LIVRÉ ÉTEINT | 8611df1ba1 ; abwesenheit/repository.js, luSchalter.js ; `abwesenheit:zurueck_ehrlich` en **V5**. Banc : p58-zurueck-ehrlich.test.js. |
| P1 P59 (PJ-04 = P4 PN-19) | LIVRÉ ÉTEINT | Fermé au registre comme « = P4 PN-19 ». Code : bc7066ccaf ; projekte/logic.js:23 ; `projekte:ist_korrektur_perioden` en **V1** (entrée à 09:24Z). Banc : projekte/__tests__/pn-19-ist-korrektur-perioden.test.js. |
| P1 P60 (L-M12 et banc R3.3) | INCERTAIN | Voir la liste. |
| P1 P61 (Vorschuss C2 jamais atteint) | INCERTAIN | Voir la liste. |

## Total par état (66 lignes P1)

| état | 39 (8) | 40 (13) | 41 (30) | 42 (15) | total |
|---|---|---|---|---|---|
| LIVRÉ | 1 | 6 | 5 | 2 | **14** |
| LIVRÉ ÉTEINT | 7 | 6 | 23 | 6 | **42** |
| GESTE EN ATTENTE | 0 | 1 | 0 | 3 | **4** |
| MANQUANT | 0 | 0 | 1 | 2 | **3** (dont P54 partiel) |
| ABANDONNÉ | 0 | 0 | 0 | 0 | **0** |
| INCERTAIN | 0 | 0 | 1 | 2 | **3** |

En plus : R6 (rattrapage 39) LIVRÉ. Les autres ajouts du rattrapage ne sont pas de la paie : R3 = interrupteur `ecrire:direkt_part` (supabase.js, Akte de projet), R5 = 19 corrections réparties. Je ne les ai pas comptés.

Les 42 LIVRÉ ÉTEINT, par vague : V1 = 1 (P59) · V3 = 27 · V4 = 5 (P03, P03a–d) · V5 = 4 (P01, P02, P35, P58) · V6 = 1 (P33) · HORS-44 = 4 (P17, P26, P47, P48). P36 est en V3, mais sa moitié `lohn:urlaub_kuerzung_entscheidung` est HORS-44.

## MANQUANT

1. **P1 P44 (41)** : une absence sur un jour futur confirmé fait passer la mission en « abgelehnt ».
   - J'ai cherché `abgelehnt` dans bestaetigung/absenz.js (seulement « pendeln »), la clé `abwesenheit:kollision_zukunft_abgelehnt` dans src et supabase (0 résultat), et des bancs qcm-m1 ou p44 (aucun).
   - Le code existe hors du gel : m5/t41-plan-b-1114-r@833479e4c5. Ce commit n'est PAS ancêtre de 4672bbf22b. PORTEURS-PASSE3 l.58 le dit aussi : « LIVRÉ NON POSÉ ».
2. **P1 P54 part (b) (42)** : le plancher légal des congés Teilzeit.
   - La clé `lohn:urlaub_mindest_teilzeit` n'est lue nulle part (src et migrations : 0 lecteur). VAGUES-43 « HORS V3/V4 » le dit aussi.
   - `git grep` de « mindesturlaub », « Teilzeit…mindest » et « Arbeitstage pro Woche » : rien.
   - La décision existe (DECISIONS-PROPRIETAIRE l.91 : champ « Arbeitstage pro Woche », clé AUS). Le code n'est pas écrit.
3. **P1 P56 (42)** : ZF-06, risques résiduels (« case sans ligne miroir ; plan non écrit en 10 s »).
   - J'ai cherché ZF-06, zf06, « résiduel », « Restrisiko », « 10 s », 10000 dans src/modules/zeitbefund et dans les bancs.
   - Je n'ai trouvé que les bancs ZF-06 du 06.11 (audit-remontee/r1-zf06-garde-server-pglite.test.js), antérieurs à la ligne. Aucun commit P56 dans le gel.
   - Le code existe hors du gel : la branche citée par COUVERTURE-PASSE6 l.296 (m3/t42-ma-a-1114@3a098f9bf2). Elle n'est pas ancêtre du gel, et son contenu est en fait P3 P102.

## INCERTAIN

1. **P1 P34 (41)**, A7 : avertir quand on clôture le mois en cours.
   - Le comportement voisin existe depuis le 04.11 (6f0a15447b) : refus avec indication. Voir MonatsAbschluss.jsx:326 et abschluss/logic.js:581.
   - Aucun commit ne porte P1 P34. La numérotation est mêlée avec P3 P34 (= L6, RAPPELS).
   - Il manque : le texte d'A7 (feat/qcm-los-a1). Faut-il un avertissement qui laisse clôturer, ou le refus suffit-il ?
2. **P1 P60 (42)**, L-M12 et banc R3.3.
   - L-M12 : le code est venu au train 24/25 (594804ea10). Il a un banc témoin au 39 : f9f40c20b9, src/__tests__/d2-temoin-39/d2-temoin.test.js.
   - R3.3 : le Lohn-Monat dépose l'agrégat depuis le 08.11 (e7c95b5dc8, 696b304854), banc statistik/__tests__/b-r33-lohnkosten-ablage-am-lohnmonat.test.jsx.
   - Avec git seul, je ne peux pas dire si le « banc rouge R3.3 sans écran Lohn » est vert au gel, ni si FinanzenView est aligné.
   - Le porteur était en collision avec P4 ST-15/ST-19 (PORTEURS-40-43 l.183–195).
   - Il manque : un passage du banc sur le gel, et le verdict de ST-15/ST-19.
3. **P1 P61 (42)**, la feuille Vorschuss C2.
   - Elle est branchée dans le code depuis le 08.11 (203555f811) : App.jsx:20066 et ma-c2-verdrahtung.js:16 (`C2_ANTRAG_TYPEN` contient « vorschuss »). Bancs : ma-einreichen/__tests__/ma-c2-einreichen.test.jsx et c2-antrag-datei.test.jsx.
   - La ligne parle d'un essai « en vrai » (atteinte par la navigation). Git ne peut pas le prouver. Le seul commit cité (5e8d80a674) est une preuve faible, avec un numéro ambigu.
   - Il manque : un parcours NAV37 ou une capture.

## Remarques utiles pour le propriétaire

- Le registre n'a oublié aucune ligne de paie : les 66 lignes ont une trace. Il y a 3 vrais trous de code (P44, P54 b, P56). Pour P44, le code existe sur une branche non posée.
- 4 items sont renvoyés au 44, clé non allumée : P17, P26, P47, P48. P36 l'est à moitié.
- P12 : la fonction est livrée, mais son appel dans App.jsx (jeton du 41) n'est pas posé. Ce n'est pas grave : App.jsx fait déjà le même groupement.
- P55 : je le compte comme livré grâce à S-PAIE-07 (déjà allumé). C'est à confirmer par M4.
- Les migrations 432360, 429943, 432990 et 433000 gardent leur ancien numéro. Le plan disait de les renuméroter à partir de 433200. C'est une simple constatation : je ne l'ai pas vérifiée contre l'ordre réel en base.

PROCHAINE ÉTAPE : CTRL reporte dans BILAN-39-42.md ; M4 tranche P44, P54 b, P56, P34, P12 et P55 ; M5 lance le banc R3.3 (P60).
