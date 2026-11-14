# Couverture passe 3 — M3.app37 — TRAIN-41, 2e moitié (66 lignes)

Lecture seule. Candidat qui fait foi : origin/m4/train41-cand-v2-1114 @a8a77b8ead.
Méthode : PAR CONTENU. (1) les lignes ajoutées par la source du plan (diff merge-base..source, hors bancs, ≥ 30 car.) cherchées mot pour mot dans le même fichier du candidat ; (2) si < 100 %, marqueur du comportement (fonction, clé, texte) cherché dans le candidat. Le sha d'un commit ne prouve rien ici.
Porteur = celui du SUIVI (colonne fenêtre), sinon celui du registre.

| l. | Ligne | Résultat |
|---|---|---|
| 92 | P3 P62 Retour Android | PRÉSENT @src/modules/ma-einreichen/MaC2EinreichenBlatt.jsx:16 (useRueckTaste ; MaHeute.jsx:319) — 31/31 lignes de la source (cand41-v2 @a8a77b8ead) |
| 93 | P3 P63 « stellen » jusqu'à 389 px | PRÉSENT @src/styles/ma-app.js:1456 (cand41-v2 @a8a77b8ead) — ligne identique à la source sauf le commentaire (le prénom y est remplacé par « Proprietaire ») |
| 95 | P3 P65 Arbeitsunfall hors ligne | PRÉSENT @src/modules/arbeitsunfall/logic.js:27 (FOTO_SPAETER_TEXT) — 71/79 lignes (cand41-v2 @a8a77b8ead) ; les 8 manquantes = lignes d'import réécrites |
| 96 | P3 P66 Resturlaub + Krank en Kalendertage | PRÉSENT @src/modules/abwesenheit/components/AbwesenheitenView.jsx:508 (darfResturlaubLesen sous abwesenheit:resturlaub_spalte) et @src/modules/abwesenheit/logic.js:102 (Kalendertage, P1 P40) (cand41-v2 @a8a77b8ead) |
| 97 | P3 P67 cloches d'Antrag en un lot | PRÉSENT @src/legacy/App.jsx:19763 (sendeAlle(glocken), « Audit 02-M6 ») (cand41-v2 @a8a77b8ead) |
| 100 | P3 P70 Chat destinataire simple id | PRÉSENT @src/modules/chat/repository.js:977 — 69/70 lignes (1 import réécrit) (cand41-v2 @a8a77b8ead) |
| 101 | P3 P71 faecherBasis après le préfixe | **ABSENT** — src/modules/notifications/repository.js:2352 garde l'ancien `id.includes(mitte)` ; la garde « kopf = id.indexOf(":") » de la source (m2/train33-candidat-1111 @5bef8e723a l.2308-2311) n'y est pas. Porteur : M4.RAPPELS (SUIVI) / C-KOMM (registre) |
| 102 | P3 P72 avis sans destinataire refusé | PRÉSENT @src/modules/notifications/repository.js:1738 (« … ohne Empfänger): nichts wird geschrieben ») et l.2178 (lot : pruefeEmpfaenger + zielFehler) (cand41-v2 @a8a77b8ead) |
| 103 | P3 P73 Schwarzes Brett Dispo joignable | PRÉSENT @src/legacy/App.jsx:6139 (ligne du commit 010502ae8d, `postIch={dispoIch(…)}`) (cand41-v2 @a8a77b8ead) |
| 104 | P3 P74 LN-Zeitraum par Baustelle | **ABSENT** — 2/173 lignes ; src/lib/lnZeitraum.js n'existe pas ; clés `ln:auf_kommando` et `ln:menage` lues nulle part. Porteur : M3.lnp3 (SUIVI) / C-LN |
| 105 | P3 P75 qcm-los-l1 (LN signé gelé, folgeLn, fotoPdf) | **ABSENT** — 0/191 lignes ; ni `folgeLn` ni `fotoPdf` dans src. Porteur : C-LN (SUIVI : « ? ») |
| 106 | P3 P76 qcm-los-l2 | PRÉSENT @src/lib/dokument/lnL2Schalter.js:2 (5 clés AUS : ln:postfach_tafel, ln:papier_pruefen, ln:annehmen_nach_zuordnung, dokument:freigabe_je_fassung, …) — commit 00912ae1e4 (cand41-v2 @a8a77b8ead) ; le contenu est réécrit, pas recopié (2/24 lignes mot pour mot) |
| 107 | P3 P77 Kompass klassischPlanWoche | PRÉSENT @src/modules/ln/postfach.js:52 (import klassischPlanWoche) et @src/modules/ln/kompassWoche.js:40 (cand41-v2 @a8a77b8ead) |
| 108 | P3 P78 LN accepter deux fois / Sakra / anmahnen | PRÉSENT EN PARTIE @src/legacy/App.jsx:14594 (« Fehlende LN anmahnen? » demande confirmation) ; la part l4c-d2 @1a04d3d858 (ln/hooks.js, 6 lignes) : 0/6 → à vérifier par le porteur. Porteur : C-LN (SUIVI : « ? ») |
| 109 | P3 P79 LN-ORDRE W1–W7 | PRÉSENT @src/modules/ln/components/LnPostfach.jsx:101 — 9/9 lignes ; clés ln:ordre_kopf (LnKopf.jsx:20, lnOrdre.js:29), ln:ordre_reiter (LnManagementView.jsx:82) (cand41-v2 @a8a77b8ead) |
| 110 | P3 P80 Dokumente/Audit « gilt » + prédécesseur ; « Dokument archivieren? » | PRÉSENT @src/modules/dateien/components/DokumentAnsicht.jsx:1753 (« folgt auf Version », v.vorgaenger) — 107/130 lignes de fix/luecken-dokumente @92ba0aa9e5 ; 1re @src/modules/audit/components/AuditMappe.jsx:520 (cand41-v2 @a8a77b8ead) |
| 111 | P3 P81 Datencenter, sources des catégories visibles | PRÉSENT @src/modules/datencenter/components/DatencenterView.jsx:141 (nurSichtbareKategorien) — 27/54 lignes mot pour mot, le reste réécrit (cand41-v2 @a8a77b8ead) |
| 112 | P3 P82 Audit-Mappe T-14 + parcours guidé | PRÉSENT @src/data/repositories/auditMappe.js:180 — 786/801 lignes (cand41-v2 @a8a77b8ead) |
| 113 | P3 P83 Audit-Mappe nomme la personne, jamais l'e-mail (F16) | PRÉSENT @src/data/repositories/auditMappe.js:90 (`.find((p) => p && !String(p).includes("@"))`, commit F16 b9adfed97a) (cand41-v2 @a8a77b8ead) |
| 114 | P3 P84 QM contrôle par visite ; file « écarts pas encore évalués » | PRÉSENT @src/lib/audit/nichtkonformitaeten.js:319 — 28/36 lignes de feat/qcm-los-q1 @e7660513e3 (cand41-v2 @a8a77b8ead) |
| 115 | P3 P85 Notation texte objectif ; Krank/storniert ; malus par motif | PRÉSENT @src/modules/durchfuehrung/repository.js:426 (`abzugNachGrundAn() ? ausfallNoteDelta(grund) : -5`, « P85 ») et logic.js:472 — 32/41 lignes (cand41-v2 @a8a77b8ead) |
| 116 | P3 P86 Audit NK même mesure saisie deux fois | PRÉSENT @src/lib/audit/nichtkonformitaeten.js:59 (clé `nk:keine_doppel_massnahme`, réécrit sous clé AUS ; banc m5-t41-p86) — 7/66 lignes mot pour mot seulement (cand41-v2 @a8a77b8ead) |
| 118 | P3 P88 4 noms de couleurs inexistants | PRÉSENT @src/styles.js:13619 — 4/5 lignes ; la 5e (.fuss-fremd l.4883) est corrigée AUTREMENT (var(--flaeche-tief) au lieu de --st-neutral ; l'ancien --slate n'y est plus) (cand41-v2 @a8a77b8ead) ; SUIVI : « EN PROD » |
| 124 | P4 GF-11 Reparatur-Freigabe | PRÉSENT @src/modules/fuhrpark/reparaturFreigabe.js:1 et components/ReparaturFreigabe.jsx — 217/277 lignes de fix/k3-reparatur-freigabe @adbc7bd386 ; SQL : supabase/migrations/20261113433297_t41_gf11_reparatur_freigabe_recht.sql présente (cand41-v2 @a8a77b8ead) |
| 125 | P4 GF-12 Meine Aufgaben sans 2e boîte vide | PRÉSENT @src/modules/todo/components/AufgabePanel.jsx:614 (« Eine Zeile der Liste wählen … ») — 3/5 lignes, les 2 autres = commentaires (cand41-v2 @a8a77b8ead) |
| 126 | P4 GF-13 exemple du champ de l'Assistent | PRÉSENT @src/modules/assistent/components/AssistentFrage.jsx:704 (platzhalterFrageId) — 11/12 lignes (cand41-v2 @a8a77b8ead) |
| 127 | P4 GF-14 Kosten-Inventar « ✓ Standard / angepasst » | PRÉSENT @src/modules/statistik/components/KostenInventar.jsx:185 (data-anker statistiker-kostenmodell-ist-standard) et l.260 ; seul le commentaire BA-07 F4 manque (cand41-v2 @a8a77b8ead) |
| 129 | P4 GF-20 K23.13b Bericht reprend les Kennzahlen de la tuile | **ABSENT** — feat/qcm-g1 : 36/414 lignes ; aucun marqueur K23.13 dans src. Porteur registre : C1 (+J) (SUIVI : « ? ») |
| 130 | P4 GF-21 K23.7 même fait 3 jours / 28 → Aufgabe wichtig | **ABSENT** — `faktenGesehen` (state:koordination) introuvable dans src ; aucun marqueur K23.7. Porteur registre : C1 (SUIVI : « ? ») |
| 131 | P4 GF-22 G27 rappel d'échéance une fois par jour | PRÉSENT @src/modules/koordination/components/KoordinationWaechter.jsx:121 (une fois par jour, renvoi todo/erinnerungsWaechter.js) — 110/132 lignes de fix/luecken-aufgaben @5154555a8a (cand41-v2 @a8a77b8ead) |
| 132 | P4 SM-04 JA7 Vorwarnungen dans la bande | PRÉSENT EN PARTIE @src/modules/assistent/components/JosanVorwarnung.jsx:8 (clé josan.vorwarnen) et src/legacy/App.jsx:115 (vorwarnZeilen) — 21/172 lignes de m2/josan-ja7-rp-1112 @88f6c955cc : la part « bande (Beifahrer) » est à prouver par le porteur. Porteur registre : C4 (SUIVI : « ? ») |
| 135 | P4 SM-15 bande Josan « chic » | **ABSENT** — 5/58 lignes de josan-band-chic @b28a616c8c (plan : « NON POSÉ, référence ») ; le bloc « LA BANDE REDESSINÉE » n'est pas dans src/styles.js. Porteur registre : jeton (SUIVI : « ? ») |
| 136 | P4 PN-01 ba-04 F1+F2 SOLL suit le projet | PRÉSENT — m1/ba-04-chantier-1111 @0e9e7fe4dd : 90/92 lignes dans src/modules/projekte (1re @src/modules/projekte/components/LvLosePanel.jsx:12) + 5/5 dans dokumentation/buecher (cand41-v2 @a8a77b8ead) |
| 137 | P4 PN-02 un seul Nachtrag LV en cours par Los (F3) | PRÉSENT @src/modules/projekte/components/LvLosePanel.jsx:200 (laufenderLosNachtragFrisch) et src/modules/projekte/lvNachtragTuer.js:1 (cand41-v2 @a8a77b8ead) |
| 138 | P4 PN-03 PDF « Ist corrigé à la main » (F7) | PRÉSENT @src/modules/projekte/components/ProjekteBereich.jsx:96 (« (von Hand korrigiert) ») (cand41-v2 @a8a77b8ead) |
| 139 | P4 PN-04 singulier/pluriel ; `<tr>` console | PRÉSENT — même source ba-04 (90/92 lignes ; LvWaechter.jsx, ProjekteBereich.jsx dans le candidat) (cand41-v2 @a8a77b8ead) |
| 140 | P4 PN-05 « 📥 Postfach » sur chaque Baustelle d'une KW | PRÉSENT — même source ba-04 (lignes d'app 90/92 + 5/5 ; la phrase W1577 n'est que dans le banc) (cand41-v2 @a8a77b8ead) |
| 141 | P4 PN-06 Lohnbuch ne prête plus Büro/Freigabe d'un homonyme | PRÉSENT @src/modules/dokumentation/buecher/lohn.js:54 et src/modules/abschluss/components/MonatsAbschluss.jsx:352 — 24/25 + 5/5 lignes ; la 25e (krankZurueck.js) est P1 P20 sous `durchfuehrung:krank_zurueck_melden` (cand41-v2 @a8a77b8ead) |
| 143 | P4 PN-08 K21.13 joindre le Nachweis à un Nachtrag | **ABSENT** — source feat/qcm-g1 (36/414) ; aucun marqueur K21.13 dans src. Porteur registre : C3 (SUIVI : « ? ») |
