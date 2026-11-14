# COUVERTURE passe 3 — TRAIN-41, 1re MOITIÉ (lignes 1 à 66) — part M3.plan-a

M3.plan-a · 14.11, début 17:02Z. **LECTURE SEULE** : aucun code écrit, aucune app ouverte, aucun
navigateur, la prod n'est pas lue, aucun banc joué.
Candidat : **`origin/m4/train41-cand-v2-1114` @a8a77b8ead** (« t41 ba04 · M5.a2-ma · m5/t41-ba04-1114@3a8464a797 »).
Note : la tête a bougé depuis le @ef7531a740 cité par la cascade ; je travaille sur la tête du moment,
et je la nomme à chaque ligne.
Méthode demandée : recherche **PAR CONTENU**, jamais par sha. En pratique le code du candidat porte
l'identifiant de l'item dans ses commentaires (« P1 P21 », « T41 · P1 P19 ») — c'est du contenu de
fichier, pas un message de commit : c'est ma première recherche. Quand elle ne rend rien, je cherche le
**comportement** décrit par le registre (noms de fonctions, de clés, de fiches), et je le dis.
Registre : `travail/M4/plan/registre/TRAIN-41.txt`, lignes 1-66. Liste : `COUVERTURE-40-42.md`.

| l. | item | verdict | où (candidat 41-v2 @a8a77b8ead) |
|---|---|---|---|
| 1 | P1 P17 | **PRÉSENT** | `src/modules/lohn/nachweis.js:1165` (`jeTag`, « P1 P17 (zeit:zf_mineurs, AUS) ») et `:1174` (`if (zfMineursAn())`, week-end planifié) ; interrupteur `src/lib/lohnSchalter1114.js:37` (`zfMineursAn`) ; chevauchement : `src/modules/abwesenheit/logic.js:682` (`abwesenheitUeberschneidung`), `:716` (`UEBERSCHNEIDUNG_TEXT`) |
| 2 | P1 P18 | **PRÉSENT** | `src/modules/zeitbefund/components/Zeiterfassung.jsx:83` (« T41 · P1 P18 · D6 (14.11) ») → composant `IstOhnePerson.jsx` ; banc `src/modules/zeitbefund/__tests__/d6-ohne-person.test.jsx` |
| 3 | P1 P19 | **PRÉSENT** | `src/modules/zeitbefund/adapter.js:244` (« T41 P1 P19 ① (zeit:schicht_fahrt_nachtrag) ») et `:42` (import `schichtFahrtNachtragAn`) ; fiche `docs/schalter/zeit-schicht-fahrt-nachtrag.md:1` (« T41 · P1 P19 = P3 P46 ») |
| 4 | P1 P20 | **PRÉSENT** | `src/modules/durchfuehrung/krankZurueck.js:12` (« Train 41 · P1 P20 (= P4 PN-06), couloir LZ ») ; fiche `docs/schalter/durchfuehrung-krank-zurueck-melden.md:1` (part H3) |
| 5 | P1 P21 | **PRÉSENT** | `src/lib/lohnSchalter1114.js:5` (`lohn:algo_okt_1114` — Büro avec la règle de pause DU JOUR) ; fiche `docs/schalter/lohn-algo-okt-1114.md:1` |
| 6 | P1 P22 | **PRÉSENT** | `src/lib/lohnSchalter1114.js:8` (`lohn:nachweis_eigene_zeilen_1114` — Urlaub/Krank/UP/Feiertag sur leur propre ligne) ; fiche `docs/schalter/lohn-nachweis-eigene-zeilen-1114.md:1` |
| 7 | P1 P23 | **PRÉSENT** | `src/modules/lohn/buero.js:312` (`bueroUeberlappungGrenze(alt, ein)`, « P1 P23 (W1D.1, lohn:buero_ueberlappung…) ») ; fiches `docs/schalter/lohn-buero-einsatz-rueckfrage-1114.md:1` et `lohn-buero-ueberlappung-server.md:35` (« Côté app (P1 P23, train 41) ») |
| 8 | P1 P24 | **PRÉSENT** | `src/modules/lohn/bruttoHinweis.js:2` (« 14.11.2026 · P1 P24, couloir LE-a ; source QCM K18.25 ») ; fiche `docs/schalter/lohn-brutto-hinweis.md:1` |
| 9 | P1 P25 | **PRÉSENT** | `scripts/v10/gardes/gate-sweep.mjs:566` et `:3282` (« train 41 · P1 P25 — UNE PREUVE QUI NE TOURNE PAS N'EST PAS… », `spiegelHelfer`) |
| 10 | P1 P26 | **PRÉSENT** | fiche `docs/schalter/kv-spiegel-azkeinstellungen.md:1` (« P1 P26, train 41 ») ; miroir `src/data/kvLeseQuellen.js:207` (`azkeinstellungen` → `state:azkeinstellungen`) |
| 11 | P1 P27 | **PRÉSENT** | `src/lib/sperrLesung.js:22` (« P1 P27, couloir LE-a — read_from["lohn:sperre_failclosed"], AUS par défaut ») et `src/modules/abschluss/repository.js:469` ; fiche `docs/schalter/lohn-sperre-failclosed.md:1` |
| 12 | P1 P28 | **PRÉSENT** | `src/modules/lohn/components/monatGeteilt.js:2` (« P1 P28, couloir LE-a ; source K3 Bereich 16-M1 ») ; fiche `docs/schalter/lohn-monat-geteilt.md:1` |
| 13 | P1 P29 | **PRÉSENT** | `src/modules/lohn/bueroExportVermerk.js:13` (« P1 P29, couloir LE-a ») ; fiche `docs/schalter/buero-datev-vermerk-monat.md:1` |
| 14 | P1 P30 | **PRÉSENT** | `src/modules/lohn/buero.js:1469` (« part P1 P30 (couloir LE-a, lohnein ; écrite par LM, écrivain de buero.js) — 16-M6 ») ; fiche `docs/schalter/buero-monat-uebernehmen-sammel.md:1` |
| 15 | P1 P31 | **PRÉSENT** | `src/modules/lohn/bueroExportVermerk.js:16` (« + P1 P31 (16-K2) : l'interrupteur "taux Büro à un seul endroit" vit ici aussi ») ; fiche `docs/schalter/lohn-buero-satz-ein-ort.md:1` |
| 16 | P1 P32 | **PRÉSENT** | `src/modules/lohn/lohnSegmentMerken.js:2` (« P1 P32, couloir LE-a ; source K3 Bereich 16-K4 ») ; fiche `docs/schalter/lohn-segment-merken.md:1` |
| 17 | P1 P33 | **ABSENT du candidat, LIVRÉ @`m5/t41-LE-a-1114-r`@`f18fc3631e`** — voir note ① | dans le candidat, l'archivage du coût salarial EXISTE (`src/modules/statistik/lohnkosten.js:222`, `lohnkostenAblegen`, écran `LohnkostenAblage.jsx`) mais n'est appelé QUE depuis `StatistikBereich.jsx:370`, **jamais depuis la clôture**. Le déclencheur est livré ailleurs : `f18fc3631e` (m5/t41-LE-a-1114-r) ajoute `docs/schalter/abschluss-lohnkosten-beim-abschluss.md` (absent du candidat), touche `MonatsAbschluss.jsx`, `LohnBereich.jsx`, `statistik/lohnkosten.js` et pose le banc `p33-lohnkosten-beim-abschluss.test.js`. Porteur au registre : **LE** |
| 18 | P1 P34 | **PRÉSENT** | `src/modules/abschluss/repository.js:461-462` (`LAUFENDER_MONAT_ZU_SCHALTER = "abschluss.laufender_monat_zu"`, `laufenderMonatZuAn()`), lu par `schliessen` ; fiche `docs/schalter/abschluss-laufender-monat-zu.md:1`. Note : la fiche l'attribue à FAUTE-A2-partiels-20 (M2.a2-durch, 13.11) — le comportement est là, le porteur au registre est LE |
| 19 | P1 P35 | **PRÉSENT** — ⚠ corrigé, voir note ⑦ | fiche `docs/schalter/statistik-befund-nach-abschluss.md` (clé `statistik.befund_nach_abschluss`, QCM K0304.11b) ; code `src/modules/statistik/befunde.js:84` (`BEFUND_NACH_ABSCHLUSS_SCHALTER`, `monatsTor` prend un 3e paramètre `nachAbschlussErlaubt`) ; banc `src/__tests__/t41-c2a/p35-befund-nach-abschluss.test.js`. Client seul, aucune migration → **pas de ligne ETAT-CIBLE**, conforme à la règle du 12:07Z. Porteur : **LE** (couloir C2a) |
| 20 | P1 P36 | **PRÉSENT** | `src/modules/lohn/components/AbwesenheitHinweise.jsx:25` (`urlaubKuerzungAusgeblendet()` + `urlaubKuerzungEntscheidungAn()`) ; fiche `docs/schalter/lohn-urlaub-kuerzung-entscheidung.md` ; banc `src/modules/lohn/__tests__/hotfix-b5/b5-kuerzung-ausblenden.test.js` (la variante « masquer ») |
| 21 | P1 P37 | **PRÉSENT** | `src/modules/abwesenheit/luSchalter.js:15` (`JAHRESWECHSEL: "urlaub:jahreswechsel_18h"` — « P1 P37 · 18-H1/H4 ») ; écran `src/modules/verwaltung/components/UrlaubJahreswechselKnopf.jsx:2` ; fiche `docs/schalter/urlaub-jahreswechsel-18h.md:1` |
| 22 | P1 P38 | **PRÉSENT** | `src/modules/abwesenheit/luSchalter.js:13` (`KONTOJAHR_ANZEIGE: "urlaub:kontojahr_anzeige"` — « P1 P38 · 18-K1 ») ; fiche `docs/schalter/urlaub-kontojahr-anzeige.md:1` |
| 23 | P1 P39 | **PRÉSENT** | `src/legacy/App.jsx:404` (import `UebertragVerfallWaechter`) et `:19746` (`gespraech: luAn(LU_SCHALTER.GESPRAECH_GLOCKE) ? […]`) ; fiche `docs/schalter/urlaub-uebertrag-verfall-waechter.md:1` (les DEUX clés : `urlaub:uebertrag_verfall_waechter` et `antraege:gespraech_glocke`) |
| 24 | P1 P40 | **PRÉSENT** | fiche `docs/schalter/abwesenheit-resturlaub-spalte.md:1` (colonne Resturlaub + Krank en jours calendaires) ; écran `src/modules/abwesenheit/components/AbwesenheitenView.jsx:41` (`Familie({… rest })`) |
| 25 | P1 P41 | **PRÉSENT** — ⚠ corrigé, voir note ⑦ | `src/modules/abwesenheit/repository.js:199` : `auNachreichen({ id, fileId, fname, akteur, jetzt, schreibe })` ; plus l'écran `MaAuNachreichen.jsx` et `maAu.js`. Le dépôt après coup de l'AU existe bien dans le candidat. (= P3 P56, rendu par ma-a @`8c5c121b50`.) Porteur au registre : **LU** |
| 26 | P1 P42 | **PRÉSENT** (4 comportements sur 4) — ⚠ corrigé, voir note ② | 02-M1 : `docs/schalter/abwesenheit-zurueck-ehrlich.md:4` (`abwesenheitTor.zurueckziehen`). 02-K2 : `docs/schalter/antraege-form-check.md:25` (`bis_vor_von`, `abwesenheitDatumFehler`). **02-M2** : `src/modules/abwesenheit/components/MaAntragAktionen.jsx:19-25` (le motif du refus et de la Rückfrage est affiché, avec le bouton vers le chat). **02-K4** : `src/legacy/App.jsx:22017` (`formularAusgeben(html, { oeffnen, herunterladen })` + `aus.meldung`), banc `src/modules/abwesenheit/__tests__/k3-ma-antraege.test.js:61` « window.open gibt null (WebView/PWA) : Datei herunterladen und sagen ». Porteur : **LU** |
| 27 | P1 P43 | **PRÉSENT** | `src/modules/abwesenheit/luSchalter.js:16` (`OP_ID_EINMAL: "urlaub:op_id_einmal"` — « P1 P43 · d3-19 ») ; `src/modules/verwaltung/components/VerwaltungBereich.jsx:1903` (« Bereits gebucht — nichts geändert ») ; fiche `docs/schalter/urlaub-op-id-einmal.md:1` ; banc `src/modules/verwaltung/__tests__/p43-urlaub-op-id.test.js` |
| 28 | P1 P44 | **ABSENT du candidat, LIVRÉ @`m5/t41-plan-b-1114-r`@`833479e4c5`** | dans le candidat, `src/modules/bestaetigung/absenz.js` existe mais ne porte PAS la règle : les listes de statuts (`befehle.js:59`, `src/lib/ketten/abwesenheit.js:204`) ont les deux valeurs, rien ne les relie au jour futur confirmé. La règle est livrée sur `m5/t41-plan-b-1114-r` : `absenz.js:70` (« P3 P48 (= P1 P44) »), fiche `docs/schalter/abwesenheit-kollision-zukunft-abgelehnt.md` et banc `p48-abwesenheit-zukunft-abgelehnt.test.js` — **les trois absents du candidat** (+48/-6 sur `absenz.js`). Porteur : **LU** |
| 29 | P1 P45 | **PRÉSENT** | `docs/schalter/ma.startpunkt_meldung.md:3` : « Item : P3 P60 (= P1 P45), train 41, couloir C-MA-a. Source `feat/qcm-m1 @42657836eb` (QCM B9) ». La ligne est donc portée par C-MA-a, conformément à la décision M3 de 12:27Z (P41/P42/P45 → ma-a) |
| 30 | P1 P46 | **PRÉSENT** | `src/modules/abwesenheit/components/MaUrlaubAenderung.jsx:23` et son appelant `MaAntragZurueckziehen.jsx:31` (`antrag.typ === "urlaub" && antrag.status === "genehmigt"`) ; fiche `docs/schalter/abwesenheit-aenderung-nach-genehmigung.md:3` avec la migration `20261113432320_t06_urlaub_aenderung_garde.sql` |
| 31 | P2 A5 | **PRÉSENT** | fiche `docs/schalter/ma-schutz-kontoart.md:1` ; `docs/schalter/ETAT-CIBLE.json:1448` ; migration `20261113433010_e7_k1_ma_schutz_kontoart.sql` |
| 32 | P2 A6 | **PRÉSENT** | `src/modules/rechte/RechteMatrix.jsx:162` : `import { maSpalteGesperrt, maSchutzAn } from "../../lib/rechteMaSpalte.js";   // A6 (41) : K1-MA-SCHUTZ, colonne Mitarbeiter…` — la part client suit bien `ma:schutz_kontoart`, comme le demande le registre |
| 33 | P2 A7 | **PRÉSENT** | fiche `docs/schalter/notation-note-korrigieren-server.md:1` ; `ETAT-CIBLE.json:1457` (`notation:note_korrigieren_server`) |
| 34 | P2 A8 | **PRÉSENT** | migration `supabase/migrations/20261113433210_f94_gf_fuehrerschein_standard.sql` (« Standard wiederherstellen » ne reprend plus `sonder.fuehrerschein_pflegen`) ; base ancienne : `20261111308000_gf_fuehrerschein_pflegen.sql` |
| 35 | P2 A14 | **PRÉSENT** | migration `supabase/migrations/20261113433270_a14_rechte_setzen_rollenname.sql` (le nom de rôle et le mot « chefin » dans le message SQL) |
| 36 | P2 A15 | **PRÉSENT** | `src/lib/rechte.js:206` (« SEULEMENT AVEC UNE SESSION. Interrupteur `rechte_rt_sitzung` ») et `:123` (`const nurMitSitzung = RT_SITZUNG`) ; fiche `docs/schalter/rechte-rt-sitzung.md:1` et `:40` (`VITE_RECHTE_RT_SITZUNG=an`) |
| 37 | P2 B1 | **PRÉSENT** | fiche `docs/schalter/verlauf-austritt-satz-maske.md:17` (migration `20261113432360`, RPC et lecture directe) ; `ETAT-CIBLE.json:1403` |
| 38 | P2 B3 | **PRÉSENT** | `src/modules/datencenter/hooks.js:275` (« le DIT ("Stand nicht gelesen") au lieu d'afficher un chiffre faux ») ; `src/modules/datencenter/components/DatencenterView.jsx:714` (`dz.statusUngelesen`) ; fiche `docs/schalter/datencenter-nur-sichtbare-quellen.md:32` |
| 39 | P2 B11 | **PRÉSENT** | `src/data/repositories/auditMappe.js:90` : `.find((p) => p && !String(p).includes("@")) || null,   // B11/F16 (14.11) : un nom affiché, jamais un e-mail` |
| 40 | P2 B12 | **PRÉSENT** | `scripts/v10/lauf4/namen-rollen.mjs` (table de RÔLES à la place des noms en clair ; `--pruefen` dit sans écrire) ; c'est bien la purge des champs « wer » demandée |
| 41 | P2 B15 | **PRÉSENT** | fiche `docs/schalter/notation-dispo-zusammenfassung.md:1` ; `ETAT-CIBLE.json:1502` (`notation:dispo_zusammenfassung`). Rappel du registre : part 41 = 432970, part 42 = 433320 |
| 42 | P2 B16 | **PRÉSENT** | fiche `docs/schalter/geld-sicht.md:13` (`geld_sicht.material` : Preis, Nebenkosten, **Kaution**, Endkosten, Mietschein) et `:22` (`material.miete_geld` pour 5 rôles) |
| 43 | P2 C2 | **PRÉSENT** | fiche `docs/schalter/konto-eine-fiche-ein-konto.md:1` (`= "ein"`, G38) ; `ETAT-CIBLE.json:1466` |
| 44 | P2 C5 | **PRÉSENT** | fiche `docs/schalter/anmeldung-speicher_voll_raeumen.md:7` (`src/lib/sitzungsmagazin.js`, `istSpeicherVoll`) et `:30` (la cause : le `QuotaExceededError` du navigateur pris pour le 402 de Supabase) |
| 45 | P2 C6 | **PRÉSENT** | fiche `docs/schalter/auth-passwort-zehn.md:1` et `:11` (« mindestens 10 Zeichen », message « Passwort: mindestens 10 Zeichen ») — c'est l'interrupteur T-02 du registre |
| 46 | P2 C8 | **PRÉSENT** | `src/legacy/App.jsx:1349` : `setVerlaufAkteur({…, maId: account?.…})` pour la session de bureau |
| 47 | P2 C9 | **PRÉSENT** | `src/modules/assistent/components/AssistentFrage.jsx:621` : `konto: kontext && kontext.kontoId,   // 477-7.3 (L-REFUS-8) : la réponse va au COMPTE qui a demandé` ; relais `src/modules/smart/auftragRepository.js:42` (`kontoSchluessel`). **Et `src/modules/verwaltung/akteNoetig.js` est ABSENT du candidat** — conforme à la décision du 13:55Z : C9 ne le crée pas, il relève de H7 au 42 |
| 48 | P2 D5 | **PRÉSENT** | migration `supabase/migrations/20261113433230_g42_kv_spiegel_fehler_alarm.sql:105` (lit `read_from["kv.spiegel_fehler_alarm"]`) ; `ETAT-CIBLE.json:1475` |
| 49 | P2 D6 | **PRÉSENT** | `ETAT-CIBLE.json:825` (`stunden_ohne_plan_write`) ; fiche `docs/schalter/fautes-serveur-1112.md:56` (« qui perd l'écriture des heures, et combien de comptes actifs ») |
| 50 | P2 D7 | **PRÉSENT** | fiche `docs/schalter/lohn-abschluss-journal-nur-anfuegen.md:1` (`= "ein"`, SECURITY DEFINER, `search_path` fixe, pas d'EXECUTE pour `public`) ; `ETAT-CIBLE.json:1385` |
| 51 | P2 D8 | **PRÉSENT** | migration `supabase/migrations/20261111426000_s_rt_app_state_stempel_server.sql` (M2.s-realtime, S-RT-01/02/03) ; fiche `docs/schalter/app-state-stempel.md:1` ; `supabase/functions/konfig/index.ts:247` cite la double porte 426100 |
| 52 | P2 E5 | **PRÉSENT** | `src/lib/elementSid.js` (clé stable, listé aussi dans `scripts/porte-rendu.couloirs.json:117`) ; `src/data/repositories/auditMappe.js:105` : `…(istElementSid(x.sid) ? { sid: x.sid } : {}),   // LOT C : la sid de naissance survit…` |
| 53 | P2 F3 | **PRÉSENT** — ⚠ corrigé, voir note ④ | la vidange par paquets de 50 EST là : `src/lib/verlauf.js:1666`, dans `eventlogZurTuer` → `for (…) { let n = Math.min(50, gueltig.length - i); while (n > 1 && JSON.stringify(…).length > 480000) n = Math.ceil(n / 2); await tabelleAnhaengen(…) }` (≤ 512 Ko par appel, porte `verlauf_anhaengen`, `EVENTLOG_RAND = 50` à `:179`). Avec la table d'archive T20 (`docs/schalter/verlauf-archiv-tabelle.md:4`, migration `20261112402120`) et la clause 480 (`verlauf.js:30`, `:36`), la ligne est couverte. Porteur : VERLAUF |
| 54 | P2 F5 | **PRÉSENT** — ⚠ corrigé, voir note ⑦ | le domaine `stammdaten` est bel et bien écrit au Verlauf, mais depuis les écrans, pas depuis `src/lib/verlauf.js` : `src/modules/stammdaten/StammdatenSchirm.jsx:223, :356, :488, :835, :847, :873, :881, :934, :938, :968`, `src/modules/lohn/bueroPersonal.js:271, :318, :377, :396`, `src/modules/verwaltung/mitarbeiterAnlegen.js:68`, `src/lib/einsatzbereich.js:106`, `src/legacy/App.jsx:2820, :2922`, et la bascule D5 `src/lib/umzug/d5Zeilen.js:46` (+ migration `20261031500000_umzug_d5_stammdaten_zeilen.sql:73`). Reste vrai et à signaler : `supabase/functions/konfig/index.ts:60-62` ne contient pas « verlauf » (FAUTE du 12.11) — autre ligne, même famille d'oubli. Porteur : **jeton** |
| 55 | P2 F9 | **PRÉSENT** | `src/modules/verlauf/aktionen.js:796` (`protokolle_geloescht: "Protokolle gelöscht"`) et `src/lib/backup.js:1440` (la cloche passe par `notificationsRepository`). Conforme à la décision du 13:08Z, qui exige le banc du comportement neuf avant la fusion |
| 56 | P2 G5 | **PRÉSENT** | fiche `docs/schalter/offline-ausstand_verfall.md:1` (`offline:ausstand_verfall` — une saisie hors ligne de plus de 7 jours est retenue) |
| 57 | P2 G7 | **PRÉSENT EN PARTIE** | la part « numéros serveur » est là : fiche `docs/schalter/nummern-server.md:1` et `:11` (« Nichts wird umnummeriert, keine rückwirkende Lücke », le client envoie `boden`). La ligne dit « le reste des 26 commits » : je ne peux pas prouver par contenu qu'ils y sont **tous**. Porteur : SOCLE-RESEAU |
| 58 | P2 H1 | **PRÉSENT** | fiche `docs/schalter/verlauf-ein-lesen.md:3` : migration `20261113433260_m3_verlauf_seite_brut.sql` ; `:15` (la lecture LARGE passe par la porte `verlauf_seite_brut`) ; `:38-39` (contrôle `to_regprocedure` + pas d'EXECUTE pour `anon`) |
| 59 | P2 H4 | **PRÉSENT** | `src/lib/imLeerlauf.js:50-51` : « les appelants (`src/lib/kraftstoffVorladen.js` et `src/main.jsx`) qui décalent le préchargement Kraftstoff et le premier contrôle de la veille de version » — c'est C1b et C4 ; banc cité `src/__tests__/l-perf-1111/c1b-kraftstoff-nach-bedienbar.test.js` |
| 60 | P2 H5 | **PRÉSENT** | `src/legacy/App.jsx` porte **67** occurrences de `faul(` (chargement à la demande) ; le script de pose `scripts/reprise/m1-app-pose.mjs:19-20` montre la forme déposée. La part « 8 semeurs de démo à la demande » suit la même mécanique |
| 61 | P2 H6 | **PRÉSENT** | `src/lib/maStartPlan.js:139` (`export function wennMaSteht(fn, { win…, spaetestens = 30000 })`) et `:131` (« appelle `fn` une fois, dès que les onglets du salarié sont… ») ; `src/lib/teilVorab.js` (listé `porte-rendu.couloirs.json:74`) ; fiche `docs/schalter/perf-ma-heute-wartet.md:3` |
| 62 | P2 H8 | **PRÉSENT** | `vite.config.js:9` : `import { registerProjektionPlugin } from './scripts/lib/register-projektion.mjs'   // PERF 05.11.2026 : les registres…` ; le plugin lui-même `scripts/lib/register-projektion.mjs:130` (`name: "josan-register-projektion"`), banc cité `src/__tests__/perf-0511/diagnose-register-projektion.test.jsx` |
| 63 | P2 I3 | **PRÉSENT** — ⚠ corrigé, voir note ⑤ | `sGetPraefix` EST dans `src/lib/storage.js:582`, et le signalement y est explicite en commentaire `:578-581` : « HORS LIGNE, elle LÈVE. Rendre `[]` ferait lire “aucune archive” là où il faut lire “je n'ai pas pu savoir” : c'est l'appelant qui décide quoi faire de son ignorance, jamais cette fonction à sa place. » Elle jette aussi sur préfixe vide (`:583`). Avec `sGetViele` (`:521`, `EINZELN_PARALLEL=6`) et `leseBuendel` (`:422`), la ligne est couverte. Porteur : SOCLE-RESEAU |
| 64 | P2 J1 | **PRÉSENT** | fiche `docs/schalter/ui-barrierefrei.md:1` (« M3.css37b, 13.11.2026 — T31 Rest, Zug 38 ») ; code `src/lib/dialogFokus.js` (fenêtres et boutons « fermer » au clavier et au lecteur d'écran). La part App.jsx passe par le jeton, comme le dit le registre |
| 65 | P2 K1 | **PRÉSENT** | `src/diagnose/gate-sweep.json:12` et `:15` : les sommes portent une colonne `nichtGespielt` (et `blockiert`, `ohneObjekt`, `keinN…`) — chaque contrôle non joué est compté à part ; `scripts/lib/register-projektion.mjs:5` sert `gate-sweep.json` ET `seiten-abdeckung.json` |
| 66 | P2 L4 | **PRÉSENT** | `src/modules/koordination/components/KoordinationWaechter.jsx:122` : « DERRIÈRE L'INTERRUPTEUR `read_from["todo:frist_erinnerung"]` » ; la cloche part par `notificationsRepository` (`:42`) |

## Notes
① **P1 P33 — le déclencheur est livré, mais PAS dans le candidat.** Le registre demande que le coût
salarial par chantier soit « archivé **tout seul** à la clôture du mois de paie ». Dans le candidat,
la brique existe (`lohnkostenAblegen`, son écran, son droit `schreiben.lohnkosten_ablage`) mais part
de l'écran Statistiques : `git grep lohnkostenAblegen` ne rend aucun appel depuis `src/modules/abschluss/`.
Le déclencheur, lui, est bien fait : `f18fc3631e` sur `m5/t41-LE-a-1114-r`. Donc **ABSENT du candidat,
LIVRÉ** — ce n'est pas la même chose que « jamais fait », et c'est au train de le ramasser.
Ne pas confondre avec `statistik:lohnkosten_server` (migration `20261113433299`, ST-12) : c'est la
lecture serveur du coût par chantier, une autre ligne.
② **P1 P42 est une ligne à quatre comportements** (02-M1, 02-M2, 02-K2, 02-K4) : **les quatre sont là.**
J'avais compté 02-M2 et 02-K4 manquants ; c'était faux, voir ⑦. Une ligne du registre n'est couverte
que quand tout ce qu'elle nomme l'est — ici, elle l'est.

③ **Limite de ma mesure, dite franchement.** Je prouve la PRÉSENCE par le contenu des fichiers du
candidat. Je ne prouve pas que le comportement est juste : je n'ai joué aucun banc (consigne lecture
seule). Un « PRÉSENT » ici veut dire « le code et sa clé sont dans le candidat, à cet endroit », pas
« l'item est fini ». Inversement, un « ABSENT » peut être un comportement livré sous un autre nom que
celui du registre : pour les quatre (P33 déclencheur, P35, P41, P44) j'ai cherché le comportement et
pas seulement l'identifiant, et je donne ci-dessus ce que j'ai trouvé à la place.

## Avancement
**Lignes 1 à 66 FAITES** — toute ma part, puis **repassées** à la demande de M3 (17:07Z).
Compte corrigé : **63 PRÉSENT**, **1 PRÉSENT EN PARTIE** (l.57 P2 G7),
**2 ABSENT DU CANDIDAT MAIS LIVRÉS** (l.17 P1 P33 pour son déclenchement @`m5/t41-LE-a-1114-r`@`f18fc3631e` ;
l.28 P1 P44 @`m5/t41-plan-b-1114-r`@`833479e4c5`). **Aucune ligne « JAMAIS FAIT ».**
Compte précédent, faux, à ne plus utiliser : 57 / 4 / 5 — voir ⑦.
La 2e moitié (l.67 à 198) est la part de M3.app37.

④ **P2 F3 — corrigé.** La vidange par paquets de 50 est à `src/lib/verlauf.js:1666` (dans
`eventlogZurTuer`, qui pousse l'eventlog vers la porte `verlauf_anhaengen` par tranches de 50, en
divisant la tranche tant qu'elle dépasse 480 Ko). Je ne l'avais pas trouvée parce que je cherchais un
MOT (`paket`, `buendel`, `archiv`) au lieu du simple nombre `50` dans le fichier.

⑤ **P2 I3 — corrigé.** `sGetPraefix` est bien dans `src/lib/storage.js` (`:582`), et le signalement
des erreurs de lecture y est écrit noir sur blanc au-dessus (`:578-581`) : hors ligne, la fonction
LÈVE au lieu de rendre `[]`. Je ne l'avais pas vue : ma recherche avait été tronquée avant d'arriver
aux chemins `src/` (voir ⑦).

⑥ **Un point utile pour CTRL, trouvé en passant** : `src/modules/verwaltung/akteNoetig.js` est ABSENT
du candidat 41-v2. C'est exactement ce que la décision du 13:55Z demande (C9 ne crée pas ce fichier ;
ce qui lit la Personalakte relève de H7, au 42). La couverture du 41 ne doit donc pas le réclamer.

⑦ **MES ERREURS, et leurs deux causes.** Sept lignes de ma première passe étaient fausses : P35, P41,
F5 comptées ABSENTES alors qu'elles sont PRÉSENTES ; F3, I3, P42 (02-M2 et 02-K4) comptées « en
partie » alors qu'elles sont complètes. Je ne les répare pas en silence, parce que CTRL s'appuie sur
ce tableau.
**Cause 1 — j'ai tronqué la sortie avant de filtrer.** Un `head -4` sur un `git grep` qui rend d'abord
`docs/…` (l'ordre alphabétique) coupe les chemins `src/…` qui portaient la preuve. C'est ce qui a
perdu P41 et I3. Règle que j'applique depuis : jamais de `head` avant le filtre, seulement après.
**Cause 2 — un octet non-ASCII dans un motif `grep -E`.** Le `ü` de `'rueckfrage|rückfrage'` a cassé
l'alternative entière, qui n'a plus rien rendu. C'est ce qui a perdu 02-M2. Règle : motifs ASCII seuls.
**S'y ajoute un défaut de portée**, le même deux fois : j'ai cherché P35 dans `src/modules/abschluss/`
alors que sa fiche est `statistik-befund-nach-abschluss.md` (couloir C2a), et F5 dans `src/lib/verlauf.js`
alors que le domaine `stammdaten` est écrit depuis les écrans. Chercher le comportement là où je crois
qu'il devrait être, et pas dans tout l'arbre, fabrique des ABSENT.
