# PLANSPIEL-3 — état (05:30 UTC, 19.12.2026)
- Branche reprise/planspiel3-profile-1218 (depuis pose-1217-k ; fusionne reprise/planspiel2-innen-1218 @ 8b2c4df3fe pour _innen.js).
- LOT 1 180fba0e6e : intérieur des 16 profils (lesen/innen/profil/**, kw.js).
- LOT 2 887cfbde8f : intérieur Mitarbeiter (lesen/innen/mitarbeiter.js).
- LOT 3 ee8cd0ec35 : alignement sur le contrat PLANSPIEL.
- LOT 4 37d3337e57 : intérieur Baustelle (lesen/innen/baustelle.js).
- NOMS d92d319f6f : règle de la Chefin 19:23 (bureau = noms) par _innen.js#namenRegel (Mitarbeiter, Baustelle).
- LOT 5 : Unterkunft bf177b2e22, Fahrgemeinschaft 3f5507b125, Anträge 5da379eb93 (clés planspiel:innen_<domaine>_1218 AUS).
- LOT 6 « Mein Planspiel » : ANNULÉ (contre-ordre de la Chefin 19:28) — rien écrit.
- LOT 7 : Wochenplan bb547abecf, Tagesberichte/LN 2516585e0f, Projekte 4b0717cf4e (clés planspiel:innen_<domaine>_1218 AUS).
- LOT 8 : QM 6b4c1a83b6, Verwaltung a6c6a1d519, Kommunikation 99a52f1eee.
- LOT 9 : correspondance élément par élément (scripts/planspiel-1218/p3_zuordnung.py → lesen/innen/zuordnungP3.gen.json + docs/plan-1217/PLANSPIEL-INNEN-ZUORDNUNG-P3.md) : 522 éléments, 515 servis, 7 kein Inneres.
- LOT 10 ee7c488855 : LA table unique (scripts/planspiel-1218/zuordnung.py → lesen/innen/zuordnung.gen.json + docs/plan-1217/PLANSPIEL-INNEN-ZUORDNUNG.md) : 1 412 éléments, 1 334 servis (18 intérieurs P2+P3), 78 kein Inneres (48 sans maison, 24 Lohn, 3 sans famille du Zwilling, 2 Bewertung, 1 Gesundheit). Surcharge facultative scripts/planspiel-1218/zuordnung-p2.json (PLANSPIEL-2). Table P3 du LOT 9 retirée (remplacée).
- Bancs innen/** (20) + gardes H4 (5) verts UTC + Berlin ; build factice 142 assets, 0 hôte.
- Correctif garde-ecran 164ecefb93 : baustelle.js trie sans « ?? 0 ».
- schichtenAusWeeks 71e40a9940 : lesen/innen/_schichten.js (weeks de l'app → schichten à plat) pour le branchement de PLANSPIEL.
- LOT 11 4d46e9a94b : vues spéciales lesen/innen/ansicht/{baustelle,mitarbeiter,wochenplan}.jsx + _spezial.js sur InnenAnsicht.jsx de PLANSPIEL-2 (fusion efce0c871d, jetons --pi-* de stil.js) ; banc ansicht-spezial.test.jsx ; 12 captures Chromium 390/1280 clair/sombre dans docs/planspiel-1215/jumeau-1218/captures/innen/ (scripts/planspiel-1218/ansicht-captures.mjs, messungen-p3.json : 0 hôte, pas de défilement horizontal, focus visible). Table unique regénérée : 1 412, 85 kein Inneres (KEIN/MANQUE de PLANSPIEL-2).
- Bancs innen/** (21) + ansicht (1) + gardes H4 (6) verts UTC + Berlin (58/58) ; build factice 142 assets, 0 hôte.
- LOT 11b (reprise/planspiel3-profile-1218 da628988a7 → b17142eb37) : Abläufe/Gesten de la Baustelle, aperçu sans ziel, fil d'Ariane allemand, table d'affichage de PLANSPIEL-2, bs.A/B/C sans ziel inventé.
- Branche reprise/planspiel3-e8-1218 (depuis b17142eb37) :
  · vue spéciale Profil 6426bcee53 (Meine Abläufe, Beteiligt, Laufend · Kommend · Erledigt, Austausch, Schirme, Schwerpunkt ; lohn jamais affiché) ;
  · E8 (1) inventaire de la maquette 8ed8c6d3a9 (scripts/planspiel-1218/maquette-inventar.py → docs/plan-1217/PLANSPIEL-MAQUETTE-INVENTAR.md, 325 endroits, 320 chez PLANSPIEL) ;
  · E8 (2) lesen/fiche.js sous planspiel:ohne_maquette_1218 9c0b1f07cb (option ohneMaquette passée par l'hôte ; AUS identique à l'octet) ;
  · étapes traduites de PLANSPIEL-2 fusionnées, 24 captures refaites 7c5ad4ed24.
- Bloqué : non. Partie host/** de E8 : attente de PLANSPIEL (pose lui-même ou accord écrit).
- 22:30 PRIORITÉ PFADE (pose m) : reprise/planspiel3-pfade-1218 3c04e972e5 (base pose m 7d53278782) — diagnose-register ② : PFADE fiche.js, IMPORT_META laufHintergrund.js (Worker PERF-LAUF), PFADE katalog1217.js (D1b) ; UTC + Berlin 13 passed + 1 skip existant. RECETTE prévenue.
- 22:30 E9 B-Stadt : reprise/planspiel3-e9-1218 06afb1c9cc (pose m fusionnée) → 6d56cbdb02 (fusion planspiel2-d1 dc1f58018b) : ouverture depuis la ville, 47 éléments, max 289 ms ; A 2026/2033/2034 ms, B 111 ms, C +2.62 Mo, D 0, E 0 → PASS.
- En cours : E8 part génération (docs/planspiel-1215/** + app-bauen.mjs, accord PLANSPIEL 22:28, branche reprise/planspiel3-e8b-1218) — relevé navigateur scripts/planspiel-1218/maquette-sichtbar.mjs de ce que la ville montre encore (« Übungswelt », « erfunden »).
- E8b : reprise/planspiel3-e8b-1218 6ea37ce4a6 (relevé maquette-sichtbar : 0 texte de la maquette visible, 3 scènes ; aucune correction du générateur, AUS = paquet à l'octet ; 2e paquet refusé par COORD) → 67b698fb5f (banc maquette-sichtbar-1218, 2/2 UTC + Berlin).
- COUVERTURE : reprise/planspiel3-abdeckung-1218 851f251fe0 — scripts/planspiel-1218/innen-abdeckung.mjs → docs/plan-1217/innen-abdeckung/ (74 éléments chefin, 73 einsatzleiter, mitarbeiter sans onglet). Bouché : 9 lecteurs suivent le curseur KW (opt.kw, standKw dans kw.js), stand.quellen sur Baustelle/aperçu/Mitarbeiter/Profil. Reste : 19 lignes PLANSPIEL-2 (ses 6 lecteurs sans KW), 1 PLANSPIEL (bau.1c36798f), 34 sources jamais passées par host/innen.js#innenQuellen (PLANSPIEL). Bancs 39/39 UTC + Berlin ; build factice 156 assets, 0 hôte réel.
- F43 (relecture compte 2) : reprise/planspiel3-f43-1218 e862459bef — B1 MA ne compte que lui, B2 MA ne voit que lui sur sa Baustelle, B3 garde d'absence commune (_innen.js, PLANSPIEL-2), B4 homonymes sans id deviné ; banc C2 8/8 sans .fails (B5 PLANSPIEL-2) ; 57/57 UTC + Berlin.
- q9 ② : reprise/pose-m-q9-p3-1218 b1c98ba0d1 (_spezial.js → var(--fs-*)) ; reste q9 hors de mes fichiers (host/design.js, innenSchicht.jsx, ansicht/stil.js).
- COUVERTURE : reprise/planspiel3-abdeckung-1218 2de4703080 (fusion f43 + planspiel2-kw-leser ddaa7e6a87) ; profil.jsx « nicht gelesen » au lieu de 0 ; 1 trou restant (bau.1c36798f, hôte) ; 63/63 UTC + Berlin ; build factice 156 assets, 0 hôte réel.
- 00:00 Signale depuis la ville : reprise/planspiel3-abdeckung-1218 385b40850d (ort.kanal → Signale, zuordnung.py).
- 00:30 F52 SICHT-MA : reprise/planspiel3-sicht-ma-1218 65dd1c8023 — patch C2 db6c35f13b (P1 kern.js, B1 berichte.js, L1a/L1b liste.js) sur l'aide commune de PLANSPIEL-2 (nurSelbst, bueroSicht, istAbwesenheitsAblauf ; reprise/planspiel2-nurselbst-1218 9f6a7ec25c fusionnée) ; ma réécriture ec232e78a3 annulée (revert). c2 13/13 + 19/19 + 8/8 ; série 63/65 UTC + Berlin (2 rouges hors de moi : signale F55 ; rollen 75 = base). Sécurité Planspiel en cours.
- 01:05 relecture pose n essai @2e526b7e7b (liste/baustelle/berichte/kern) : OK, envoyé à B ; 9 bancs verts UTC + Berlin.
- 01:15 A26/A27/A31 (base reprise/pose-1218-n-essai e1a1bffb40) : reprise/planspiel3-a26-1219
  · A26 d08329d8d9 : population.js — profil inconnu → « Unbekanntes Profil » → population invalide ; a26 4/4, population-1219 46/46.
  · A27 1fcba352ae : plan.js — abweichungAnlegen exige le rejeu vert (KORREKTUR_MOTIVE = KORREKTUR_GRUENDE de B) ; a27 6/6, pilot-1218 16/16 ; pilot-173-174 2 rouges = base.
  · A31 490baa21b3 : V2Pilot.jsx + pilotDaten.js sous concept:v2_vergleich_1219 — vergleichEcht branché, motifs, critère, carte V1/V2, ProfilPilotTor ; compteurs de suspension sans source → « nicht gemessen » ; AUS = octet (180 rendus) ; 9 bancs verts UTC + Berlin ; build factice 191 assets, 0 hôte réel.
- Bloqué : non. Prochain : ordre de COORD.
- 01:35 A31 droit : 84f6d80e52 — clé AN, l'écran Pilot juge avec hatRecht("sonder.vollzugriff") (role_permissions) ; AUS inchangé ; a31 20/20.
- 02:00 A32 PRÊT : reprise/planspiel3-a32-1219 be1e8b1155 — écran « Zweite Verantwortung » (ansicht/zweiter/), hôte ausfuehrungDazu, clé v2audit:k1_zweiter_1218 + dossier, droit ansicht.entscheidungen ; a32 17/17 + chromium 390/1280 2/2 UTC + Berlin ; build factice 191 assets, 0 hôte réel.
- Bloqué : non. Prochain : ordre de COORD.
- 19.12. A26/A27/A31 : reprise/planspiel3-a26-1219 (84f6d80e52 → n°76). A32 : reprise/planspiel3-a32-1219 be1e8b1155 (n°88).
- A60 (keine-paie de zweiterStand.js) : traceur → premiers maillons rechte.js ET fixProfileSicht1216.js ; correctif local non commité, A60 passé à DOSSIER (COORD 02:20).
- AUDIT VISUEL : reprise/planspiel3-visuel-1219 5b0091f716 (rapport docs/plan-1217/pose-m/PLANSPIEL-VISUEL-390.md, PRÊT envoyé).
- CORRECTIFS VISUEL + A62 (WIP poussé) : reprise/planspiel3-visuel-1219 74b06eb449 → fusions c9992ec3b3 / d6362d262f → f9a42d8938.
  · forme sans clé ; texte sous fix:planspiel_texte_1219 ; A62 : 44/50 clics de maison volés en prod → 0 ; skip diagnose-register → test vérifié.
  · En cours : bancs UTC+Berlin, PRUEFUNG_BROWSER=1 (④ d'app-pruefung, plus de skip), audit complet après, build factice → PRÊT.
- Ensuite : clés planspiel:* / innen:* (LIVRAISON-COMPLETE §B), intérieurs et jumeau_live d'abord.
- Bloqué : non.
- 05:30 VISUEL+A62 PRÊT : reprise/planspiel3-visuel-1219 14a187a933 (prod 3da90656fb fusionnée) ; fusionné par PLANSPIEL-2 dans reprise/planspiel2-klickzonen-1219 (PRÊT unique de son côté). Bancs UTC+Berlin verts ; app-pruefung ④ rouge identique à la prod (4 netz.signal sans Probe, à attribuer).
- WIP §B : reprise/planspiel3-cles-1219 8a4cc6e2a3 (visuel-390 --an= --innen). Partage avec PLANSPIEL (innen_ansicht, innen_baustelle, ablauf_innen, spiegel = lui).
- 05:31 §B : reprise/planspiel3-cles-1219 1d431e5943 (WIP poussé). jumeau_live_1218 VERT après forme sans clé (icône .pl-live ≥ .75rem) : 40 états, 0 défaut nouveau. Intérieurs innen_* ROUGE au 1er essai (p3a-gitter hors écran, 0 nu, pi-zeile chevauchement, pi-krumel tronqué, « läuft im Code ») → périmètre PLANSPIEL-2 (lesen/innen/ansicht), signalé à COORD + PLANSPIEL-2. ④ : liste des 4 lignes envoyée à COORD → C. En cours : tournée --innen complète 5 profils × 4 largeurs.
- 05:55 PRÊT reprise/planspiel3-innen-form-1219 e6c90d0126 (base 05c243159a, stil.js seul : gitter 246→0, pi-t/pi-k 112→0, AUS 64/64) ; PRÊT jumeau_live reprise/planspiel3-cles-1219 1d431e5943. Verdicts : einstellung/VERDICTS-CLES-PLANSPIEL.md. En cours : tournée intérieurs complète.
- 06:20 PRÊT reprise/planspiel3-innen-form-1219 cef25bafec (forme sous fix:planspiel_innen_form_1219 AUS ; remplace e6c90d0126). Suite : pupitre_*, design_premium, baustellen, katalog, ohne_maquette, audit, quartiere sur reprise/planspiel3-cles-1219.
- 06:50 design_premium VERT ; pupitre ROUGE (0 inventé) → Pupitre.jsx l.151/161 corrigé (ouvert par COORD), bancs pupitre verts UTC+Berlin, sécurité + visuel ciblé en cours. innen-form b0889ea2f1 (fiche + fichenIndex/manifest).
- 09:05 PRÊT reprise/planspiel3-cles-essai-2-1219 9a442e6c0d (portage cles sur l'essai 98a0ca6b22, arbitrages COORD 07:07, sans jpg ni befunde.json ; 64/64 bancs UTC+Berlin ; AUS texte 64/64). Abandonnées : cles e40f0a9e05, cles-essai-1219 82b50fed20 (historique lourd). En cours : baustellen, katalog, ohne_maquette, audit.

## RELÈVE 19.12 ~09:50 UTC — la session s'arrête (ordre de la Chefin), une autre fenêtre reprend
Branches (toutes poussées, ls-remote = local) :
- **reprise/hotfix-planspiel-quartiere-null-1219 @ 415b8120f9** (base prod 9d0a695fed, ordre COORD 09:19) — WIP, PRÊT PAS ENCORE ENVOYÉ.
  Contenu : ① Quartiere « 0 Objekte » → « nicht gelesen » (fix:planspiel_null_1218, QuartiereAnsicht.jsx) ; ② doublon Fahrgemeinschaft (_innen.js gestenBauen : même titre + même lien = 1 ligne, ids en `auch`) ; ③ « × » 44×44 partout sous fix:planspiel_texte_1219 (p6 pose data-pl-fix ; CSS avant DESIGN PREMIUM) ; ④ BEDINGUNG < 12 px NON reproduit en prod (VISUEL déjà en prod) ; ⑤ écriteaux des liens (« arbeitet hier », « meldet ») évitent les textes des lieux (p3-karte bezuegeStellen, sous fix:planspiel_texte_1219). Banc hotfix-null-1219.
  Preuves faites : visuel-390 AUS prod contre hotfix (chefin+verwaltung 360/1280) : texte 64/64, constats 64/64 identiques, 0 erreur, 0 hôte ; clé AN : chevauchements « arbeitet hier/meldet » → 0.
  Bancs faits UTC+Berlin, tous verts : hotfix-null 3, ansicht ×5 (ablauf 5, spezial 13, innen-ansicht 42, quartiere 4, zentrale 5), lesen/innen ×29 (tous verts), planspiel-1215 14, design-1218 13, gardes aus-octet-baustellen/design/live/octet.
  RESTE : gardes restantes (cles, ecran, epingles, lecteurs, paie, serveur, serveur-temoin), visuel-1219-browser, planspiel-1215-browser, planspiel-1215-sicherheit (~27 min/fuseau), build factice → puis PRÊT à COORD (copie PLANSPIEL-2). Script : scratchpad serie-hf.sh (une série à la fois).
  Note : en prod 9d0a la vue Quartiere n'est pas atteignable (pas de PL.innenStart) ; le correctif est pour quand les montages E5 arrivent.
- **reprise/planspiel3-cles-essai-2-1219 @ 83679a98f6** (base essai 98a0ca6b22) : PRÊT 9a442e6c0d envoyé à B ; ajouts depuis : 642a3deca1 (baustellen : barre des 6 questions 12 px, :has) et 83679a98f6 (quartiere : outils de l'en-tête sous le titre, :has ; visuel-390 ouvre Quartiere/Zentrale). Bancs design-1218, planspiel-1215, gardes aus-octet verts UTC+Berlin pour ces ajouts. À annoncer à B/COORD comme complément.
- reprise/planspiel3-innen-form-1219 @ b0889ea2f1 : PRÊT (fix:planspiel_innen_form_1219 + fiche).
- Abandonnées : reprise/planspiel3-cles-1219 (e40f0a9e05) et reprise/planspiel3-cles-essai-1219 (82b50fed20) — historique avec jpg/befunde.json, remplacées par cles-essai-2.
Verdicts §B (VERDICTS-CLES-PLANSPIEL.md) : jumeau_live VERT, design_premium VERT, pupitre ×4 VERT après correctif, intérieurs VERT sous innen_form, katalog / ohne_maquette / audit VERT, baustellen VERT après forme, quartiere_echt : forme VERT, texte → hotfix ; quartier_autopilot : Zentrale mesurée, « höchstens Stufe 0 » et « 0 Gesten » (gesten:[] en dur, confié à PLANSPIEL-2 fix:planspiel_gesten_null_1219) à vérifier.
Outils (scratchpad, hors dépôt) : vergleich.py, fakezahlen-texte.mjs (liste keine_fakezahlen de PLANSPIEL 06:45), verboten-1215.json.
