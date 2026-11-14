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
