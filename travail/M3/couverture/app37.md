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
| 148 | P4 ST-03 coût salarial par chantier archivé à la clôture | PRÉSENT @src/modules/statistik/components/LohnkostenAblage.jsx:9 (lohnkostenAblegen, statistik/lohnkosten.js) (cand41-v2 @a8a77b8ead) ; feat/qcm-los-a1 : 6/76 lignes mot pour mot seulement (réécrit) |
| 149 | P4 ST-04 avertissement à la clôture du mois en cours | **ABSENT** — `laufenderMonatWarnung` (abschluss/logic.js de feat/qcm-los-a1) introuvable. Voisin seulement : clé `abschluss.laufender_monat_zu` (src/modules/abschluss/repository.js:461, posée au 38) qui BLOQUE, n'avertit pas. Porteur registre : zone paie (SUIVI : « ? ») ; CTRL dit si le 38 couvre |
| 150 | P4 ST-05 Befund + tâche dans un mois clos | PRÉSENT @src/modules/statistik/befunde.js:77 (monatsTor, « P35 (QCM K0304.11b) ») (cand41-v2 @a8a77b8ead) |
| 152 | P4 ST-07 « Lohn vorläufig » au Cockpit | PRÉSENT @src/legacy/App.jsx:16741 (« Schichten nicht bestätigt — Lohn vorläufig ») ; a/rev-statistik-1111 @75a62f2988 : 71/79 lignes (cand41-v2 @a8a77b8ead) |
| 153 | P4 ST-08 rouvrir Cockpit ne refait pas buildGeld | PRÉSENT — m2/zero-pr-dispo-l-04-1111 @fb45682837 : 84/99 lignes, 1re @src/modules/statistik/befundRueckwege.js:74 (cand41-v2 @a8a77b8ead) |
| 163 | P4 MT-06 catalogue de base semé une seule fois | **ABSENT** — l4c-d3 @013b50b65a : 0/105 ; `stammdatenSaen` et `stammdatenFehlend` (material/stammdaten.js) introuvables. Porteur registre : C7 (+J) (SUIVI : « ? ») |
| 164 | P4 MT-07 Material du Teamleiter en lecture seule | PRÉSENT @src/lib/roles.js:930 (`MATERIAL_SCHREIBT=["master","chefin","einsatzleiter","material"]`, sans teamleiter ; seul le prénom du commentaire diffère) (cand41-v2 @a8a77b8ead) |
| 167 | P4 KS-04 dispense de remboursement (Tankmanager) | **ABSENT** — t10-tank-rueckzahlung @20e016a407 : 23/305 ; kraftstoff/rueckzahlungAusnahme.js n'existe pas. Porteur : C5 = M5 (écart « sans domaine neuf » accepté par M4 14:01Z, donc en cours chez M5) |
| 172 | P4 KS-12 calcFuelWeek, euros jusqu'à l'écran | **ABSENT** — clé `flotte:fuelwk_treffpunkt` et fuelwkTreffpunkt.js introuvables. Porteur : M5 chef-serveur-2 (PORTEURS l.152 : écrivain unique de geld.js au 41, M4 13:29Z ; quatre yeux a2-droits) |
| 173 | P4 KS-15 préchargement Kraftstoff après load | PRÉSENT @src/lib/kraftstoffVorladen.js:7 (le fichier existe ; appelé via imLeerlauf, cf. src/lib/imLeerlauf.js:50) — 7/26 lignes mot pour mot (commentaires réécrits) (cand41-v2 @a8a77b8ead) |
| 174 | P4 FZ-01 masque du permis suit sonder.fuehrerschein_pflegen | PRÉSENT @src/modules/fuhrpark/repository.js:1116 (`hatRecht("sonder.fuehrerschein_pflegen")`) et FuhrparkBereich.jsx:951 (cand41-v2 @a8a77b8ead) |
| 176 | P4 FZ-03 la GF dans le standard de fuehrerschein_pflegen | PRÉSENT @src/lib/rechteKatalog.js:103 (`standard: ["master", "fuhrpark", "chefin"]`) (cand41-v2 @a8a77b8ead) ; la part SQL du droit est à voir par A.mig |
| 177 | P4 FZ-04 TÜV passé ou > 3 ans refusé ; cloches TÜV | PRÉSENT @src/modules/fuhrpark/bedarfGlocke.js:13 — 65/66 lignes de m1/ba-05-material-1111 @a2b0d5f2fc (cand41-v2 @a8a77b8ead) |
| 181 | P4 FZ-10 rev-fahrgemeinschaft 13–17 | PRÉSENT @src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:23 — 61/64 lignes de a/rev-fahrgemeinschaft-1111 @432e0667d0 (cand41-v2 @a8a77b8ead) |
| 183 | P4 FZ-12 l'akteur de fahrzeug_dokument_angelegt nomme la personne | PRÉSENT @src/modules/fuhrpark/repository.js:1181 (« F4 (M4 T42, 14.11.2026) … Fuhrpark-Manager EST UN POSTE ») (cand41-v2 @a8a77b8ead) |
| 184 | P4 UK-05 loyer au jour près | **ABSENT** — feat/qcm-los-a2 @ef62e49564 : 2/51 ; `MIETE_ANTEILIG_AB` et la clé `unterkunft:miete_anteilig` introuvables. Porteur : ba-18 (M5) — M4 14:17Z : « buecher/unterkunft.js : ba-18 le garde » |
| 186 | P4 UK-07 bouton seulement avec droit d'écriture (schreibRechte) | **ABSENT** — la prop `schreibRechte` de fix/k3-waechter-server @a1bd382c70 (5/42) n'est pas dans UnterkunftBereich.jsx ; seul KautionSchluessel.jsx:12 lit darfSchreiben. Porteur registre : C8 (+J) |
| 188 | P4 UK-09 cloches de veille liées au droit serveur | PRÉSENT @supabase/migrations/20261113433298_t41_uk09_waechter_glocke_nur_mit_recht.sql (cand41-v2 @a8a77b8ead) |
| 189 | P4 UK-10 doublons d'affectation/occupation/paiement | PRÉSENT @src/modules/unterkunft/repository.js:36 (raeumeBettDoppel…) (cand41-v2 @a8a77b8ead) ; part l4c-d1/d3 à confirmer ligne par ligne par C8 |
| 190 | P4 UK-12 « Storniert » hors crayon, compte au verrou | PRÉSENT @src/modules/statistik/sammler.js:527 — 63/66 lignes de coord/unterkunft-f2 @4a3414d098 (cand41-v2 @a8a77b8ead) |
| 191 | P4 UK-13 même homme deux fois les mêmes nuits = alerte | PRÉSENT @src/modules/unterkunft/repository.js:31 — 17/18 lignes de a/rev-unterkunft-1111 @3c66bbd78c (cand41-v2 @a8a77b8ead) |
| 192 | P4 VW-02 fix-verw-2 reste (nom médical masqué, AV-08 …) | **ABSENT** — m3/fix-verw-2-reste-39-1113 @f2213a7a23 : 0/83 ; ablaufPrioritaet.js, freigabeMelden.js, medizinOriginal.js absents (seul medizinSicht.js existe). Porteur registre : C9 (SUIVI : « ? ») |
| 193 | P4 VW-03 AV-18 journal Verwaltung / domaine stammdaten | **NON PROUVÉ** — a/u-app3-d-1111 @204b040fc4 est un commit géant (813 fichiers) ; sa part Verwaltung/verlauf n'apporte aucune ligne ; 3/15 lignes App.jsx (1re @src/legacy/App.jsx:3602). À prouver par C9 avec le nom exact du code |
| 194 | P4 VW-04 qcm-pa1 contact d'urgence aligné sur le serveur | **ABSENT** — feat/qcm-pa1 @9642d99804 : 4/271 ; verwaltung/notfallkontakt.js et pflichtNachzug.js absents. Porteur registre : C9 (+J) |
| 195 | P4 VW-05 clef d'envoi déterministe ; Urlaubskonto | **ABSENT** — l4c-d3 @013b50b65a : 6/364 dans src/modules/verwaltung (1re @src/modules/verwaltung/logic.js:1, lignes d'import) ; aucun marqueur de clef d'envoi. Porteur registre : C9 |
| 196 | P4 VW-06 avertissement « avis non envoyé » APRÈS le succès | PRÉSENT @src/modules/verwaltung/components/VerwaltungBereich.jsx:1721 (`await vw.schulungWiederherstellen(…)` puis toast AVIS_WEG_TEXT, puis schulungKonfliktMelden) (cand41-v2 @a8a77b8ead) ; RueckwegKnopf.jsx de la source (0/4) réécrit |
| 197 | P4 VW-18 Urlaub au changement d'année | PRÉSENT @src/modules/verwaltung/components/UrlaubJahreswechselKnopf.jsx:44 (et VerwaltungBereich.jsx:26) — 117/287 lignes de fix/k1-urlaub-jahreswechsel (cand41-v2 @a8a77b8ead) |

## Bilan (66 lignes) — 17:20Z
- PRÉSENT : 49 (dont 3 « en partie » : l.108 P78, l.132 SM-04, l.189 UK-10 à confirmer par leur couloir).
- **ABSENT : 16** — l.101 P71, l.104 P74, l.105 P75, l.129 GF-20, l.130 GF-21, l.135 SM-15, l.143 PN-08, l.149 ST-04, l.163 MT-06, l.167 KS-04, l.172 KS-12, l.184 UK-05, l.186 UK-07, l.192 VW-02, l.194 VW-04, l.195 VW-05. Porteurs déjà actifs parmi eux : KS-04, KS-12 (M5), UK-05 (ba-18, M5).
- NON PROUVÉ : 1 — l.193 VW-03.
- Remarque : 2 lignes du candidat diffèrent de leur source seulement par un commentaire où un PRÉNOM a été remplacé (ma-app.js:1456, roles.js:930) : correct (règle des noms).

## Ajout 17:30Z — ABSENT / PARTIEL cherchés dans les branches livrées (ordre M3 17:07Z)
Méthode : un marqueur de contenu par item (fonction, clé ou texte propre à la source), cherché dans src (hors bancs) des 361 têtes origin/m3/*, m4/*, m5/* (fetch 17:15Z).
| l. | Item | Résultat |
|---|---|---|
| 101 | P3 P71 | **JAMAIS FAIT** — la garde `const kopf = id.indexOf(":")` n'est dans aucune branche m3/m4/m5 (seule source : m2/train33-candidat-1111 @5bef8e723a) |
| 104 | P3 P74 | ABSENT du candidat, **LIVRÉ @m5/t41-ln-a-1114-r@4a6fe76925** (branche de lnp3 portée par M5, pas encore posée) ; aussi dans m3/t41-ln-a-1114@7013baf7d0, m3/t41-p75-cma-1114, m3/t42-ln-a-1114 (marqueur SCHALTER_AUF_KOMMANDO) |
| 105 | P3 P75 | ABSENT du candidat, **LIVRÉ @m5/t41-ln-a-1114-r@4a6fe76925** ; aussi m3/t41-ln-a-1114, m3/t41-p75-cma-1114, m3/t42-ln-a-1114 (marqueur folgeLn) |
| 108 | P3 P78 | **PRÉSENT, corrigé** : la ligne de l4c-d2 est bien là @src/modules/ln/hooks.js:898 ; sa confirmation « Fehlende LN anmahnen? » est passée dans App.jsx:14594. P78 n'est donc plus partiel |
| 129 | P4 GF-20 | ABSENT du candidat, **LIVRÉ @m5/t41-c1a-2-1114@b9d09fc1c5** (marqueur K23.13) |
| 130 | P4 GF-21 | ABSENT du candidat, **LIVRÉ @m5/t41-c1b-1114@68e0663c67** (marqueur faktenGesehen) |
| 132 | P4 SM-04 | partie « bande » **JAMAIS FAITE** — bandMitVorwarnen / vorwarnReihen / vorwarnenFuer (m2/josan-ja7-rp-1112 @88f6c955cc) dans aucune branche m3/m4/m5, ni dans m5/t41-c4-1114 |
| 135 | P4 SM-15 | **JAMAIS FAIT** (bloc « LA BANDE REDESSINEE » de josan-band-chic dans aucune branche) |
| 143 | P4 PN-08 | ABSENT du candidat, **LIVRÉ @m5/t41-c3b-1114@069044ec84** (marqueur K21.13) |
| 149 | P4 ST-04 | **JAMAIS FAIT** (laufenderMonatWarnung dans aucune branche) |
| 163 | P4 MT-06 | **JAMAIS FAIT** (stammdatenSaen dans aucune branche, ni m5/t41-material-1114, ni m5/t42-material-1114) |
| 167 | P4 KS-04 | ABSENT du candidat, **LIVRÉ @m5/t41-c5-1114@c5f2951ad7** (rueckzahlungAusnahme) |
| 172 | P4 KS-12 | ABSENT du candidat, **LIVRÉ @m5/t41-c5-1114@c5f2951ad7** (flotte:fuelwk_treffpunkt) |
| 184 | P4 UK-05 | ABSENT du candidat, **LIVRÉ @m5/t41-c8-unterkunft-1114@9b02e7da68** (MIETE_ANTEILIG_AB) ; aussi m5/t42-leerstand-1114@636b59b9f5 |
| 186 | P4 UK-07 | **JAMAIS FAIT** — la prop schreibRechte n'est pas dans UnterkunftBereich.jsx de m5/t41-c8-unterkunft-1114 ni d'une autre branche |
| 189 | P4 UK-10 | PRÉSENT (inchangé) |
| 192 | P4 VW-02 | ABSENT du candidat, LIVRÉ seulement @m3/fix-verw-2-reste-39-1113@f2213a7a23 (vieille branche du 39, source du plan) ; **pas dans m5/t41-c9-1114** |
| 194 | P4 VW-04 | **JAMAIS FAIT** (K26.7e / notfallkontakt.js dans aucune branche ; m5/t41-c9-1114 ne l'a pas) |
| 195 | P4 VW-05 | **JAMAIS FAIT** (rufSaat / envoiRuf de l4c-d3 dans aucune branche ; m5/t41-c9-1114 ne l'a pas) |
Bilan corrigé (66) : PRÉSENT 49 (P78 n'est plus partiel ; SM-04 reste présent pour la clé, sa part « bande » est JAMAIS FAITE ; UK-10 à confirmer) · ABSENT 16 = LIVRÉ ailleurs 9 (P74, P75, GF-20, GF-21, PN-08, KS-04, KS-12, UK-05 ; VW-02 sur une vieille branche du 39) + JAMAIS FAIT 7 (P71, SM-15, ST-04, MT-06, UK-07, VW-04, VW-05) · NON PROUVÉ 1 (VW-03).

## Correction 18:15Z
- l.186 P4 UK-07 : mon « JAMAIS FAIT » de 17:30Z était FAUX (marqueur trop étroit). UK-07 est LIVRÉ @m5/t41-c8-unterkunft-1114 : commit dfab240fb9 « UK-07 (audit 08-B7/B8) », UnterkunftBereich.jsx:21 (ukSchreibRechte), l.324/326 (`schreibRechte={ukRechte}`), banc uk07-schreibrechte-bis-zu-den-reitern.test.jsx. Bilan : LIVRÉ ailleurs 10, JAMAIS FAIT 6.
