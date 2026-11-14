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
Lignes 1 à 30 faites (cible 17:40Z, tenue). Reste de ma part : lignes 31 à 66 (P2 A5 → P2 L4).
