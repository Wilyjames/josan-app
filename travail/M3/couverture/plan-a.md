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
| 17 | P1 P33 | **ABSENT (le déclenchement)** — voir note ① | l'archivage du coût salarial EXISTE : `src/modules/statistik/lohnkosten.js:222` (`lohnkostenAblegen`) et son écran `src/modules/statistik/components/LohnkostenAblage.jsx` ; mais il n'est appelé QUE depuis `src/modules/statistik/components/StatistikBereich.jsx:370`, **jamais depuis la clôture du mois**. Porteur au registre : **LE** (TRAIN-41 l.17) |
| 18 | P1 P34 | **PRÉSENT** | `src/modules/abschluss/repository.js:461-462` (`LAUFENDER_MONAT_ZU_SCHALTER = "abschluss.laufender_monat_zu"`, `laufenderMonatZuAn()`), lu par `schliessen` ; fiche `docs/schalter/abschluss-laufender-monat-zu.md:1`. Note : la fiche l'attribue à FAUTE-A2-partiels-20 (M2.a2-durch, 13.11) — le comportement est là, le porteur au registre est LE |
| 19 | P1 P35 | **ABSENT** | aucune trace d'un Befund (ni de sa tâche) autorisé à naître dans un mois clos sans en changer les chiffres : ni dans `src/modules/abschluss/`, ni en fiche. Porteur au registre : **LE** (TRAIN-41 l.19) |
| 20 | P1 P36 | **PRÉSENT** | `src/modules/lohn/components/AbwesenheitHinweise.jsx:25` (`urlaubKuerzungAusgeblendet()` + `urlaubKuerzungEntscheidungAn()`) ; fiche `docs/schalter/lohn-urlaub-kuerzung-entscheidung.md` ; banc `src/modules/lohn/__tests__/hotfix-b5/b5-kuerzung-ausblenden.test.js` (la variante « masquer ») |
| 21 | P1 P37 | **PRÉSENT** | `src/modules/abwesenheit/luSchalter.js:15` (`JAHRESWECHSEL: "urlaub:jahreswechsel_18h"` — « P1 P37 · 18-H1/H4 ») ; écran `src/modules/verwaltung/components/UrlaubJahreswechselKnopf.jsx:2` ; fiche `docs/schalter/urlaub-jahreswechsel-18h.md:1` |
| 22 | P1 P38 | **PRÉSENT** | `src/modules/abwesenheit/luSchalter.js:13` (`KONTOJAHR_ANZEIGE: "urlaub:kontojahr_anzeige"` — « P1 P38 · 18-K1 ») ; fiche `docs/schalter/urlaub-kontojahr-anzeige.md:1` |
| 23 | P1 P39 | **PRÉSENT** | `src/legacy/App.jsx:404` (import `UebertragVerfallWaechter`) et `:19746` (`gespraech: luAn(LU_SCHALTER.GESPRAECH_GLOCKE) ? […]`) ; fiche `docs/schalter/urlaub-uebertrag-verfall-waechter.md:1` (les DEUX clés : `urlaub:uebertrag_verfall_waechter` et `antraege:gespraech_glocke`) |
| 24 | P1 P40 | **PRÉSENT** | fiche `docs/schalter/abwesenheit-resturlaub-spalte.md:1` (colonne Resturlaub + Krank en jours calendaires) ; écran `src/modules/abwesenheit/components/AbwesenheitenView.jsx:41` (`Familie({… rest })`) |
| 25 | P1 P41 | **ABSENT** | aucun « AU nachreichen » pour la Krankmeldung du MA (ni dépôt après coup, ni Verlauf, ni cloche) : les seules occurrences de `nachreichen` concernent le LN, le Bautagebuch et le Kraftstoff. Porteur au registre : **LU** (TRAIN-41 l.26) |
| 26 | P1 P42 | **PRÉSENT EN PARTIE** — voir note ② | 02-M1 (retirer une demande ouverte) : `docs/schalter/abwesenheit-zurueck-ehrlich.md:4` (`abwesenheitTor.zurueckziehen`). 02-K2 (« Bis » jamais avant « Von ») : `docs/schalter/antraege-form-check.md:25` (règle `bis_vor_von`, `abwesenheitDatumFehler`). **02-M2** (lire le motif d'un refus / Rückfrage) et **02-K4** (formulaire Urlaub imprimable en WebView) : pas trouvés. Porteur : **LU** |
| 27 | P1 P43 | **PRÉSENT** | `src/modules/abwesenheit/luSchalter.js:16` (`OP_ID_EINMAL: "urlaub:op_id_einmal"` — « P1 P43 · d3-19 ») ; `src/modules/verwaltung/components/VerwaltungBereich.jsx:1903` (« Bereits gebucht — nichts geändert ») ; fiche `docs/schalter/urlaub-op-id-einmal.md:1` ; banc `src/modules/verwaltung/__tests__/p43-urlaub-op-id.test.js` |
| 28 | P1 P44 | **ABSENT** | rien qui fasse passer une mission à « abgelehnt » (au lieu de « pendeln ») pour une absence sur un jour futur confirmé : les listes de statuts (`src/modules/bestaetigung/befehle.js:59`, `src/lib/ketten/abwesenheit.js:204`) portent les deux valeurs, mais aucune règle ne les relie à ce cas. Porteur au registre : **LU** (TRAIN-41 l.28) |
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
| 53 | P2 F3 | **PRÉSENT EN PARTIE** — voir note ④ | la lecture d'archive par table existe : fiche `docs/schalter/verlauf-archiv-tabelle.md:4` (migration `20261112402120_t20_verlauf_archiv_tabelle.sql`, code `src/lib/verlaufArchivTabelle.js`), et `src/lib/verlauf.js:30`, `:36` (clause 480, l'archive ne se réécrit plus en entier). **Je n'ai pas isolé la vidange PAR PAQUETS DE 50 que nomme le registre.** Porteur : VERLAUF |
| 54 | P2 F5 | **ABSENT** | rien qui ajoute le domaine `stammdaten` au Verlauf du profil Verwaltung (AV-18) : `src/lib/verlauf.js` ne cite les Stammdaten qu'en commentaire de démarrage (`:214`, `:246`). À signaler : `docs/schalter/T22-PLAN.json:84` dit qu'une liste `DOMAENEN` voisine (`supabase/functions/konfig/index.ts:60-62`) **ne contient pas non plus « verlauf »**, avec une FAUTE envoyée le 12.11 — ce n'est pas la même ligne, mais c'est la même famille d'oubli. Porteur au registre : **jeton** (TRAIN-41 l.54) |
| 55 | P2 F9 | **PRÉSENT** | `src/modules/verlauf/aktionen.js:796` (`protokolle_geloescht: "Protokolle gelöscht"`) et `src/lib/backup.js:1440` (la cloche passe par `notificationsRepository`). Conforme à la décision du 13:08Z, qui exige le banc du comportement neuf avant la fusion |
| 56 | P2 G5 | **PRÉSENT** | fiche `docs/schalter/offline-ausstand_verfall.md:1` (`offline:ausstand_verfall` — une saisie hors ligne de plus de 7 jours est retenue) |
| 57 | P2 G7 | **PRÉSENT EN PARTIE** | la part « numéros serveur » est là : fiche `docs/schalter/nummern-server.md:1` et `:11` (« Nichts wird umnummeriert, keine rückwirkende Lücke », le client envoie `boden`). La ligne dit « le reste des 26 commits » : je ne peux pas prouver par contenu qu'ils y sont **tous**. Porteur : SOCLE-RESEAU |
| 58 | P2 H1 | **PRÉSENT** | fiche `docs/schalter/verlauf-ein-lesen.md:3` : migration `20261113433260_m3_verlauf_seite_brut.sql` ; `:15` (la lecture LARGE passe par la porte `verlauf_seite_brut`) ; `:38-39` (contrôle `to_regprocedure` + pas d'EXECUTE pour `anon`) |
| 59 | P2 H4 | **PRÉSENT** | `src/lib/imLeerlauf.js:50-51` : « les appelants (`src/lib/kraftstoffVorladen.js` et `src/main.jsx`) qui décalent le préchargement Kraftstoff et le premier contrôle de la veille de version » — c'est C1b et C4 ; banc cité `src/__tests__/l-perf-1111/c1b-kraftstoff-nach-bedienbar.test.js` |
| 60 | P2 H5 | **PRÉSENT** | `src/legacy/App.jsx` porte **67** occurrences de `faul(` (chargement à la demande) ; le script de pose `scripts/reprise/m1-app-pose.mjs:19-20` montre la forme déposée. La part « 8 semeurs de démo à la demande » suit la même mécanique |
| 61 | P2 H6 | **PRÉSENT** | `src/lib/maStartPlan.js:139` (`export function wennMaSteht(fn, { win…, spaetestens = 30000 })`) et `:131` (« appelle `fn` une fois, dès que les onglets du salarié sont… ») ; `src/lib/teilVorab.js` (listé `porte-rendu.couloirs.json:74`) ; fiche `docs/schalter/perf-ma-heute-wartet.md:3` |
| 62 | P2 H8 | **PRÉSENT** | `vite.config.js:9` : `import { registerProjektionPlugin } from './scripts/lib/register-projektion.mjs'   // PERF 05.11.2026 : les registres…` ; le plugin lui-même `scripts/lib/register-projektion.mjs:130` (`name: "josan-register-projektion"`), banc cité `src/__tests__/perf-0511/diagnose-register-projektion.test.jsx` |
| 63 | P2 I3 | **PRÉSENT EN PARTIE** — voir note ⑤ | `sGetViele` est bien là (`src/lib/storage.js:521`, lecture groupée, `EINZELN_PARALLEL=6`) et `:422` décrit le filet `leseBuendel`. **Je n'ai pas isolé le SIGNALEMENT des erreurs de lecture** (famille `plan:week:*`) que demande la ligne, ni `sGetPraefix` dans `storage.js`. Porteur : SOCLE-RESEAU |
| 64 | P2 J1 | **PRÉSENT** | fiche `docs/schalter/ui-barrierefrei.md:1` (« M3.css37b, 13.11.2026 — T31 Rest, Zug 38 ») ; code `src/lib/dialogFokus.js` (fenêtres et boutons « fermer » au clavier et au lecteur d'écran). La part App.jsx passe par le jeton, comme le dit le registre |
| 65 | P2 K1 | **PRÉSENT** | `src/diagnose/gate-sweep.json:12` et `:15` : les sommes portent une colonne `nichtGespielt` (et `blockiert`, `ohneObjekt`, `keinN…`) — chaque contrôle non joué est compté à part ; `scripts/lib/register-projektion.mjs:5` sert `gate-sweep.json` ET `seiten-abdeckung.json` |
| 66 | P2 L4 | **PRÉSENT** | `src/modules/koordination/components/KoordinationWaechter.jsx:122` : « DERRIÈRE L'INTERRUPTEUR `read_from["todo:frist_erinnerung"]` » ; la cloche part par `notificationsRepository` (`:42`) |

## Notes
① **P1 P33 — l'écart est précis, et c'est le seul de ce genre.** Le registre demande que le coût
salarial par chantier soit « archivé **tout seul** à la clôture du mois de paie ». L'archivage existe
et fonctionne (`lohnkostenAblegen`, son écran, son droit `schreiben.lohnkosten_ablage`), mais il part
de l'écran Statistiques, pas de la clôture : `git grep lohnkostenAblegen` ne rend aucun appel depuis
`src/modules/abschluss/`. **La brique est là, le déclencheur n'y est pas.** À ne pas compter comme
présent : c'est précisément la part « tout seul » qui manque.
Ne pas confondre avec `statistik:lohnkosten_server` (migration `20261113433299`, ST-12) : c'est la
lecture serveur du coût par chantier, une autre ligne.

② **P1 P42 est une ligne à quatre comportements** (02-M1, 02-M2, 02-K2, 02-K4) : deux sont là, deux ne
le sont pas. Je la compte « en partie » plutôt que présente, parce qu'une ligne du registre n'est
couverte que quand tout ce qu'elle nomme l'est.

③ **Limite de ma mesure, dite franchement.** Je prouve la PRÉSENCE par le contenu des fichiers du
candidat. Je ne prouve pas que le comportement est juste : je n'ai joué aucun banc (consigne lecture
seule). Un « PRÉSENT » ici veut dire « le code et sa clé sont dans le candidat, à cet endroit », pas
« l'item est fini ». Inversement, un « ABSENT » peut être un comportement livré sous un autre nom que
celui du registre : pour les quatre (P33 déclencheur, P35, P41, P44) j'ai cherché le comportement et
pas seulement l'identifiant, et je donne ci-dessus ce que j'ai trouvé à la place.

## Avancement
**Lignes 1 à 66 FAITES** — toute ma part. Cible (30 lignes avant 17:40Z) dépassée.
Compte : **57 PRÉSENT**, **4 PRÉSENT EN PARTIE** (l.26 P1 P42, l.53 P2 F3, l.57 P2 G7, l.63 P2 I3),
**5 ABSENT** (l.17 P1 P33 pour son déclenchement, l.19 P1 P35, l.26* P1 P41, l.28 P1 P44, l.54 P2 F5).
La 2e moitié (l.67 à 198) est la part de M3.app37.

④ **P2 F3** : la famille est là (table d'archive T20, clause 480 « l'archive ne se réécrit plus en
entier »), mais le registre nomme une chose précise — « la vidange par paquets de 50 vers les archives
ne tournait jamais ». Je n'ai pas trouvé ce découpage par 50 dans le candidat. Je préfère le dire que
de compter la ligne couverte par une mécanique voisine.

⑤ **P2 I3** : `sGetViele` existe et la lecture groupée est décrite, mais la ligne porte sur le
SIGNALEMENT des erreurs de lecture, et sur `sGetPraefix`, que je n'ai pas trouvé dans
`src/lib/storage.js`. Même raisonnement qu'au ④.

⑥ **Un point utile pour CTRL, trouvé en passant** : `src/modules/verwaltung/akteNoetig.js` est ABSENT
du candidat 41-v2. C'est exactement ce que la décision du 13:55Z demande (C9 ne crée pas ce fichier ;
ce qui lit la Personalakte relève de H7, au 42). La couverture du 41 ne doit donc pas le réclamer.
