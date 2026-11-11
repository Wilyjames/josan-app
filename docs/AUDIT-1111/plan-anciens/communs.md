# Audits COMMUNS — constats du domaine PLAN, état sur la prod 32i

Base lue : `/home/user/josan-app`, HEAD `07d013627e`. Entre `c15b37dde7` (32i) et HEAD, seuls 6 fichiers de test rouges (`src/__tests__/audit-plan-1111/*`) ont été ajoutés : **aucun fichier `src/` hors test ni migration n'a changé**. Le code jugé est donc celui de la 32i.
Bancs rejoués (vitest, fichiers nommés seulement) : run1 25 fichiers / 261 tests verts ; run2 (pglite) 4 / 22 verts ; run3 14 / 180 verts. Les sorties sont dans `run1.txt`, `run2.txt` et `run3.txt` (même dossier).
Reproductions jetables : `repro-216.mjs`, `repro-227.mjs`, `repro-264.mjs` et `repro-vt15.mjs`, avec leur sortie `.txt` (même dossier).

## Comptes

| état | nb |
|---|---|
| CORRIGÉE-PROUVÉE | 39 |
| CORRIGÉE-SANS-BANC | 1 |
| ENCORE PRÉSENTE | 5 |
| REJETÉE / VOULUE | 6 |
| NON VÉRIFIABLE ICI | 4 |
| **total constats Plan** | **55** |

Documents : 48 fichiers dans le périmètre (aucun chemin demandé n'est absent). 47 ont été lus. Les gros fichiers (RETEST-QUEUE, INVARIANTS, RESULTATS) ont été lus par grep, puis par titres et lignes ouvertes. Le seul fichier non lu est `PREUVES-1111/MATRICE-RLS-1111-mesure.json` : c'est la mesure brute, et sa version `.md` a été lue. Les `.sql` de E3, E4 et E6 sont des scripts, pas des constats.

## Table

| réf | source | résumé | état 32i | preuve / banc | fichier:ligne |
|---|---|---|---|---|---|
| JOSAN-P1-001 / n°116 | AUDIT-FINDINGS, AUDIT-TRACEABILITY | les pastilles de la mosaïque affichaient « Offen » pour Storniert | CORRIGÉE-PROUVÉE | `src/__tests__/interaktion.status-pastille.test.js` vert | `src/lib/woche.js` (libellés STATUS) |
| n°75 | AUDIT-TRACEABILITY | la planification ignorait le réglage de blocage (planbar) | CORRIGÉE-PROUVÉE | `src/__tests__/interaktion.planbar-regel.test.js` vert | `src/modules/einsatzsteuerung/logic.js:448` |
| TEST-FINAL Défaut 2 de S-005 | TEST-FINAL/RESULTATS l.310 | `torBestaetigt` comptait une Schicht déplacée et non re-confirmée | CORRIGÉE-PROUVÉE | `src/modules/bestaetigung/__tests__/tor.test.js` vert | `src/lib/woche.js:128` |
| TEST-FINAL S-008 | TEST-FINAL/RESULTATS l.515 | la porte « Pflicht → planbar » était inerte (aucun type Pflicht) | CORRIGÉE-PROUVÉE (mécanisme ; l'activation a été mesurée en prod le 22.08 : 69 bloqués) | `interaktion.planbar-regel`, `n324` verts ; RETEST l.20 CLOSED | `src/modules/verwaltung/logic.js#maPlanbar` |
| TF-125 / TF-143 | TEST-FINAL/03-AUTH-DROITS | le Kraftstoff écrit `plan:week:*` | REJETÉE / VOULUE | décision G41 (09.11) : la « famille plan.write » inclut `schreiben.kraftstoff` (colonne mit Auto) ; `g41-planwoche-journale-pglite` vert | `supabase/migrations/20261109110100_g41_planwoche_recht_journale_anhaengen.sql:14-24` |
| n131 | REGISTRE-DEFAUTS | année de semaine à 2 chiffres | CORRIGÉE-PROUVÉE | `src/__tests__/n131-woche-jahr-zwei-ziffern.test.js` | `src/lib/dates.js` |
| n164 | REGISTRE-DEFAUTS | en-tête de mosaïque « 16.082026 » | CORRIGÉE-PROUVÉE | `src/__tests__/n164-das-jahr-klebte-am-tag.test.js` | App.jsx (en-tête de la semaine) |
| n177 | REGISTRE-DEFAUTS | une Schicht annulée liait encore l'assistant | CORRIGÉE-PROUVÉE | `src/__tests__/n177-eine-abgesagte-schicht-bindet-nicht.test.js` | `src/lib/planungsAssistent.js` |
| n184 | REGISTRE-DEFAUTS | une Schicht annulée gardait ses boutons | CORRIGÉE-PROUVÉE | `src/__tests__/n184-abgesagt-behielt-seine-knoepfe.test.js` | `src/lib/woche.js` |
| n187 | REGISTRE-DEFAUTS | trace fantôme de la Disposition | CORRIGÉE-PROUVÉE | `src/__tests__/n187-die-geisterspur-der-disposition.test.js` | `src/modules/notifications/ereignisse.js` |
| n190 | REGISTRE-DEFAUTS | le rapport de semaine ne comptait que le confirmé | CORRIGÉE-PROUVÉE | `src/__tests__/n190-...test.js` | `src/lib/woche.js#geplanteSchicht` |
| n192 | REGISTRE-DEFAUTS | la semaine ne nommait pas ses jours | CORRIGÉE-PROUVÉE | `src/__tests__/n192-...test.js` | `src/lib/verlauf.js` |
| n245 | REGISTRE-DEFAUTS | la règle de confirmation ne vivait qu'à l'écran | CORRIGÉE-PROUVÉE (décision : la garde vit au magasin) | `src/data/__tests__/n245-...test.js` | `src/data/schichtTor.js` |
| n473 | REGISTRE-DEFAUTS | le miroir serveur du blocage par fonction ne connaissait pas les anciennes graphies | CORRIGÉE-PROUVÉE | `src/modules/verwaltung/__tests__/n473-...test.js` | migrations `funktions_code` |
| RETEST l.12 / Q17 / n°343 | RETEST-QUEUE, FRAGEN-WILFRID Q17 | un nom sans salarié passait la porte du planning | CORRIGÉE-PROUVÉE (décision q17c) | `src/modules/einsatzsteuerung/__tests__/n343-...test.js` | `src/modules/einsatzsteuerung/logic.js:476-478` |
| RETEST l.20 (P0, Wortlaut 165) | RETEST-QUEUE | chaîne documents Pflicht → planning | CORRIGÉE-PROUVÉE | `n324-...`, `n334-...`, `interaktion.planbar-regel` | `verwaltung/logic.js#maPlanbar` |
| RETEST l.106 / n°270 | RETEST-QUEUE | le message du plan annonçait le matériel d'une Schicht qui n'a pas lieu | CORRIGÉE-PROUVÉE | `src/lib/__tests__/n270-...test.js` | `src/lib/planNachricht.js` |
| RETEST l.213 + l.215 / n°325 | RETEST-QUEUE, INVARIANTS | l'assistant ne proposait personne sans dire pourquoi | CORRIGÉE-PROUVÉE | `src/lib/__tests__/n325-...test.js` | App.jsx, assistant (`⛔ n`) |
| RETEST l.216 | RETEST-QUEUE (RESERVE) | Bereitschaft §3.1 : `fahrerKandidaten` n'est jamais transmis, et la pastille disparaît sur une Schicht sans personne | **ENCORE PRÉSENTE** | `repro-216.txt` | `src/legacy/App.jsx:10093`, `:10169-10176` ; `src/lib/bereitschaft.js:105-106` |
| RETEST l.217 | RETEST-QUEUE | l'optimiseur n'a aucune Schicht évaluable | REJETÉE / VOULUE (« ce n'est pas un défaut » : `bewertbarkeit` refuse un coût troué) | ligne elle-même | App.jsx (optimiseur) |
| RETEST l.223 | RETEST-QUEUE (RESERVE) | le motif d'un Tagesstatus « Storniert » était facultatif | CORRIGÉE-SANS-BANC (le champ est devenu `pflicht:true` ; un abandon de la boîte laisse quand même le statut sans motif) | aucun banc ne vise ce champ | `src/legacy/App.jsx:9339-9357` |
| RETEST l.227 | RETEST-QUEUE (RESERVE) | la corbeille d'un JOUR, sur la dernière Schicht, ouvre la cascade de la Baustelle entière, toutes semaines | **ENCORE PRÉSENTE** (aucune décision de Wilfrid trouvée) | `repro-227.txt` | `src/legacy/App.jsx:8435`, `:8628-8651` ; `src/lib/woche.js:746` |
| RETEST l.228 | RETEST-QUEUE (RESERVE) | la mosaïque (titre seul) et le geste ne comptaient pas les mêmes jours | CORRIGÉE-PROUVÉE | `src/lib/__tests__/n400-...test.js` (`tagAmBoard`) | `src/lib/woche.js:725-751`, App.jsx:6520 |
| RETEST l.230 | RETEST-QUEUE | les 69 salariés réels sont bloqués par la Planungs-Tür | REJETÉE / VOULUE (« état de la donnée, pas un défaut ») | ligne elle-même | — |
| RETEST l.239 / n°332 | RETEST-QUEUE | le chip 🪪 disait « kein Führerschein » pour un permis seulement périmé | CORRIGÉE-PROUVÉE (banc ; pas rejoué à l'écran) | `src/modules/fuhrpark/__tests__/n332-...test.js` | App.jsx (assistant), `fuhrpark/logic.js#fuehrerscheinStatus` |
| RETEST l.242 / n°334 | RETEST-QUEUE, INVARIANTS | « nicht planbar » renommé dans les deux cockpits | CORRIGÉE-PROUVÉE | `src/modules/koordination/__tests__/n334-...test.js` | `koordination/logic.js#eskalationen` |
| RETEST l.264 | RETEST-QUEUE (OPEN, décision) | l'import de classeur et la restauration reconstruisent des semaines sans `darfEingeplantWerden`, et sans rapport des noms | **ENCORE PRÉSENTE** (décision ⓐ/ⓑ/ⓒ non prise) | `repro-264.txt` | `src/lib/excel.js:248-253`, `src/legacy/App.jsx:2778-2796` |
| RETEST l.265 | RETEST-QUEUE | pas de preuve à l'écran qu'un salarié réel redevenu planbar soit accepté | REJETÉE / VOULUE (« nuance, pas un défaut ») | ligne elle-même | — |
| RETEST l.266 (R08) | RETEST-QUEUE (RESERVE) | une Baustelle créée sur dimanche réapparaît lundi et samedi (2 Kästen) | NON VÉRIFIABLE ICI (plan de prod écrit en parallèle par plusieurs workers ; à rejouer hors concurrence) | — | App.jsx#renderKasten/toggleDay |
| RETEST l.267 (R08 TEST 14) | RETEST-QUEUE | le classement par qualification n'a rien à départager | NON VÉRIFIABLE ICI (manque de terrain : aucun candidat P-* avec qualification) | — | `qualifikationFuer` |
| INVARIANTS n°326 | INVARIANTS l.3430 | la dernière Schicht emportait la Baustelle entière (libellé ≠ geste) | CORRIGÉE-PROUVÉE | `src/lib/__tests__/n326-...test.js` | `src/lib/woche.js:746` |
| INVARIANTS n°324 | INVARIANTS l.3193 | une catégorie Pflicht inconnue du catalogue ne bloquait pas | CORRIGÉE-PROUVÉE | `src/modules/verwaltung/__tests__/n324-...test.js` | `verwaltung/logic.js` |
| SIM5 A14 | ECRANS-MANQUANTS | la case de la Checkliste ne se cochait pas | CORRIGÉE-PROUVÉE | `projekte/__tests__/sim5-a14-die-pforte-zeichnet-ab.test.js`, `r35-c2-ok-haken-nie-stumm-verloren.test.jsx` | `src/modules/projekte/components/Checkliste.jsx:282` |
| SIM5 A15 | ECRANS-MANQUANTS | décider l'Unterkunft depuis le Wochenplan | CORRIGÉE-PROUVÉE | `unterkunft/__tests__/sim5-a15-le-plan-decide-le-manager-cherche.test.js`, `sim5-a15-freigegeben-sonne-chez-le-ma.test.js` | App.jsx / unterkunft |
| SIM5 A16 | ECRANS-MANQUANTS | voir bestätigt / pas encore par Schicht dans le panel | CORRIGÉE-PROUVÉE | `bestaetigung/__tests__/sim5-a16-stand-der-ganzen-woche.test.jsx`, `src/__tests__/sim5-a16-der-mitarbeiter-zaehlt-...test.js` | App.jsx panel |
| SIM5 clause 549 | ECRANS-MANQUANTS §B | modifier un jour du Kasten et le reporter (⇄ Übertragen) | CORRIGÉE-PROUVÉE | `src/lib/__tests__/aenderung-uebertragen.test.js` | `src/legacy/App.jsx:10078-10083` |
| SIM5 clause 190 | ECRANS-MANQUANTS §B | le Prüfungsschein ferme par fonction | CORRIGÉE-PROUVÉE | `verwaltung/__tests__/pruefungsschein-pro-funktion-11-09.test.js` | `ma_gesperrte_funktionen` (migr. `20261110111100`) |
| SIM5 clause 165 | ECRANS-MANQUANTS §B | chaîne documents Pflicht → blocage du planning | CORRIGÉE-PROUVÉE (même chaîne que RETEST l.20) | `n324`, `n334` | — |
| SIM5 clause 244 | ECRANS-MANQUANTS §B | le brouillon de la Checkliste n'arrivait pas au Baustellen-Postfach | CORRIGÉE-PROUVÉE | `phasec/__tests__/u3-der-entwurf-kam-nie-ins-postfach.test.js` | phasec |
| SIM5 ROUTAGE l.46/67/68 | ECRANS-MANQUANTS §C | demi-enregistrement du plan (champs perdus) | CORRIGÉE-PROUVÉE | `sim5-plan-champs-perdus-der-halbe-...`, `sim5-plan-champs-perdus-die-sortie-...` | App.jsx PlanEdit |
| VT2609 app-befunde #15 | BE-BEFUNDE/app-befunde.json[15] | l'adresse posée dans le Kasten n'alimente jamais `stammdaten.baustellenAdr`, donc l'adresse ne suit pas un renommage | **ENCORE PRÉSENTE** | `repro-vt15.txt` | `src/legacy/App.jsx:8773-8782`, `:8772` ; `src/lib/adresseUmbenennen.js:33-35` |
| VT2609 app-befunde #19 | BE-BEFUNDE/app-befunde.json[19] | WhatsApp « ↩ zurücknehmen » effaçait la semaine sans boîte ni motif ; pose et reprise n'étaient pas symétriques | CORRIGÉE-PROUVÉE (boîte, motif obligatoire à la porte, pose retirée de cet écran). Reste : les statuts et motifs jour par jour de l'homme sont toujours effacés, et la boîte l'annonce seulement comme « offen » | `bugs947/l01/JOSAN-V2-F01.test.js`, `bestaetigung/__tests__/agenten-axe-r09-a1-a13-a15-prokura-und-spur.test.js` | `src/legacy/App.jsx:12814-12828`, `src/modules/bestaetigung/repository.js:434-451` |
| K4 G9 | GESAMT-K4 | trigger « Neue Schicht » sans cible ni retrait (cloche serveur en double) | CORRIGÉE-PROUVÉE | `src/__tests__/audit-g4b-20261104/g9-server-avis-ohne-dublette-pglite.test.js` | migr. p2 triggers |
| K4 G13 | GESAMT-K4 | la démo globale écrivait le plan dans les vraies tables | CORRIGÉE-PROUVÉE (option b : la démo ne s'allume pas si un domaine lit les tables) | `src/modules/demo/__tests__/qcm-f9-demo-nur-alter-speicher.test.js` | `src/modules/demo/global.js:998` |
| K4 G17 | GESAMT-K4 | archiver la dernière version : le planFolger poursuit la chaîne | REJETÉE / VOULUE (décision 09.11, Q9 = c) ; le dialogue a été corrigé | `src/modules/dateien/__tests__/g17-archivieren-dialog-ehrlich.test.js` | `src/lib/planFolger.js` ; `DokumentAnsicht.jsx` |
| K4 G28 | GESAMT-K4 | `mitarbeiter_planbar_setzen` créait des todos morts | CORRIGÉE-PROUVÉE | `src/__tests__/k4/g28-planbar-ohne-tote-todos.test.js` | migr. `20261109070100` |
| K4 G35 (+ écran manquant n°2) | GESAMT-K4 | MA hors réseau au démarrage : aucune semaine | CORRIGÉE-PROUVÉE | `src/data/__tests__/k1-offline-plan-kaltstart.test.js` | `src/data/repositories/planung.js` |
| K4 G36 (+ écran manquant n°8) | GESAMT-K4 | le rejeu du plan se perdait en silence | CORRIGÉE-PROUVÉE | `src/data/__tests__/k1-offline-plan-rejeu.test.js`, `src/__tests__/h2/h2-planung-1377-rejeu-empreintes.test.js` | `planung.js` rejeu |
| K4 G41 | GESAMT-K4 | `plan:week:*` écrit par QM, Statistik, PM, UK et FG (« qui lit écrit ») | CORRIGÉE-PROUVÉE (décision 09.11) | `src/__tests__/w4/g41-planwoche-journale-pglite.test.js` ; matrice 1111 : UK/FG/Sta/PM/QM en `L-` | migr. `20261109110100` |
| W4-SCHREIBMATRIX « plan:week:* reste lesbar » | W4-SCHREIBMATRIX-LUECKEN l.47 | même trou que G41 | CORRIGÉE-PROUVÉE | idem G41 | idem |
| K4 G44 | GESAMT-K4 | la règle de blocage lit `mitarbeiter.funktionen`, vide sur 117/136 fiches en staging | NON VÉRIFIABLE ICI (le code lit toujours la colonne, `20261110111100` ; la cause est un backfill ; l'outil de réparation `audit_g6_funktionen_aus_spur` existe mais son exécution en prod ne se lit pas d'ici) | — | `supabase/migrations/20261110111100_planbar_medizinisch_pflicht_ausnahme.sql` (ma_gesperrte_funktionen) ; `20261104030200` |
| K4 §4.7 « Planwoche Montag 2056 » | GESAMT-K4 | une semaine de plan en 2056 en prod | NON VÉRIFIABLE ICI (donnée de prod) | — | — |
| E7 #26 `schichten.typ` | BUSINESS-AUDIT-E7/status-schreiber | texte libre = nom de Baustelle, sans CHECK | REJETÉE / VOULUE (« ouvert par construction », verdict Non) | E7 l.74, E9 l.38 | — |
| PREUVES-1111 `wochenplan_versand` (S-DROITS-02) | PREUVES-1111/MATRICE-RLS-1111 l.420 | le miroir du Plan-Versand s'écrit et se supprime en REST direct (Adm, GF, TL, EL) | **ENCORE PRÉSENTE** (correctif posé derrière la porte `e42_42`, standard AUS) | `src/__tests__/m2-s-droits/s-droits-02-spiegel-nur-trigger-pglite.test.js` (vert : à AUS il mesure la fuite) | `supabase/migrations/20261111424200_m2_droits_spiegel_nur_trigger.sql:24-25` |
| REVUE-1111 P032-4 (part woche.js) | REVUE-1111/22-ln.md l.11 | « ohne LN » ignorait le LN dérivé du plan (Wortlaut 516) | CORRIGÉE-PROUVÉE | `src/__tests__/lot-c-app-1111/p032-4-ohne-ln-eine-zahl.test.js` | `src/lib/woche.js:933` |

## Hors Plan (références seulement, non analysées)

- AUDIT-FINDINGS : P0-001, P0-002, P0-003, P0-004, P1-002, P1-003, P1-004, P1-008, P1-009, P1-010, P1-012, l'audit eslint-disable, « `|| {}` ».
- AUDIT-TRACEABILITY : §3 « fonction réellement exercée » (Durchführung/Lohn, décision attendue), n°52, n°114, n°115, n°39, n°64.
- AUDIT-STATE, ARCHITEKTUR-AUDIT, BLOC27B-AUDIT, SICHERHEITSAUDIT : aucun constat Plan ouvert (des conformités ou des risques généraux).
- REGISTRE-DEFAUTS : n50…n488 hors la liste ci-dessus, dont n222 (Bestätigung), n243 (Kraftstoff), n244 (Anträge) et n251 (LN).
- RETEST-QUEUE : lignes 7-11, 13-19, 21-35, 41-85, 86-114, 155-211, 218-221, 224-225, 229, 231-238, 245-263, 268, 270, 271 (matériel, notifications, Lohn, i18n, Unterkunft, Fuhrpark).
- FRAGEN-WILFRID : Q1-Q16.
- INVARIANTS : MONEY, MATERIAL, TIME, IDENTITY et SINGLE_SOURCE (Q12 notifications, Q15 noms), sauf n°324, n°325 et n°326.
- TEST-FINAL/RESULTATS : défauts 1 et 2 (barre MA, board Bestätigung), 5 et 6 (Lohn), 10, n°25…n°127 sauf ceux retenus ; S-110, S-135, S-136, S-139 ; la question « Neu bestätigen » sur une Schicht passée (Bestätigung). 02-AUDIT-CODE : TF-074 et la suite. 03-AUTH-DROITS : TF-145.
- SIM5 : BUG-REPORT et REJECTIONS sont vides. DECISIONS/LIGNE-3 (Lohn), SOLL-ABGLEICH(-CODE) (Lohn/Statistik), ECRANS-MANQUANTS A1-A13, A17-A19, clauses 20/22/26/27/31/36/72/74/117/119/143/420/458/519/523/525/554.
- VT2609 : offene-anker (dont 16, Planungs-Fall = Bestätigung) ; app-befunde, sauf #15 et #19 (dont #21 Bestätigung, #79, #80 et #84 Material) ; app-befunde-2 (tous).
- GESAMT-K4 : G1-G8, G10-G12, G14-G16, G18-G27, G29-G34, G37-G40, G42, G43, G45 ; décisions 1-6, 8, 10-17, 19-25.
- BUSINESS-AUDIT E3-E9 : tout, sauf E7 #26.
- REVUE-1111 : 22-ln (P032-1/2/3/5, D*), bestaetigung-hors-perimetre (renommage → planungsfaelle/erinner, Bestätigung), dokumentation, fuhrpark, ma-einreichen, rev-mateam, rev-statistik, suche. revue-1111 : assistent, durchfuehrung.
- PREUVES-1111 : REQUETES (index, perf). Dans la matrice, toutes les tables sauf `wochenplan_versand`.
- inventaire-zero/32d : 11 rouges préexistants, aucun Plan.
- LOT-L-OFFENE-ENTSCHEIDUNGEN : 1-6, P009-03, P082-1 (`stunden_ohne_plan_write`, Stunden/LN), P085-3, n°20, F-L2-2.
