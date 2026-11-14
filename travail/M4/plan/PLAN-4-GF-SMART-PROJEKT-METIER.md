# PLAN 4 — GESCHÄFTSFÜHRUNG, SMART, PROJEKT & NACHTRAG, MODULES MÉTIER (lecture seule, 14.11)

Références : PROD = origin/coord/train-ecrans-5 @86cba9abef. T39 = origin/a/train39b-1113 @536a7f2678.
Méthode : les 10 sources de la consigne relues ; chaque branche citée vérifiée par `git merge-base --is-ancestor` (prod, 39) et par `git merge-tree --write-tree` contre la PROD **et** contre la tête du 39 (c'est la base du train 40). « oui (docs) » = conflit seulement sur ANKER, docs, bancs, manifeste : fusion possible après régénération. Aucun nom de personne, aucun montant.
Abréviations : J = jeton (App.jsx / styles.js / roles.js / backup.js). « 39+ » = s'ajoute au 39 (fini, sans conflit vs 39, sans jeton). P/M/G = petit/moyen/gros.

## 0. Ce que le 39 apporte déjà pour ce domaine (vérifié dans `git log --first-parent` du 39)
| wagon du 39 | contenu | migration | interrupteur (AUS au 39) |
|---|---|---|---|
| 6d65918217 gf38 L1–L5 (m3/gf-profil-38-l5 @5839139f7c) | GF-Cockpit restructuré : GfAufgabenblick, GfKontrolle, GfLeitlinien, gfKontrolle.js, gfLeitlinien.js ; droit `schreiben.leitlinien` | 432570, 432620 | `gf:profil_v2` |
| 354fa246b7 + af43abad98 T36 W3 (m3/t36-w3-38 @495ece9540) | MsgsView du profil GF | — | — |
| dbdebc79b4 smart-ki (m2/a2-durch-ki @2cbfd289d0, contient s-ki37 et a3-lib-ki) | bouton « Assistent KI », droit `sonder.josan_ki`, RPC smart_ki_setzen | 432960 | `smart.ki_knopf` (et `smart.kein_modell`, `smart.auftragsbuch_server` éteints) |
| 11726733ea Josan G3 / L07 (m3/josan-g3-38 @df757e4e47) | l'assistant prépare Antrag Krank et Material | — | `josan.handeln` |
| c7399935ec T48 Bautagebuch v2 (m3/t48-38 @417d1ba4af) | Bautagebuch Büro + Eintrag | 432760 | `doku:bautagebuch` |
| ec626b1503 D4 rueckzahlung-garde (m2/a2-droits-d4-39 @c7f7bbaece) | Rückforderung seulement pour une Anfrage genehmigt | 432930 | `kraftstoff:rueckzahlung_nur_genehmigt` |
| 42bf1dd351 D23 ba05-w2 (m3/ba05-w2-38 @691d7122d9) | Kraftstoff-Postfach, Material-Postfach, fuhrpark effizienz/planBedarf | (418400/410/420 déjà posées en prod sous 429420/432230/429310) | — |
| 783a1d0973 D25 ba06-b3 (m3/ba06-b3-38 @59dc6c7b3d) | Unterkunft anlegenMitVertrag, buchhaltung, suche ; BaustellenPostfach | — | — |
| 83abfe2313 T10 (m1/ba-22-T10-37 @6d79a7e2e7) | Unterkunft : Kaution, clés, état des lieux (KautionSchluessel) | — | `unterkunft:kaution_schluessel` |
| 72ea2cfe7c verw-c (m2/verw-c-38 @5963b21cbd) | Kraftstoff schaetzLauf/schaetzQuellen (client de t40-waechter), material baustellenQr, union fuhrpark | — | — |
| 70a18ba19f av02-38 (m3/av02-38 @3238ef5132) | Verwaltung AV-01…AV-17, AD-2, AD-3, AD-5 (tout zero-verwaltung-av) | — | `verwaltung:av02_bestandsschutz_erneuerung`, `verwaltung:av12_board_monat_zu`, `verwaltung:av17_schulung_monat_zu` |
| 85c4d70bba D9 (m1/ba-18-d7-d9 @fce614a889) | Kosten/Erlös je Mitarbeiterstunde sur les heures du Lohn (D7 n'y est PAS) | — | — |
| dbc99a6f66 D15 (fzteam2 inclus) | Teamleiter : « Fahrzeuge meines Teams » en lecture | 432730, 432740 | `fuhrpark:team_sicht` |
| m1/ba-05-terrain-fuhrpark (ancêtre du 39) | photos du véhicule, photo de panne | — | — |

À ajouter au 39 (fini, 0 conflit vs 39, aucun jeton) : GF-09, GF-17, GF-18, SM-03, SM-13, PN-16, ST-09, UK-04, VW-07, VW-09, VW-10, VW-11, VW-12, KS-05. Testé deux à deux : a2-stamm / design-stamm5 / a2-durch-a1 (même fichier StammdatenSchirm.jsx) et t28 / rev-koordination ne se gênent pas. Si le 39 est gelé avant : tout passe au train 40, sans changement.

---

# A. PRIORITÉ DU PROPRIÉTAIRE — Geschäftsführung, Smart, Projekt & Nachtrag

## A1. Profil GESCHÄFTSFÜHRUNG (gf38, menu GF, GF-Cockpit, Koordination côté écran)
| n° | item | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| GF-01 | gf38 L1–L4 : Aufgabenblick et Kontrolle du GF dans le GF-Cockpit | m3/gf-profil-38-1113 @dd8a57159c | au 39 | koordination/components, gfKontrolle.js | roles.js, backup.js (déjà passés au 39) | non | `gf:profil_v2` AUS | 3 écrans GF dans `.kf-lt.ko-schirm`, 390/820/1440 | — | 39 | — | M |
| GF-02 | gf38 L5 : Leitlinien de la GF (`state:gfleitlinien`, droit `schreiben.leitlinien`) | m3/gf-profil-38-l5-1113 @5839139f7c | au 39 | GfLeitlinien.jsx, gfLeitlinien.js | backup.js (au 39) | oui : 432570, 432620 (au 39) | `gf:profil_v2` | champs Leitlinien en `.inp` | GF-01 | 39 | — | M |
| GF-03 | T36 W3 : MsgsView dans le profil GF | m3/t36-w3-38-1113 @495ece9540 | au 39 | mitteilungen/MsgsView.jsx | App.jsx (au 39) | non | — | Mitteilungen GF | — | 39 | — | M |
| GF-04 | gf38 L6 : menu GF (gfNav / gfNavAlle), atterrissage chefin, « gfsteuerung » du GF-Cockpit | m3/gf-profil-38-l6-1113-wip @980f30a712 (WIP, relecture visuelle reportée) | non vs 39 ; vs prod : echtzeitKarte.js seulement | App.jsx (8 lignes), roles.js (allow chefin +3), GfCockpit.jsx, GfKontrolle.jsx, gfKontrolle.js | App.jsx + roles.js | non | `gf:profil_v2`, `ui:toast_rueckgaengig` | FINIR la relecture visuelle : marges 16 px, champs `.inp`, texte de priorité ; contrôle nav du menu GF | GF-01…03 | 41 | jeton | M |
| GF-05 | Urlaub pour la GF : droit `lohn.urlaubkuerzung_entscheiden` donné aussi à geschaeftsfuehrung (B5 étape 2) | jamais écrit (DEMANDE bus 92daf6796b, réponse du propriétaire n°3) | — | supabase seul | non | oui : 4332xx, ajout seul (standard + role_permissions, ON CONFLICT DO NOTHING) | celui de B5 (AUS) | écran B5 vu en profil GF | B5 étape 1 m3/b5-entscheidung-39-1113 @704907f1ed (433060, plan paie) | 42 | SQL | P |
| GF-06 | Période du GF-Cockpit : Monat/Quartal/Jahr avec ‹ ›, archive lue à l'ouverture, libellé daté, « Keine Momentaufnahme: KW », lien Quartalsbilanz | fix/luecken-statistik @1f5e507515 | oui (10 fichiers app vs 39) | statistik/logic.js (periodeSchritt), GfCockpit.jsx, lib/dates.js (quartalLabel), lib/smart/bilanzWoche.js, BilanzWoche.jsx, App.jsx | App.jsx | non | aucun | GF-Cockpit 390/1280, sélecteur de période | — | 41 | C1 (+J) | M |
| GF-07 | Tuiles « nicht gemessen » (K23.16) : plus de faux 0 € ni de « 0 » vert quand rien n'est lu | fix/cockpit-k23-kachel-luecke @2892a16e9c | oui (9) | koordination/logic.js (hauptGeld, NICHT_GEMESSEN_KACHEL), GfCockpit.jsx (kachelLuecke) | non | non | aucun | tuiles du GF-Cockpit à 390 et 1280 | GF-09 | 41 | C1 | M |
| GF-08 | K23.17 : la tuile Einsatzleitung compte les Schichten prévues (plus « 0 Schichten » à côté de « 36 nicht bestätigt ») | fix/cockpit-k23-kachel-luecke | oui | GfCockpit.jsx | non | non | — | tuile EL | GF-07 | 41 | C1 | P |
| GF-09 | T28 : listes vides du GF-Cockpit, de la Statistik et de 25 écrans disent « nicht geladen » si la source tombe | m3/t28-39-1114 @96ccacf84f (contient t28-37, t28-38) | non (prod et 39) | GfCockpit.jsx, StatistikBereich.jsx, gemeinsam/quelleGefallen.js | non | non | `ui:fehlerzustand` | états vides (réseau coupé) | — | 39+ | — | P |
| GF-10 | G15 / G15-b : Lohn partiellement inconnu — exports et Gesamtlage GF disent « x MA ohne Lohnsatz », Gewinn/Marge pas donnés pour sûrs | fix/luecken-statistik + fix/cockpit-k23-kachel-luecke | oui | statistik/firmenkosten.js, lohnkosten.js, logic.js (rentabilitaetExportSicht, à fondre avec `ohneLohn` de prod), StatistikBereich.jsx, WirtschaftCockpit.jsx, GfCockpit.jsx | non | non | — | Rentabilität (CSV/PDF/Excel), Gesamtlage GF | GF-07 | 41 | C2 (part GfCockpit via C1) | M |
| GF-11 | Reparatur-Freigabe (09-H2) : la GF libère ou refuse (motif) une facture de réparation ; statuts freigegeben/abgelehnt avant « erledigt » ; Verlauf | fix/k3-reparatur-freigabe @adbc7bd386 ; migration 20261031120100 classée « abandon : droit sans lecteur » (le lecteur vient avec ce lot) | oui (5) | fuhrpark/reparaturFreigabe.js, ReparaturFreigabe.jsx, logic.js (PANNE_STATUS), repository.js ; lib/rechteKatalog.js ; scripts/w4/rechte-saat.mjs | non | oui : 4332xx, droit `sonder.reparatur_freigeben` (catalogue d'abord, puis role_permissions) | le droit (écran Rechte) | à FABRIQUER : boîte Freigabe dans Fuhrpark › Pannen (facture « an_leitung ») ; contrôle Rechte-Schirm | — | 41 | C6 + SQL | M |
| GF-12 | ba-07 F1 : Meine Aufgaben sans 2e boîte vide ; le détail ne dit plus « links » sous 1020 px | m1/ba-07-gf-1111 @54d60e0245 | oui (AufgabePanel.jsx) | todo/components/AufgabePanel.jsx | non | non | — | Meine Aufgaben < 1020 px | — | 41 | C1 | P |
| GF-13 | ba-07 F2 : l'exemple du champ de l'Assistent n'est plus « Was fehlt für meine Schicht? » pour un profil sans Schicht | m1/ba-07-gf-1111 | oui (AssistentFrage.jsx) | assistent/platzhalter.js, AssistentFrage.jsx | non | non | — | Assistent (GF, Statistiker) | — | 41 | C4 | P |
| GF-14 | ba-07 F4 : Kosten-Inventar, cellule Status « ✓ Standard » / « angepasst » | m1/ba-07-gf-1111 | oui (KostenInventar.jsx) | statistik/components/KostenInventar.jsx | non | non | — | Kosten-Inventar | — | 41 | C2 | P |
| GF-15 | ba-07 F3 : le bouton flottant Josan couvre « Fragen » de l'Assistent | banc .rouge sur m1/ba-07-gf-1111 ; correctif jamais écrit (FAUTE styles.js) | — | styles.js | styles.js | non | — | Assistent, téléphone | — | 42 | jeton | P |
| GF-16 | D3 / T1 / R1–R3 : garde SERVEUR des Aufgaben et Berichte (geprüft, vider, supprimer la tâche d'un autre) — droit MAJEUR | m2/s-koord-d3-39-1113 @d1daac97e4 (432920 v2 = 135300 + 135400) ; anciens coord/koord-garde-t1 @889decb104, koord-garde-t1b, koord-garde-r3, coord/gf-projekte-t25b @a21aec8574 | non vs 39 ; oui (docs) vs prod | supabase, lib/rechteKatalog.js (1 l.) | non | oui : 432920 (numéro A.mig déjà donné, posé hors ordre comme les autres du 39) | garde serveur (vérifier la clé AUS dans le corps) | — | — | 39+ | SQL | M |
| GF-17 | — fusionné dans GF-16 — | | | | | | | | | | | |
| GF-18 | rev-koordination : « Verknüpfen » ne renvoie plus titre ni porteur d'un écran périmé (L2-1) ; un geste par sous-tâche / pièce jointe (PR-gf-c-05) ; seul le poseur supprime une tranche | a/rev-koordination-1111 @8d00163456 | non | koordination/BerichtLeser.jsx, TeamleiterBereich.jsx, hooks.js, logic.js, repository.js, schirmRegeln.js | non | non | `koordination:loeschen_nur_poseur` AUS | Teamleiter, Bericht | — | 39+ | — | M |
| GF-19 | K23.9 Termin obligatoire pour une Aufgabe confiée à un autre service (pas pour les propositions auto) ; règle étendue aux Team-Aufgaben | feat/qcm-g1 @48a53638f6 | oui (12) | koordination/logic.js (todoFehler, fristPflichtFuerAuftrag), repository.js, GfCockpit.jsx, TeamleiterBereich.jsx, BerichtLeser.jsx, todo/TodoEcke.jsx, todo/teamAufgabe.js | non | non | — | GF-Cockpit, Teamleiter, Bericht « Aufgabe daraus », coin Todo (étoile Termin) | GF-18 | 41 | C1 | M |
| GF-20 | K23.13b : un Bericht reprend les Kennzahlen de la tuile de son Abteilung (une seule table) | feat/qcm-g1 | oui | koordination/logic.js, BerichtLeser.jsx, GfCockpit.jsx, App.jsx (1 l.) | App.jsx | non | — | lecteur de Bericht, GF-Cockpit | GF-19 | 41 | C1 (+J) | P |
| GF-21 | K23.7 : un même fait vu 3 jours sur 28 devient une Aufgabe « wichtig » du Teamleiter (« Befund kehrt wieder ») | feat/qcm-g1 | oui | koordination/logic.js, repository.js (faktenGesehen dans state:koordination), hooks.js, index.js, GfCockpit.jsx, todo/TodoEcke.jsx, verlauf/aktionen.js | non | non | — | Morgen-Digest, coin Todo | GF-19 | 41 | C1 | M |
| GF-22 | G27 : rappel d'échéance des tâches envoyé seul une fois par jour (après le 1er geste) | fix/luecken-aufgaben @5154555a8a | oui (6) | todo/erinnerungsWaechter.js, koordination/KoordinationWaechter.jsx, todo/repository.js | non | non | — | cloches « Heute fällig / überfällig » | — | 41 | C1 | M |
| GF-23 | mn10 : aufgabeErledigtSetzen vérifie qui coche | jamais écrit (ORDRES-LOT-15, preuves-dt-p1) | — | todo/repository.js | non | non | — | — | GF-16 | 42 | C1 | P |
| GF-24 | Banc rouge flex-zeilen sur TeamleiterBereich.jsx:438/440 | jamais écrit (ORDRES-LOT-17) | — | TeamleiterBereich.jsx | non | non | — | Teamleiter | — | 42 | C1 | P |
| GF-25 | D6 : Teamleiter et Gespräche — appliquer l'ordre du propriétaire du 24.10 | jamais écrit (DECISIONS-1111 D6) | — | koordination ; roles.js si l'ordre touche les vues | roles.js (peut-être) | non | — | Teamleiter | relire l'ordre du 24.10 (coord/uebergabe) | 42 | C1 (+J) | P |
| GF-26 | PJ-02 (réserve) : une ancienne référence « af:<rang> » masque le candidat de la personne qui occupe le rang | jamais écrit (audit-gfcockpit ; logic.js:429) | — | koordination/logic.js | non | non | — | GF-Cockpit | — | 42 | C1 | P |
| GF-27 | PR-gf-f-01 : champs < 16 px au téléphone (216 sur 375 en profil GF) | m2/p-gf-f-1112 @7f3c84c78d (banc .rouge) = PR-tl-f-01 | — | styles.js:4386-4389 (+541, 151, 155, 156, 1126) | styles.js | non | — | tous écrans GF à 390 px | — | 42 | jeton | M |
| GF-28 | PR-gf-f-03 : lignes styles.js 3337, 2888, 5060 (= PR-tl-f-02) | m2/p-gf-f-1112 (banc .rouge) | — | styles.js | styles.js | non | — | écrans GF | — | 42 | jeton | P |
| GF-29 | Audit CSS du profil GF (2920 cases, 146 écrans, 10 défauts) : base du contrôle visuel avant allumage | m3/audit-gf-1111 @19cfa7d3f5 (docs seuls) | non | docs | non | non | — | grille de contrôle pour `gf:profil_v2` | — | 43 | — | P |
| GF-30 | Autres défauts du passage « profil GF » (PR-gf-c-03 Rollen, -04 Schalter konfig, -07/-08/-09 paie, -11 Mitteilungen, -13 Datencenter ; gf-l-01/-02/-03) | m2/p-gf-c-1112 @2c0b71ea0b, m2/p-gf-l-1112 @5ab8dd5e30 (bancs .rouge) | — | hors de ce domaine | — | — | — | — | — | autres plans (droits, paie, komm, perf) | — | — |

## A2. SMART et JOSAN
| n° | item | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SM-01 | smart-ki parts 1–6 : bouton « Assistent KI » ; la direction pilote elle-même l'IA (droit `sonder.josan_ki`, RPC smart_ki_setzen) | m2/a2-durch-ki-1113 @2cbfd289d0 (+ m2/s-ki37-1113 @3af1091e43, m1/a3-lib-ki-1113 @e7a04744df ; revert du 36 smart-ki-36 repris ici) | au 39 | smart/kiSchalter.js, KiSchalter.jsx, auftragRepository.js, lib/rechteKatalog.js | non | oui : 432960 (au 39) | `smart.ki_knopf` AUS | bouton dans l'écran du Josan-Assistent | — | 39 | — | M |
| SM-02 | Josan G3 (L07) : l'assistant prépare aussi Krank et Material, pas seulement Urlaub | m3/josan-g3-38-1113 @df757e4e47 (josan-suite G3) | au 39 | lib/assistent/*, assistent/handeln.js, handelnTueren.js, App.jsx 2 l. (au 39) | (passé au 39) | non | `josan.handeln` | Assistent MA | — | 39 | — | M |
| SM-03 | JA7 Kennzahlen « vorlauf » : le pire cas = le plus PETIT délai | a/kennzahlen-vorlauf-1112 @76bc1ee8f3 | non | src/lib/audit/kennzahlen.js | non | non | `josan.vorwarnen` | — | — | 39+ | — | P |
| SM-04 | JA7 volet bande : les Vorwarnungen aussi dans la bande (Beifahrer) de l'écran visé, max 3, sans doublon | m2/josan-ja7-rp-1112 @88f6c955cc | oui (assistent/josanSchalter.js, smart/components/Lage.jsx) | assistent, smart | non | non | `josan.vorwarnen` | bande Josan, Lage | SM-03 | 41 | C4 | P |
| SM-05 | Auftragsbuch serveur (livre des ordres côté serveur) | en prod (20261112420100, fiche smart-auftragsbuch-server) | — | — | non | posée | `smart.auftragsbuch_server` AUS | Lage (livre) | SM-01 | 43 | — | P |
| SM-06 | Gedächtnis : mémoire et veilles de Josan côté serveur (G8) | en prod (20261112431320 ; m2/josan-g8-1112 ancêtre de la prod) | — | — | non | posée | `josan.gedaechtnis` AUS | — | — | 43 | — | P |
| SM-07 | Réglages Smart : bande à 7 lignes, Verbunden partout, Erfahrung reliée | en prod (fiches smart-band-sieben, smart-verbunden-alle, smart-erfahrung-verbunden) | — | — | non | non | `smart.band_sieben`, `smart.verbunden_alle`, `smart.erfahrung_verbunden` AUS | bande Josan 375/1280, clair/sombre ; volets Verbunden | — | 43 | — | P |
| SM-08 | Autres clés smart.* livrées (dauerauftrag_server, kette_kompass, ma_pastille, morgen_abend, radar_lage, staffelstab_lage, vorschau_kette, ziele_44, zwilling_woche, dossier_link_sicht, bilanz_lesen_recht, radar_oeffnen_recht) : relire l'état prod | fiches prod docs/schalter/smart-*.md ; absentes de la liste AUS de l'audit F | — | — | non | non | à relire (SELECT read_from) | — | — | 43 | — | P |
| SM-09 | 3 clés `smart:*` de fiches sans code en prod (audit F, noms non listés) | AUDIT-TRAIN1-37 §F | — | à identifier | ? | ? | à identifier | — | — | 42 | C4 | P |
| SM-10 | kein_modell (classé « abandonné », à réintégrer) : fiche d'allumage et sonde | m2/smart-kein-modell-fiche-1112 @0eb3d37e7d (docs seuls, 0 conflit) | non | docs | non | non | `smart.kein_modell` | — | SM-01 | 43 | — | P |
| SM-11 | T-04 : kiFluss envoie à l'IA le jour de Berlin, pas le jour UTC | m2/fix-plan-1111 @93d48d7f6d | oui | assistent (kiFluss) | non | non | — | — | — | 41 | C4 | P |
| SM-12 | 477-7.3 : la réponse de l'assistant va au compte qui a demandé (kontoId = account.id dans AssistentFrage et le relais du PlanungsPanel) | a/u-app3-g-1111 @41c9d8a499 (= wagon g de a/u-app3-h-1111 @b58306c489) | oui | AssistentFrage.jsx, App.jsx (PlanEdit reçoit account) | App.jsx | non | — | Planungsassistent | — | 41 | C4 (+J) | P |
| SM-13 | Daueraufträge : « verpasst » ne compte que les échéances passées (tolérance 1 h) ; Lesehilfe datumAus juge chaque « n.n » | m2/l-audit-mix-39-1113 @5a4ef097dc (T-05, T-06) | non | lib/assistent/dauerauftraege.js, lesehilfe.js | non | non | — | — | — | 39+ | — | P |
| SM-14 | « Für dich » affiché deux fois dans Heute sans Schicht | jamais corrigé (ORDRES-LOT-16 ; LageMitarbeiter.jsx:165 et :215) | — | smart/components/LageMitarbeiter.jsx | non | non | — | Heute (MA) | décision technique de la maquette qui fait foi (ORDRES-LOT-16) | 42 | C4 | P |
| SM-15 | Bande Josan « chic » : filet d'or, une ligne par phrase au bureau, chevron du « Warum », DANS le bloc consolidé (pas à l'ancien endroit) | josan-band-chic @b28a616c8c (« NON POSÉ, référence ») | oui (styles.js) | styles.js | styles.js | non | — | bande Josan (Wochenplan, MA, Lage), clair/sombre, 375 et 1280 | SM-07 | 41 | jeton | P |
| SM-16 | Les branches SMART d'octobre : smart-ketten-hosts @fcb39ee7c2, smart-ketten @599679b655, smart-pruefassistent @ca5d3d8467, smart-lage-ma @0336c5417c, smart-bilanz @d472464960, smart-woerterbuch @a721d10771, smart-vorschau @effc95b3be, lohn-vorschau-file @2243c872a1 (+ josan-band-chic = SM-15) | OUBLIS §2 | oui (anciennes) | tous leurs fichiers existent en prod en version plus récente (vérifié fichier par fichier) | — | — | — | — | — | 43 (abandon tranché : ne pas fusionner) | — | — |
| SM-17 | Suite Josan G1–G8 | m2/josan-suite-1112 (rapport) | — | G1/G2/G4 = josan-g124, G5–G7 = josan-g567, G8 = josan-g8 : ancêtres de la prod ; G3 = SM-02 | — | — | — | — | — | DÉJÀ (prod/39) | — | — |
| SM-18 | a/chef-uniques-smart-1112 @365a394fbf (union smart-ch4 + josan-ja8) | OUBLIS §2 | oui (App.jsx) | smart-ch4 et josan-ja8 sont en prod | — | — | — | — | — | 43 (ne pas reprendre) | — | — |
| SM-19 | JA4 porte ArbZG (m2/josan-ja4-1112) | OUBLIS | oui | arbzgSchreiben.js… | — | — | `josan.arbzg_tor` | — | ArbZG reste éteint (ordre) | hors plan | — | — |

## A3. PROJEKTE et NACHTRAG (ba-04-chantier, qcm-g1 K21.x, qcm-los-a1/a2, Tracker, LV)
| n° | item | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PN-01 | ba-04 F1 + F2 : la section SOLL suit le projet ouvert ; un champ SOLL traversé sans saisie n'écrase plus le collègue (= PR-gf-c-06) | m1/ba-04-chantier-1111 @0e9e7fe4dd | oui (LvLosePanel.jsx, LvWaechter.jsx, ProjekteBereich.jsx) | projekte/components | non | non | — | Projekte › SOLL | — | 41 | C3 | M |
| PN-02 | ba-04 LV : un seul Nachtrag LV en cours par Los (F3) ; « Bearbeiten » d'un Nachtrag n'envoie que les champs changés (F5) ; Rechnungsschlüssel du Los écrit au changement seulement (F6) | m1/ba-04-chantier-1111 | oui | projekte/repository.js, LvLosePanel.jsx | non | non | — | Nachtrag LV, Los | — | 41 | C3 | M |
| PN-03 | ba-04 : PDF dit « Ist corrigé à la main » (F7) ; Verlängerung sans Schichten à venir (F8) ; numéro porté seulement par des Schichten stornées non proposé (F12) ; Budget négatif refusé (F13) | m1/ba-04-chantier-1111 | oui | projekte/* | non | non | — | PDF projet, Budget | — | 41 | C3 | M |
| PN-04 | ba-04 : singulier/pluriel (F9, F10, F11) ; erreur console `<tr>` (E1) ; la cloche LV repose une alarme qui revient (H2) | m1/ba-04-chantier-1111 | oui | projekte/components, LvWaechter.jsx | non | non | — | alarme LV | — | 41 | C3 | P |
| PN-05 | ba-04 W1577 : « 📥 Postfach » sur chaque Baustelle d'une KW dépliée ; D1 le livre « Projektmanagement » lit titel/pnr | m1/ba-04-chantier-1111 | oui | projekte, dokumentation/buecher | non | non | — | Projekte KW, Dokumentation | — | 41 | C3 | P |
| PN-06 | ba-04 hors module : Lohnbuch ne prête plus Büro/Freigabe d'un homonyme (L1) ; « Öffnen in Lohn-Monat » ouvre le mois affiché (A1) ; Krank corrigé → cloche Verwaltung (H3) | m1/ba-04-chantier-1111 | oui | lohn, abschluss, durchfuehrung | non | non | — | — | — | 41 | zone paie (couloir du plan paie) | M |
| PN-07 | K21.17(b) : saisir un ou plusieurs Zahlungseingänge sur un Nachtrag facturé, tracés au Verlauf | feat/qcm-g1 @48a53638f6 | oui | projekte/repository.js (nachtragZahlung), nachtrag.js, ProjekteBereich.jsx (zahlForm), export.js, verlauf/aktionen.js, lib/befehle.metier.js | non | non | — | à FABRIQUER : formulaire de paiement sur la carte du Nachtrag | — | 41 | C3 | M |
| PN-08 | K21.13 : joindre le Nachweis (pièces, Einsätze, LN) à un Nachtrag | feat/qcm-g1 | oui | mêmes fichiers + porte de fichiers actuelle | non | non | — | à FABRIQUER : nachweisForm sur la carte, export | PN-07 | 41 | C3 | M |
| PN-09 | A2 : « Marge gesichert » devient « Restbudget » (garder P-15 « Marge nicht messbar ») | feat/qcm-los-a1 @3074351c06 | oui | ProjekteBereich.jsx, nachtrag.js | non | non | — | prévision projet | — | 41 | C3 | P |
| PN-10 | Storno d'un Nachtrag DÉJÀ genehmigt, motif obligatoire, ne compte plus (forecast, Übersicht) | feat/qcm-los-a2 @ef62e49564 | oui (8) | nachtrag.js (genehmigt → storniert), repository.js, ProjekteBereich.jsx ; vérifier trg_18b (20261109110200) | non | non | — | Projekte › Nachträge | — | 41 | C3 | P |
| PN-11 | Après création/modification d'un projet, l'écran attend la relecture (12 appels `invalidiere`) | sim5/korrektur-o5 @756bcb667c | oui | projekte/repository.js | non | non | — | Neues Projekt / Nachtrag | — | 41 | C3 | P |
| PN-12 | T48 Bautagebuch v2 | m3/t48-38-1113 @417d1ba4af (anciens m1/ba-20-t48-v2 @5eb5aae7b2, m1/ba-15-t48-* : dépassés) | au 39 | bautagebuch/*, dokumentation | non | oui : 432760 (au 39) | `doku:bautagebuch` AUS | Bautagebuch Büro + Eintrag + bouton Heute | — | 39 | — | M |
| PN-13 | Nachtrag-Tracker (alarme du suivi des Nachträge) | en prod (fiche projekte-nachtrag-tracker) | — | — | non | non | `projekt.tracker.alarm` AUS | Tracker (Kurve, Los, Vergleich) | — | 43 | — | P |
| PN-14 | T51 W1 : pastille Projekt·Los du Kasten et facette « Projekt » du Wochenplan — fautes F1–F6 posées dans App.jsx | a/u-app3-t51w1-1112 @4d9eb12055 (les fichiers projekte sont déjà en prod à l'octet ; reste App.jsx 6 l. + ProjekteBereich.jsx) | non vs 39 | App.jsx, ProjekteBereich.jsx | App.jsx | non | — | Wochenplan (pastille, filtre) | prouver que F1–F6 manquent encore | 40 | jeton | P |
| PN-15 | Renommer une Baustelle garde coordonnées vérifiées et adresse du Kasten (aup-pj-01, VT2609 #15) ; une ville n'est plus prise pour un pays (aup-pj-02) | m2/l-audit-mix-39-1113 @5a4ef097dc (anciens a/u-app1-adrfelder @bfd3fd892d, a/l-audit-mix-1111) | non | lib/adresseUmbenennen.js, baustellen-adresse.js, navigation/adresse.js | non | non | — | — | — | 39+ | — | P |
| PN-16 | — fusionné dans PN-15 — | | | | | | | | | | | |
| PN-17 | `chantier:spiegel_lesen_wie_kv` : la Baustelle se lit comme le KV | en prod (20261111421500) | — | — | non | posée | AUS (« allumable maintenant » depuis le 13.11) | écrans Baustelle | — | 43 | — | P |
| PN-18 | PJ-03 : le bandeau Nachträge de la Statistik suit la période choisie | jamais écrit (StatistikBereich.jsx:922) | — | statistik | non | non | — | Statistik | GF-06 | 42 | C2 | P |
| PN-19 | PJ-04 : la correction manuelle de l'Ist change aussi les tableaux KW/Monat/Jahr | jamais écrit | — | projekte, statistik | non | non | — | Projekte, Statistik | — | 42 | C3 | M |
| PN-20 | Après un Nachtrag ou un Ist validé, l'onglet ouvert relit et dit « le mois a changé depuis la clôture » | jamais écrit (ORDRES-LOT-19, simulation KW46) | — | projekte / abschluss | non | non | — | onglet ouvert | — | 42 | C3 | P |
| PN-21 | G24 : ajouter 'storniert' à l'enum `nachtrag_status` | fix/luecken-aufgaben (20261031110200, classé ABANDON) | — | supabase | non | (oui si repris) | — | — | — | 43 (abandon proposé) | — | P |
| PN-22 | qcm_a5 nachtraege_wache (20261031141700) | feat/qcm-los-a2 | — | — | — | — | — | — | — | 43 (abandon : la prod archive, G25) | — | — |
| PN-23 | s-chantier datei-vorkommen 421910, 421920, 421940, 421960 | m2/s-chantier-1111 (« JAMAIS : retirées, elles rouvraient l'oracle ») | — | — | — | — | — | — | — | 43 (abandon maintenu) | — | — |

---

# B. MODULES MÉTIER

## B1. STATISTIK / WIRTSCHAFT / RENTABILITÄT / KOSTEN & ERLÖSE
| n° | item | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ST-01 | D9 : Kosten/Erlös je Mitarbeiterstunde sur les heures du Lohn | m1/ba-18-d7-d9-1113 @fce614a889 (source coord/stat-mineurs @fabec25743) | au 39 | statistik/wirtschaft.js, WirtschaftCockpit.jsx | non | non | — | Wirtschaft | — | 39 | — | P |
| ST-02 | K20.15 : Frist obligatoire pour une décision / mesure du Wirtschafts-Cockpit | feat/qcm-g1 | oui | wirtschaft.js (entscheidungFehler), WirtschaftCockpit.jsx | non | non | — | nouvelle décision (étoile) | — | 41 | C2 | P |
| ST-03 | A4 : à la clôture du mois de paie, le coût salarial par chantier s'archive seul | feat/qcm-los-a1 | oui | statistik/lohnkosten.js, abschluss/MonatsAbschluss.jsx, lohn/LohnBereich.jsx (porte lohnkostenAblegen) | non | non | — | Monatsabschluss puis Statistik › Lohnkosten | — | 41 | C2 (+ zone paie) | M |
| ST-04 | A7 : avertissement quand on clôture le mois en cours | feat/qcm-los-a1 | oui | abschluss/logic.js, MonatsAbschluss.jsx | non | non | (voir `abschluss.laufender_monat` posé au 38) | Monatsabschluss | prouver qu'A2-partiels-20 ne le fait pas déjà | 41 | zone paie | P |
| ST-05 | K0304.11b : un Befund et sa tâche se créent dans un mois clos (chiffres inchangés) | feat/qcm-los-a1 | oui | statistik/befunde.js | non | non | — | Befunde mois clos | — | 41 | C2 | P |
| ST-06 | G16-b : bornes de période lues au jour de Berlin | fix/cockpit-k23-kachel-luecke | oui | statistik/logic.js (periodenDatum) | non | non | — | bascule de période | GF-06 | 41 | C2 | P |
| ST-07 | rev-statistik : « Lohn vorläufig » au Cockpit et lacune à la Wirtschaft (P038, = ba-07 F7 BLOQUANT) ; trier/changer de période sans refaire buildGeld (c-stat 01-02) ; Befunde mois clos en une lecture, carte Lohnkosten 44 px (c-stat 03-04, PR-gf-f-02) ; onglets Tag/Jahr 44 px (c-stat 09) ; « Aggregat ablegen » dit vrai (P058-2) ; Kostenmodell « 12abc » refusé, mot long coupé (P098) | a/rev-statistik-1111 @75a62f2988 (+ banc .rouge de m1/ba-07-gf) | oui (3) | statistik/StatistikBereich.jsx, WirtschaftCockpit.jsx, wirtschaft.js ; part GfCockpit | non | non | — | Cockpit, Wirtschaft, Lohnkosten, Kostenmodell 390/1440 | — | 41 | C2 (part GfCockpit via C1) | M |
| ST-08 | PR-dispo-l-04 : rouvrir Cockpit ou Kosten & Erlöse ne refait ni buildGeld ni le Gewinn des 12 semaines (useFirmenErgebnisse) | m2/zero-pr-dispo-l-04-1111 @fb45682837 (partie statistik seulement ; n°48–54 Dokumente = autre plan) | oui (12) | statistik hooks | non | non | — | Cockpit, Kosten & Erlöse | — | 41 | C2 | P |
| ST-09 | A6 : ErloesSchirm (sous AUS) en cartes à 390 px, liste entière | m2/a6-erloes-karten-39-1113 @bfa73a1ede | non vs 39 ; oui (docs) vs prod | 1 fichier statistik | non | non | — | Erlöse 390 | — | 39+ | — | P |
| ST-10 | Statistik Entscheidungen : une correction ne garde que les champs changés | l4c-d1 @17d296bb40 | oui | statistik/entscheidungen.js | non | non | — | corriger une proposition | — | 41 | C2 | P |
| ST-11 | Statistik : l'action attend la relecture des 3 files | sim5/korrektur-o5 @756bcb667c | oui | statistik/hooks.js | non | non | — | saisie Statistik | — | 41 | C2 | P |
| ST-12 | Fonction serveur `lohnkosten_je_baustelle` (somme par chantier et par mois, sans les fiches), droit `personalkosten.select` | l3-statistiker @865474d08e | oui (2) | migration neuve, statistik/lohnkosten.js (jeBaustelle) | non | oui : 4332xx | — | Statistik, Rentabilität, Wirtschaft (Statistiker, Projektmanager) | — | 41 | C2 + SQL | G |
| ST-13 | Seuil MIN_KOEPFE = 2 (montant caché sous 2 personnes) | l3-statistiker | — | — | — | — | — | — | contredit la décision C7 (« Kleine Gruppe » affichée) | 43 (abandon) | — | — |
| ST-14 | Leerstand : une maison sans occupant compte 100 % Leerstand au lieu du chantier de la fiche | audit/vorschlag-g4a-leerstand @1a359e9279 | oui (docs seulement) | statistik/sammler.js, unterkunft/logic.js, UnterkunftUebersicht.jsx | non | non | — | Rentabilität, Unterkunft › Übersicht | DÉCISION du propriétaire (Q1 « état gardé ») | 43 | C2 | M |
| ST-15 | D2 L-M7 / L-M12 : la Statistik (FinanzenView) dit les mêmes chiffres que la paie | jamais écrit | — | statistik | non | non | — | Finanzen | — | 42 | C2 | M |
| ST-16 | ST-05 (réserve) : le fixe compté depuis l'entrée surestime les mois payés à l'heure | jamais écrit | — | statistik | non | non | — | — | — | 42 | C2 | P |
| ST-17 | ST-07 (réserve) : facture payée + avoir → « eingegangen » > « fakturiert » | jamais écrit | — | statistik | non | non | — | — | — | 42 | C2 | P |
| ST-18 | Le bandeau « Lohn ≈ » et la Statistik estiment l'ÜZ par Schicht au lieu de la règle de paie | jamais écrit (audit-lohn mineur) | — | statistik | non | non | — | — | — | 42 | C2 | M |
| ST-19 | R3.3 lohnkosten_ablage sans écran lohn (rouge restant) | jamais écrit (audit-droits) | — | statistik/LohnkostenAblage | non | non | — | — | — | 42 | C2 | P |
| ST-20 | Banc MM3 : pas d'avertissement « veraltet » sans cache (Wirtschaft) | jamais écrit | — | banc | non | non | — | — | — | 42 | C2 | P |
| ST-21 | `.wis-kopf` (Wirtschaft) colle à 0 sous un fil à 3 niveaux | jamais écrit (styles.js:13722) | — | styles.js | styles.js | non | — | Wirtschaft, fil à 3 niveaux | — | 42 | jeton | P |
| ST-22 | c-stat 08 : au bureau les boutons tombent à 35 px | banc .rouge sur a/rev-statistik ; FAUTE styles.js jamais corrigée | — | styles.js | styles.js | non | — | Statistik 1440 | — | 42 | jeton | P |
| ST-23 | Banc perf-b1-kosten : un collègue à clé de nom NULL dans une Schicht Sakra partagée | jamais écrit (ORDRES-LOT-18) | — | banc | non | non | — | — | — | 42 | C2 | P |
| ST-24 | Ancres de banc : `chefin-rentab-defizit` par ligne (ANC1 m-4), `data-id` des Befunde (Wirtschaft.jsx), `statistiker-mitteilungen` | coord/l4-anc1-t24, l4c-d2, l4c-anc2 | oui | StatistikBereich.jsx, Wirtschaft.jsx, App.jsx | App.jsx (1 ancre) | non | — | aucun (banc) | — | 41 | C2 (+J) | P |
| ST-25 | Décisions Statistiques D1, D3–D6 jamais tranchées | coord/uebergabe PASSATION-COORDINATEUR-1111.md:71 | — | — | — | — | — | — | DÉCISION | 43 | — | — |

## B2. MATERIAL (ba-05-material, ba-05-suite)
| n° | item | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| MT-01 | ba-05 Ausgabe / Rückgabe / Verbrauch : un retour ne ressuscite pas le consommé (A1) ; plafond « mehr verbraucht » par normName (A2) ; écriture liée non supprimable seule (A3/A4) ; vider le journal garde le consommé (A5) ; « nicht erhalten » pas fermé par une sortie annulée/planifiée (A6) | m1/ba-05-material-1111 @371e5ebea4 | oui (MaterialAktionSheet, MaterialMaBereich, logic.js, repository.js ; + kraftstoff vs 39) | material/* | non | non (418420 déjà posée = 429310) | `material.ma_nicht_erhalten` | Material Bestand, MA | prouver chaque fonction contre ba05-w2 du 39 | 41 | C7 | M |
| MT-02 | ba-05 Fehlschlag / Storno / Korrektur : transfer_strittig hors veille 14 j (B1) ; pas de Storno sur Ausgabe fehlgeschlagen (B2) ; reliquat d'Annahme plafonné (B3) ; Verlust/Schaden plafonné, Bestand suit (B4) ; lever un Fehlschlag refusé si pièces rentrées (B5) | m1/ba-05-material-1111 | oui | material/repository.js, logic.js | non | non | — | Verfolgung | MT-01 | 41 | C7 | M |
| MT-03 | ba-05 divers : Defekt traité par pièce entière (C3) ; badge « unter Mindest » sur le disponible (C4) ; Ausgabe·Rückgabe nomme le receveur (C5) ; Baustelle = normName (D1) ; jambe de départ pas « defekt » (D2) ; titre du jour (D3) ; Wochenrückblick solde la paire (D4) ; jour de Berlin (D6) ; Ausgabe depuis vorgabe réécrit le TOTAL (E1) ; veille 14 j seulement pour qui écrit (E2) ; réservation de Prüfung non transférable (E3) ; date stable du catalogue (L06 §10) ; refus de Rückgabe avec motif (S-066 n°19) | m1/ba-05-material-1111 | oui | material/* | non | non | — | Material (Lager, Baustelle, Wochenrückblick) | MT-01 | 41 | C7 | G |
| MT-04 | ba-05-suite : droit Material sur inventarFeld (material-1) ; Teilannahme « fehlt » (motif MA lu, reliquat gesperrt, cloche `restFehlt`) ; « Verbrauch ohne Ausgabe » pour le Lager (A2) ; consommation 30 jours par article et UNE source pour verbrauch30 (material-6) ; Team = même Baustelle, « Für Baustelle », positions libérées (material-7) ; anti-double-scan qui survit (material-9) ; mois clos dit avant « Menge korrigieren » (material-13) ; echtzeitHistorie storniert/fehlgeschlagen (RETEST l.218) ; bandeau ANNULLIERT (material-4) ; phrases « Grund … Pflicht » et « Prüfe Foto » (mitarbeiter-1/-2) | m1/ba-05-suite-1111 @b9d2a0f3b6 = a/u-app3-c-1111 @3fe94aee66 (doublon : une seule source) | oui (echtzeitKarte.js, MaterialVerfolgung.jsx, material/repository.js) | material/*, App.jsx l.15776 | App.jsx ; echtzeitKarte (régénérée, jamais à la main) | non | `material_inventarfeld_recht` AUS + interrupteur Teilannahme AUS | MA réception partielle, Lager | MT-01 | 41 | C7 (+J) | G |
| MT-05 | Miete : un brouillon ouvert avant une modif d'un autre onglet ne l'écrase plus (P064-02) ; zurücknehmen nomme l'article (P064-06) ; « 1 offener Vorschlag » au singulier | a/corr-g3-divers-1111 @28c8e4967b | oui (5) | material (Miete) | non | non | — | Material › Miete | — | 41 | C7 | P |
| MT-06 | Catalogue de base semé une seule fois au démarrage, ligne Verlauf « Material-Stammdaten in den Bestand übernommen » | l4c-d3 @013b50b65a | oui | material/stammdaten.js, repository.js, App.jsx, verlauf/aktionen.js, i18n | App.jsx | non | — | Material › Bestand | — | 41 | C7 (+J) | M |
| MT-07 | Material du Teamleiter en lecture seule (mot du propriétaire du 24.10) | revert-material-teamleiter (roles.js) | à prouver en prod | roles.js | roles.js | non | — | Material (profil TL) | relire roles.js prod | 41 | jeton | P |
| MT-08 | « ⇄ Transferieren » grisé avec motif sans `schreiben.material` (R33) | fix/r34-material-knopf (= fix/r33-modul-unterkunft-fuhrpark) | à prouver | MaterialVerfolgung.jsx | non | non | — | Material (profil sans droit) | — | 41 | C7 | P |
| MT-09 | Ancre `data-anker="material"` (racine Material) | l4c-anc2 | oui | App.jsx | App.jsx | non | — | aucun | — | 41 | jeton | P |
| MT-10 | `material:stueck_familien` : fiche en prod ; code porté par verw-c (39) | AUDIT F (fiche sans code) ; verw-c @5963b21cbd | — | material/repository.js | non | non | `material:stueck_familien` AUS | Material | prouver le code au 39 | 43 | — | P |
| MT-11 | D23 Material-Postfach, ba05 wagon 2 (K-01, R-02) | m3/ba05-w2-38 @691d7122d9 | au 39 | material, kraftstoff, fuhrpark | non | (posées) | — | Postfächer | — | 39 | — | M |

## B3. KRAFTSTOFF et TANK
| n° | item | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| KS-01 | D4 Rückzahlung-garde : Rückforderung seulement pour une Anfrage genehmigt, une seule vivante (client + trg_12) | au 39 (432930) ; source coord/rueckzahlung-garde @54d382bcd8 (ACCEPTÉ) | au 39 | kraftstoff/repository.js | non | oui : 432930 (au 39) | `kraftstoff:rueckzahlung_nur_genehmigt` AUS | Leitstand › Rückzahlungen | — | 39 | — | M |
| KS-02 | Rückzahlung S6 : « storniert → non storniert » traité comme un ajout | jamais écrit (ORDRES-LOT-15) | — | kraftstoff/repository.js (+ trg_12 si serveur) | non | peut-être (4332xx) | même clé que KS-01 | — | KS-01 | 42 | C5 | P |
| KS-03 | Banc : chercher toute lecture de `status` dans la porte (mutant M4) | coord/l4-m4-t24 | oui | scripts/banc | non | non | — | — | KS-01 | 42 | C5 | P |
| KS-04 | Exception du Tankmanager : dispenser un MA de rembourser (statut « ausnahme », motif obligatoire, auteur, date) ; registre vu par GF, TL, EL, QM ; EL ouvre Kraftstoff en lecture | t10-tank-rueckzahlung @20e016a407 (t11-tank-rueckzahlung = doublon) | oui (4) | kraftstoff/rueckzahlungAusnahme.js, repository.js, hooks.js, LeitstandRueckzahlungen.jsx ; lib/roles.js (domaine `kraftstoff_rueckzahlung_ausnahme`, DISPO_ALLOW einsatzleiter + fuel) ; i18n | roles.js | à vérifier (semer le domaine côté serveur) → 4332xx si oui | domaine réglable dans la matrice | registre des exceptions à contrôler 390/1440 | KS-01 | 41 | C5 (+J) | M |
| KS-05 | T40 étape 5 : l'alerte de consommation calculée par le serveur comme par l'écran | m3/t40-e5-39-1113 @7600c78db4 (RENDU, merge 39, 4 bis) | non (prod et 39) | kraftstoff/* (38 fichiers) ; reste `vertrag.js` à passer au jeton src/lib | non | non (402140 déjà posée) | `kraftstoff:alarm_server` AUS | — | T40 en prod (a/t40-1112), client t40-waechter au 39 | 39+ (sinon 40) | — | G |
| KS-06 | T40 v2 / voie B étapes 3-4 (graphe de la règle : schalterKarte, geoNaehe, planbarkeitMelder, akteurKarte) : posé puis REVERT DÉCLARÉ dans verw-c | m2/verw-c-38-1113 @5963b21cbd | à prouver | lib + kraftstoff | ? | non | — | — | KS-05 | 42 | C5 | M |
| KS-07 | Tankbelege 10-M4 : l'avertissement « Tankbeleg fehlt » ouvre la demande (« Beleg jetzt hochladen ») | fix/k3-waechter-server @a1bd382c70 | oui | App.jsx (MaGrosseWarnung) | App.jsx | non | — | MA › Heute / Plan | — | 41 | jeton | P |
| KS-08 | Tankbelege 10-K4 (cloche « ticket reste nécessaire »), 10-M1 (montant masqué « nicht sichtbar »), 10-K3 (MA voit si l'Aufrechnung est active) | fix/k3-waechter-server | oui | kraftstoff/k3Hinweise.js, logic.js, LeitstandBelege.jsx, hooks.js, MeineAnfragen.jsx | non | non | — | Leitstand Belege, MA Anfragen | — | 41 | C5 | P |
| KS-09 | u-app3-e : bandeau des lectures en échec (FG, Tankbeleg-Zuordnung) ; l'avertissement MA dit « konnte nicht gelesen werden » ; ZertPflege demande confirmation et trace `stammdaten/nachweis_entfernt` | a/u-app3-e-1111 @8e6e0f5c5e (fusion propre) | non vs 39 | App.jsx (16 l.), verlauf/aktionen.js | App.jsx | non | (③ `plan:storno_grund_pflicht` : autre plan) | Kraftstoff, MA, Stammdaten | — | 40 | jeton | P |
| KS-10 | ba-05 Tank : « Zur Bestätigung » mène à une Schicht confirmable ; récap km « Route nicht gefunden » ; hors ligne « ⏳ wartet auf Netz » ; Lohnabzug exige le droit de décision (AB-60) ; Verlauf « Kontobewegung storniert » (AB-98) ; compte nommé par les Stammdaten (INVARIANTS l.173) | m1/ba-05-material-1111 | oui (vs 39 : KraftstoffLeitstand, kraftstoffPostfach) | kraftstoff/* | non | non | — | Tank MA, Leitstand | MT-01 | 41 | C5 | M |
| KS-11 | Ticket déposé deux fois sans fichier = un seul ; correction identique = rien ; contrôle → cloche « Tankbeleg geprüft » à id stable | l4c-d1 @17d296bb40 | oui | kraftstoff/repository.js | non | non | — | Postfach, Prüfung | — | 41 | C5 | P |
| KS-12 | calcFuelWeek : les euros de la semaine rejoignent l'écran (F-01/F-02) | a/l-audit-mix-1111 @d2c7aba6e7 (partie « après la paie ») | oui (2) | kraftstoff ; carte temps réel | echtzeitKarte (régénérée) | non | `flotte:fuelwk_treffpunkt` AUS | Kraftstoff Woche | — | 41 | C5 | P |
| KS-13 | Archive hebdomadaire Kraftstoff | en prod (20261112431150) | — | — | non | posée | `kraftstoff:wochen_archiv` AUS | — | — | 43 | — | P |
| KS-14 | Saisie Kraftstoff après coup par le MA | en prod (train 37) | — | — | non | posée | `kraftstoff:ma_nachtraeglich` AUS | MA Tank | — | 43 | — | P |
| KS-15 | Préchargement Kraftstoff après `load` (C1b) | a/l-perf-1111 @3fadf21efd | oui (docs) | src/lib/kraftstoffVorladen.js, main.jsx | non | non | — | — | frontière plan perf | 41 | lib (plan perf) | P |
| KS-16 | 11 gabarits de bancs Kraftstoff (CET 11–13, 38 faux verts retirés) | coord/l4-cet-t24 (ACCEPTÉ T11) | oui | bancs | non | non | — | — | — | 42 | C5 | P |

## B4. FUHRPARK et FAHRGEMEINSCHAFT
| n° | item | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| FZ-01 | Masque du permis suit `sonder.fuehrerschein_pflegen` (sinon lecture seule + avis) (09-M4) | fix/k3-reparatur-freigabe @adbc7bd386 | oui | fuhrpark/fuehrerscheinRecht.js, FuhrparkBereich.jsx, repository.js | non | non | — | Führerscheine (profil sans droit) | — | 41 | C6 | P |
| FZ-02 | Feux TÜV J-60/J-30/J-7 (09-K1/K2) ; dates au calendrier, 0 € refusé, gros montant confirmé (09-K4) ; « Zuordnen & beantworten » (09-K5) ; cloche d'expiration du permis 60/30/7 (09-K6) | fix/k3-reparatur-freigabe | oui | fuhrpark/plausibel.js, kfzBetragRueckfrage.js, anfrageZuordnen.js, fuehrerscheinWaechter.js, FuhrparkBereich.jsx | non | non | — | TÜV & Wartung, Kfz-Kosten, Anfragen ; cloches | GF-11 (même branche) | 41 | C6 | M |
| FZ-03 | Permis : la GF (chefin) dans le STANDARD de `sonder.fuehrerschein_pflegen` (client + catalogue), sinon « Standard wiederherstellen » lui reprend le droit | a/l-f47-f94-1111 @a2559725b7 ; a/l-refus-10-1111 @54fd6106fd (= a/l-refus-g13-1111) | oui (lib/rechteKatalog.js) | rechteKatalog.js | non | oui : 4332xx, ajout seul au standard (ex-20261111404700) | — | Rechte-Schirm | — | 41 | SQL | P |
| FZ-04 | TÜV neuf refusé s'il est passé ou à plus de 3 ans (F-02) ; cloches TÜV / « braucht ein Fahrzeug » changent de jour à minuit de Berlin (F-03) ; Freigabe de trajets refuse le même jour deux fois (F-04) | m1/ba-05-material-1111 = m1/ba-05-a7w03r01-abandon-1111 @a2b0d5f2fc (doublon) | non vs prod ; oui vs 39 (kraftstoff) | fuhrpark/*, Freigabe trajets | non | non (posées) | — | TÜV & Wartung | — | 41 | C6 | P |
| FZ-05 | tuevNeu appelle ereignisSpeichern sans clientRequestId | jamais écrit (ORDRES-LOT-15 ; tuevNeu.js:28) | — | fuhrpark/tuevNeu.js | non | non | — | — | — | 42 | C6 | P |
| FZ-06 | T07 Bußgeld : le conducteur à la date lit l'heure DÉCLARÉE du protocole (zeitpunkt) avant ts | m1/ba-14-t07-1112 @ecbd0c08eb | non vs 39 ; oui vs prod | fuhrpark/bussgeld.js, App.jsx (1 l.) | App.jsx | non | `fuhrpark:bussgeld_abzug` AUS | Bußgeld | — | 40 | jeton | P |
| FZ-07 | Fahrgemeinschaft : FG confirmée du jour pour einsteigen / doppelt (G-01) ; cloche « Abfahrt … (Vortag) », heure confirmée sur la carte (G-02) ; Umweg-Grenze km respectée (G-04) ; départ en instants de Berlin (G-05) ; Absage sur FG beendet refusée (G-06) ; heure de Zusage Berlin (G-07a) ; tuile Statistik FG = somme des cartes (G-07b) ; registre §23b garde le droit (AB2-3) ; « alle geklärten Fälle zeigen » (AB2-6) | m1/ba-05-suite-1111 = a/u-app3-c-1111 | oui (fahrgemeinschaft/repository.js, echtzeitKarte) | fahrgemeinschaft/* | echtzeitKarte (régénérée) | non | — | Fahrten, Probleme | — | 41 | C6 | M |
| FZ-08 | « Meine Meldungen » Fuhrpark (AB2-0) et Fahrgemeinschaft (AB-11), en lecture dans MEIN FAHRZEUG et MEINE FAHRGEMEINSCHAFT | m1/ba-05-suite + a/u-app3-h-1111 @b58306c489 (part App) | oui | fuhrpark/repository.js, fahrgemeinschaft, App.jsx | App.jsx | non | — | MA › Mein Fahrzeug, Meine FG | — | 41 | C6 (+J) | M |
| FZ-09 | « Meine Fahrgemeinschaft » montre les Fahrten placées à la main (07-B-01) ; monter/descendre sonne chez le MA et le conducteur ; pas plus de places que de sièges (K14.9b) | fix/k3-fg-ma @7677639ae4 | oui (2) | fahrgemeinschaft/meineFahrten.js, repository.js, logic.js, App.jsx | App.jsx | non | — | MA FG, Dispo › Fahrten | — | 41 | C6 (+J) | M |
| FZ-10 | rev-fahrgemeinschaft 13–17 : bestätigen relit la fiche du véhicule ; constat de Durchführung sans droit FG le dit ; 8 questions sans 🗑 ; règle 9/10 rejugée au rejeu hors ligne | a/rev-fahrgemeinschaft-1111 @432e0667d0 | oui | FahrgemeinschaftBereich.jsx, repository.js | non | non | — | Fahrgemeinschaft | prouver ce que le train 32a a déjà pris | 41 | C6 | M |
| FZ-11 | « Verbrauch Bus » peut être vidé (A#41-bis) | a/u-app3-d-1111 @204b040fc4 | oui (1) | flotte | non | non | — | Fahrzeug bearbeiten | — | 41 | C6 | P |
| FZ-12 | Verlauf : l'akteur de `fahrzeug_dokument_angelegt` nomme la personne | t10-gs-audit @6ec122993c (partie fuhrpark ; distanz et kanal = autres plans) | oui | fuhrpark/repository.js:1164 | non | non | — | Verlauf | — | 41 | C6 | P |
| FZ-13 | D7 : `fahrzeuge.aktueller_mitarbeiter_id` rempli par l'app à chaque attribution (le déclencheur trg_50 et l'historique existent ; le client écrit « volontairement absent ») + rattrapage par l'app (3 sur 48 remplis en prod) | jamais écrit côté app (DEMANDE 39 à ba-18 : seul D9 livré) | — | fuhrpark/repository.js:1637/1692 | non | non | — | Fuhrpark › Zuordnung | — | 42 | C6 | M |
| FZ-14 | D14 Fahrgemeinschaft F5 : corriger les adresses pour l'avenir seulement | jamais écrit (DECISIONS-1111) | — | fahrgemeinschaft | non | non | — | — | — | 42 | C6 | P |
| FZ-15 | fzteam : Teamleiter voit « Fahrzeuge meines Teams » en lecture | a/u-app3-fzteam2-1112 @e88cab1776 via D15 | au 39 | fuhrpark/teamFahrzeugeLesen.js | (au 39) | oui : 432730, 432740 (au 39) | `fuhrpark:team_sicht` AUS | Fuhrpark TL | — | 39 | — | M |
| FZ-16 | Livrés AUS au 38 : T02 Schaden sur tout véhicule (432330), T07 retenue Fuhrpark (432370), permis TL/EL v4 (432600) ; Fahrzeug-Notiz (432910, en prod) | en prod | — | — | non | posées | `fuhrpark:schaden_jedes_fahrzeug`, `fuhrpark:schaden_nur_eigenes_fahrzeug`, `fuhrpark:bussgeld_abzug`, `fuhrpark:fuehrerschein_tl_el` AUS | Ereignisse, Lohnabzüge, Führerscheine | FZ-06 pour bussgeld | 43 | — | P |

## B5. UNTERKUNFT
| n° | item | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| UK-01 | T03 v2 : le signalement Unterkunft du MA devient un CAS (photo facultative, « Meine Meldungen » chez le MA, « Gemeldete Probleme » au bureau, Übernehmen → in Bearbeitung…) | m1/ba-18-t03-v2-1113 @f70bdbf473 (raté au gel du 38) | non vs 39 ; oui (docs) vs prod | unterkunft/*, kvEigen.js, backup.js | backup.js | oui : 20261113432590 unterkunft_probleme_fall (numéro A.mig, non posé) | `unterkunft:meldung_status` AUS | « Gemeldete Probleme » + MA ; nav 515 à jouer | — | 40 | jeton | M |
| UK-02 | T10 : Kaution, clés, état des lieux | m1/ba-22-T10-37-1113 @6d79a7e2e7 (m1/t10-1112) | au 39 | unterkunft/kautionSchluessel.js, KautionSchluessel.jsx | non | non | `unterkunft:kaution_schluessel` AUS | Verträge | — | 39 | — | M |
| UK-03 | D25 aup-uk-01/02, dt-01 + B3 (anlegen mit Vertrag, Buchhaltung, Suche) | m3/ba06-b3-38 @59dc6c7b3d (source m1/ba-06-verwaltung @5ca5f3908c) | au 39 | unterkunft, dateien | non | non | — | Häuser, Suche | — | 39 | — | M |
| UK-04 | aup-uk-03 : le Belegungsbuch compte la part du loyer de chaque mois au prorata des jours | m1/ba-04-chantier-2-1111 @54bf442e1a | non | dokumentation/buecher/unterkunft.js | non | non | — | Dokumentation › Belegungsbuch | — | 39+ | — | P |
| UK-05 | Loyer au jour près et selon le cycle (semaine/nuit) | feat/qcm-los-a2 @ef62e49564 | oui | unterkunft/logic.js (vertragMonatsBetrag, anteiligeMonatsKosten), repository.js:1678 (soll), dokumentation/buecher/unterkunft.js | non | non | — | Zahlungen, Dokumentation | DÉCISION : date de départ (« 2026-11 » est passé) | 41 | C8 | M |
| UK-06 | Menu « Typ » retiré de la fiche maison et de la carte (ordre du propriétaire du 24.10) | d2-uk-typ @98ab136f18 | oui (1) | UnterkunftHaeuser.jsx | non | non | — | Häuser | — | 41 | C8 | P |
| UK-07 | Bouton seulement avec droit d'écriture, `schreibRechte` donné à tous les onglets (08-B7/B8) | fix/k3-waechter-server @a1bd382c70 | oui | UnterkunftBereich.jsx + Entscheidung/Haeuser/Uebersicht/Waechter, App.jsx (prop) | App.jsx | non | — | Unterkunft en lecture seule | — | 41 | C8 (+J) | P |
| UK-08 | Une seule lecture de `state:unterkunft_entscheidungen` (08-B4, revoir : clé passée en lignes) | fix/k3-waechter-server | oui | unterkunft/entscheidungRoh.js, UnterkunftBereich.jsx, UnterkunftWaechter.jsx | non | non | — | Entscheidungen | — | 41 | C8 | P |
| UK-09 | Cloches de veille liées au droit côté serveur : uk-* → schreiben.unterkunft, ks-beleg-mahnung → kraftstoff.bearbeiten (08-B2/B9/10-M5) | fix/k3-waechter-server (20261031121000 ; E7 la dit « remplacée ») | à vérifier | supabase (trigger sur notifications) | non | oui : 4332xx SEULEMENT si la garde manque | — | cloches (profil sans droit) | prouver l'absence de garde en prod | 41 | SQL | M |
| UK-10 | Doublons : même affectation/occupation/paiement pas deux fois ; fin de contrat rejouée = rien ; problème pas re-sonné, id stable, logement obligatoire ; paiement sans mois → mois d'échéance | l4c-d1 @17d296bb40, l4c-d3 @013b50b65a | oui | unterkunft/repository.js (l.294, 606, 664, 1734, 1838, 2460) | non | non | — | Belegung, Zahlungen, Problem melden | — | 41 | C8 | M |
| UK-11 | Austritt avec un lit dans un mois clos : le lit reste occupé + cloche, les autres lits se libèrent (la prod refuse tout) | l4c-d3 | oui | unterkunft/repository.js, cascade Verwaltung | non | non | — | Datencenter › retirer un MA | DÉCISION du propriétaire | 43 → 41 | C8 | M |
| UK-12 | K17 « Storniert » hors crayon, compte au verrou comme « Beendet » ; F2-3 échéance payée d'avance suit la hausse de loyer ; K14 Austritt : séjour futur retiré | coord/unterkunft-f2 @4a3414d098 (ACCEPTÉ, preuve unterkunft-f2-fiche-t23) | oui | statistik/sammler.js, unterkunft/monatsTore.js, repository.js | non | non | — | Verträge, Zahlungen | prouver K14/F2-3 contre la prod | 41 | C8 | M |
| UK-13 | Même homme deux fois les mêmes nuits = alerte nommée ; « Haus voll » ; ändern contre la photo d'ouverture (PR-dispo-c-09/10/11) | a/rev-unterkunft-1111 @3c66bbd78c | oui | unterkunft/repository.js | non | non | — | Belegung (toast warn) | — | 41 | C8 | P |
| UK-14 | s-flotte : montants Miete et état de la Kaution aux seuls profils argent | m2/s-flotte-1111 @d8c5d1274d (422000, 422200 jamais posées) ; 422100/422300/422400 posées | — | — | — | couvert par le lot J (109100) + 422400 | `geld_sicht.material` (état à relire) | — | — | 43 (abandon de 422000/422200 : couvert) | — | P |
| UK-15 | t9-unterkunft-el-prime (EL-Marke, prime) | t9-unterkunft-el-prime (24.10) | oui | elPrime.js, elMarke.js présents en prod | — | — | — | — | — | DÉJÀ (à prouver) | — | — |

## B6. VERWALTUNG, STAMMDATEN, SCHULUNG
| n° | item | sources | conflit avec la prod | fichiers (zone) | jeton ? | migration ? | interrupteur | écran à fabriquer / contrôler (CSS) | dépend de | TRAIN | couloir | taille |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| VW-01 | AV-02, AD-2, AD-3 (décision du propriétaire 11.11) + AV-01, 03–07, 09–12, 14, 15, 17, AD-5 (Bestandsschutz, report échu, verrou de déchéance, Schulung et board en mois clos, PSA sans stock fantôme…) | m3/av02-38-1113 @3238ef5132 (source m2/zero-verwaltung-av-1111 @85772f5042) | au 39 | verwaltung/*, bestaetigung/boardMonatZu.js | non | non | `verwaltung:av02_bestandsschutz_erneuerung`, `verwaltung:av12_board_monat_zu`, `verwaltung:av17_schulung_monat_zu` AUS | Verwaltung, board | — | 39 | — | M |
| VW-02 | fix-verw-2 reste : nom médical masqué pas réécrit (AV-08) ; bouton « × » des Stammdaten = porte de la cascade, fermé au TL (AV-16) ; pièce retirée garde motif et auteur (AV-19) ; 2e livraison PSA signalée, pas de 2e kosten_positionen (AV-20) ; Pflicht « geprüft » sonne EL + Lohn (AV-22) ; J-7 en « hoch » (AV-23) | m3/fix-verw-2-reste-39-1113 @f2213a7a23 (source m2/fix-verw-2-1111 @bfbfabd15b) ; RETIRER le banc AD-4 (prorata refusé) | oui vs 39 (verwaltung/repository.js) | verwaltung/ablaufPrioritaet.js, freigabeMelden.js, medizinOriginal.js, medizinSicht.js, VerwaltungBereich.jsx, repository.js | non | non | — | Dokumente & Befähigungen, PSA, corbeille | VW-01 | 41 | C9 | M |
| VW-03 | AV-18 : le journal de la Verwaltung et le domaine stammdaten — deux versions opposées (fix-verw-2 : ne lit pas `mitarbeiter_entfernt` ; u-app3-d : montre stammdaten) | m2/fix-verw-2-1111, a/u-app3-d-1111 @204b040fc4 | oui | verwaltung, verlauf | non | non | — | Verlauf Verwaltung | arbitrage technique (garder stammdaten, sans mitarbeiter_entfernt) | 41 | C9 | P |
| VW-04 | qcm-pa1 : phrase « qui voit le contact d'urgence » alignée sur le serveur (3 endroits) ; export Excel sans contact d'urgence sans droit ; documents médicaux : examinateur et note masqués sans droit santé ; examens « psychologique » et « médecin ferroviaire » décochés (rattrapage v4 → v5 + Verlauf) | feat/qcm-pa1 @9642d99804 | oui (3) | verwaltung/notfallkontakt.js, medizinSicht.js, pflichtNachzug.js, repository.js ; lib/excel.js ; App.jsx ; ma-profil/ProfilMaquette.jsx | App.jsx | non (données dokumentTypen) | — | Profil, Stammdaten › Excel, Dokumenttypen | VW-02 (medizinSicht.js commun) | 41 | C9 (+J) | M |
| VW-05 | Verwaltung : clef d'envoi des documents déterministe ; Urlaubskonto rejoué pas deux fois (urlaubOpId, sur la DIFFÉRENCE de prod) ; retrait d'un MA écrit au journal des cascades | l4c-d3 @013b50b65a | oui | verwaltung/logic.js, repository.js, VerwaltungBereich.jsx ; lib/kaskade-journal.js (lecture) | non | non | — | Dokumente, Urlaub, Datencenter | — | 41 | C9 | M |
| VW-06 | Schulung : l'avertissement « avis non envoyé » vient APRÈS le succès ; date obligatoire dès qu'un champ autre que « payé » change | sim5/provenance-1a1 @867da9a4e6 | oui (1) | verwaltung/RueckwegKnopf.jsx (contrat « chaîne ou rien »), VerwaltungBereich.jsx:1721 (garder schulungKonfliktMelden), logic.js (schulungFehler) | non | non | — | Schulungen, corbeille | — | 41 | C9 | P |
| VW-07 | « Dokument anfordern: <type> » sur chaque bouton du radar « Wer ist nicht planbar » (K09.13) | fix/cockpit-k09-anfordern-name @7564d176b3 | non | VerwaltungBereich.jsx (3 l.) | non | non | — | radar | — | 39+ | — | P |
| VW-08 | Stammdaten 390 px : FUNKTIONEN, DOPPELFUNKTIONEN, KOMBINATIONEN en cartes | m2/a2-stamm-39-1114 @a485d738d5 | non vs 39 | stammdaten/StammdatenSchirm.jsx | non | non | — | Stammdaten 390 | — | 39+ | — | P |
| VW-09 | design-stamm-5 : 2 tailles au jeton de taille ; 3 champs Kraftstoff en lecture avec la virgule allemande (ZahlFeld) | m3/design-stamm5-39-1113 @568eb9e620 (= m2/design-stamm5-1112, -refus) | non vs 39 | StammdatenSchirm.jsx | non | non | — | Stammdaten | VW-12 | 39+ | — | P |
| VW-10 | Stammdaten A1 : lecture des comptes ratée → pas de toast par-dessus l'écran, l'échec se lit à sa place | m2/a2-durch-a1-1114 @bf1a0b78dc | non vs 39 | StammdatenSchirm.jsx | non | non | — | Stammdaten 390 (« Baustelle → Büro umstellen » visible) | — | 39+ | — | P |
| VW-11 | — fusionné dans KS-09 (ZertPflege) — | | | | | | | | | | | |
| VW-12 | ZahlFeld partagé (Kraftstoff-Einstellungen, WegToleranz, AZK, Büro, Nachweis, ZuschlagSätze, TankBlattBeleg) | m1/ba-10-transversal-1111 @fbf5a8f5f9 | non | src/components/ZahlFeld.jsx | non | non | — | champs nombre | — | 39+ | — | P |
| VW-13 | Stammdaten : 6 550 nœuds de matrices de droits rendus d'office (855 ms) | m2/p-gf-l-1112 (banc .rouge gf-l-04) ; jamais corrigé | — | App.jsx:19257-19279 (RechteMatrix, ModuleJeProfil) | App.jsx | non | — | Stammdaten (temps d'ouverture) | — | 42 | jeton | M |
| VW-14 | Baustellen-Adressen : clic+sortie sans frappe réécrit la ligne périmée (PR-gf-c-01) ; « 🌍 prüfen » repose l'adresse d'avant (02) ; droit retiré en cours de session, l'écran écrit encore (12) | m2/p-gf-c-1112 (bancs .rouge) ; jamais corrigé | — | stammdaten/BaustellenAdressenPanel.jsx, baustellenAdressen.js | non | non | — | Baustellen-Adressen | PN-15 | 42 | C9 | M |
| VW-15 | Taux « Std. » effacés après une modification des fiches par la Verwaltung | jamais écrit (ORDRES-LOT-19, simulation KW46) | — | à localiser (verwaltung / stammdaten) | non | non | — | fiche MA | — | 42 | C9 | P |
| VW-16 | `verwaltung:kosten_archiviert` : fiche en prod, code introuvable | AUDIT F | — | verwaltung (Kosten) | non | non | `verwaltung:kosten_archiviert` AUS | Kosten | prouver | 42 | C9 | P |
| VW-17 | État « Prüfung nicht möglich » quand la lecture de `state:verwaltung` tombe | jamais écrit (preuves-mae-t4 ; verwaltung/hooks.js sans état fehler) | — | verwaltung/hooks.js | non | non | — | MA Prüfung | — | 42 | C9 | P |
| VW-18 | Urlaub au changement d'année : report = reste au 31.12, compte sans poche bascule (18-H1/H4) ; bandeau « Jahreswechsel für alle buchen » ; report déchu seulement après avertissement (QCM U1/U2) ; « Kontojahr » (18-K1) ; « Genommen laut Register » (18-M5) ; veilleur de déchéance (18-K4) | fix/k1-urlaub-jahreswechsel, fix/k3-abwesenheit-rest | oui | verwaltung/jahreswechsel.js, UrlaubJahreswechselKnopf.jsx, UebertragVerfallWaechter.jsx, logic.js, repository.js, App.jsx | App.jsx | non | — | Verwaltung › Urlaub, MA › Meine Stunden | frontière plan paie/Urlaub (à dédoublonner) ; ÉCHÉANCE 01.01.2027 ; QCM U1–U3 | 41 | C9 (+J) | G |
| VW-19 | 7 fiches stammdaten divergentes entre le blob et la table (C3/A4) | outil scripts/reparatur/r2-stammdaten.mjs présent, verrouillé | — | geste de données | non | non | — | — | feu vert du coordinateur | 43 | — | P |

---

# C. SYNTHÈSE

## 1. Couloirs (train 41 ; un couloir = une zone de fichiers à lui seul)
| couloir | zone de fichiers | items | fenêtres |
|---|---|---|---|
| C1 GF-Cockpit & Koordination | src/modules/koordination/**, src/modules/todo/** — **seul porteur de GfCockpit.jsx** (les lignes GfCockpit de GF-10 et ST-07 lui sont remises) | GF-06 (part GfCockpit), GF-07, GF-08, GF-12, GF-19, GF-20, GF-21, GF-22 ; puis 42 : GF-23, GF-24, GF-25, GF-26 | 2 (a : K23 tuiles + période ; b : qcm-g1 + G27 + ba-07) |
| C2 Statistik | src/modules/statistik/** (+ abschluss pour ST-03/ST-04, à faire avec le plan paie) | GF-06 (part statistik), GF-10, GF-14, ST-02…ST-08, ST-10, ST-11, ST-12 (client), ST-24 ; puis 42 : PN-18, ST-15…ST-20, ST-23 | 2 |
| C3 Projekte | src/modules/projekte/**, src/modules/bautagebuch/** | PN-01…PN-05, PN-07…PN-11 ; puis 42 : PN-19, PN-20 | 2 (a : ba-04 ; b : qcm-g1 K21 + los-a1/a2 + o5) |
| C4 Smart / Josan | src/modules/smart/**, src/modules/assistent/**, src/lib/assistent/**, src/lib/audit/kennzahlen.js | GF-13, SM-04, SM-11, SM-12 (part assistent) ; puis 42 : SM-09, SM-14 | 1 |
| C5 Kraftstoff | src/modules/kraftstoff/** | KS-04 (part module), KS-08, KS-10, KS-11, KS-12 ; puis 42 : KS-02, KS-03, KS-06, KS-16 | 2 |
| C6 Fuhrpark & Fahrgemeinschaft | src/modules/fuhrpark/**, src/modules/fahrgemeinschaft/** | GF-11 (part module), FZ-01, FZ-02, FZ-04, FZ-07…FZ-12 ; puis 42 : FZ-05, FZ-13, FZ-14 | 2 (a : fuhrpark ; b : FG) |
| C7 Material | src/modules/material/** | MT-01…MT-06, MT-08 | 2 (a : ba-05-material ; b : ba-05-suite + Miete + catalogue) |
| C8 Unterkunft | src/modules/unterkunft/**, dokumentation/buecher/unterkunft.js | UK-05…UK-08, UK-10, UK-12, UK-13 (UK-11 après décision) | 1 |
| C9 Verwaltung & Stammdaten | src/modules/verwaltung/**, src/modules/stammdaten/** | VW-02…VW-06, VW-18 ; puis 42 : VW-14…VW-17 | 2 |
| SQL du domaine | supabase/migrations + src/lib/rechteKatalog.js + scripts/w4/rechte-saat.mjs (un seul porteur) | GF-05, GF-11 (droit), FZ-03, ST-12 (fonction), UK-09, KS-02/KS-04 si besoin | 1 |
Fichiers partagés NON jeton mais touchés par plusieurs couloirs (une ligne à la fois, en fin de couloir, par le porteur SQL) : src/modules/verlauf/aktionen.js (PN-07, PN-08, GF-21, KS-09, MT-06), src/lib/befehle.metier.js (PN-07), src/i18n*.js (KS-04, MT-06), src/lib/dates.js (GF-06), src/lib/smart/bilanzWoche.js (GF-06). echtzeitKarte.js : jamais dans un lot, régénéré par son générateur au train (MT-04, FZ-07, KS-12, GF-04).
Total conseillé : 17 fenêtres.

## 2. File des jetons (ordre de passage)
**src/legacy/App.jsx**
1. GF-04 gf38 L6 menu GF (8 lignes) — priorité propriétaire, ouvre `gf:profil_v2`
2. PN-14 T51 W1 (6 lignes, après preuve) — train 40
3. FZ-06 T07 Bußgeld (1 ligne) — train 40
4. KS-09 u-app3-e (16 lignes) — train 40
5. GF-20 K23.13b (1 ligne)
6. GF-06 période du GF-Cockpit
7. SM-12 kontoId / PlanEdit reçoit account
8. KS-07 MaGrosseWarnung « Beleg jetzt hochladen »
9. UK-07 prop schreibRechte
10. FZ-08 Meine Meldungen (MEIN FAHRZEUG / MEINE FG)
11. FZ-09 MaFahrgemeinschaftPanel
12. MT-04 une source pour verbrauch30 (l.15776)
13. MT-06 catalogue Material semé au démarrage
14. VW-04 contact d'urgence (texte + export Excel)
15. VW-18 MaStunden « Urlaubsanspruch <année> » + veilleur de déchéance
16. ST-24 / MT-09 ancres de banc
17. VW-13 Stammdaten RechteMatrix (rendu à la demande)

**src/lib/roles.js**
1. GF-04 gf38 L6 (allow chefin +3, atterrissage)
2. KS-04 domaine `kraftstoff_rueckzahlung_ausnahme` + Einsatzleiter « fuel » en lecture
3. MT-07 Material du Teamleiter en lecture (si la preuve montre le manque)
4. GF-25 D6 Teamleiter (si l'ordre du 24.10 touche les vues)

**src/lib/backup.js**
1. UK-01 T03 v2 (`state:unterkunft_probleme`) — train 40

**src/styles.js**
1. GF-27 champs 16 px au téléphone (le plus large)
2. GF-28 lignes 3337 / 2888 / 5060
3. GF-15 bouton flottant Josan
4. ST-22 boutons Statistik 35 px au bureau
5. ST-21 `.wis-kopf` collant
6. SM-15 bande Josan dans le bloc consolidé

Autre jeton cité par une branche : `vertrag.js` (src/lib) pour finir KS-05.

## 3. Migrations (ordre)
| ordre | migration | item | dépend de | train |
|---|---|---|---|---|
| 1 | 432570, 432620 gf38 Leitlinien | GF-02 | — | 39 |
| 2 | 432730, 432740 fzteam | FZ-15 | — | 39 |
| 3 | 432760 T48 Bautagebuch | PN-12 | — | 39 |
| 4 | 432930 Rückzahlung nur genehmigt | KS-01 | — | 39 |
| 5 | 432960 smart-ki Schalter | SM-01 | — | 39 |
| 6 | 432920 D3 garde des Aufgaben (v2, inclut 135300 + 135400) | GF-16 | — | 39+ (sinon 40) |
| 7 | 432590 T03 v2 unterkunft_probleme_fall | UK-01 | 39 posé | 40 |
| 8 | 4332xx (A.mig) F94 : chefin au standard de `sonder.fuehrerschein_pflegen` (ajout seul) | FZ-03 | 20261111308000 (posée) | 41 |
| 9 | 4332xx Reparatur-Freigabe : droit `sonder.reparatur_freigeben` (catalogue puis role_permissions) | GF-11 | — | 41 |
| 10 | 4332xx garde des cloches de veille (seulement si absente en prod) | UK-09 | preuve | 41 |
| 11 | 4332xx `lohnkosten_je_baustelle` (droit personalkosten.select) | ST-12 | — | 41 |
| 12 | 4332xx domaine serveur de l'exception Tankmanager (si nécessaire) | KS-04 | KS-01 | 41 |
| 13 | 4332xx B5 étape 2 : geschaeftsfuehrung sur `lohn.urlaubkuerzung_entscheiden` | GF-05 | 433060 (B5 v2, plan paie) | 42 |
| 14 | 4332xx Rückzahlung S6 (si la règle doit aussi tenir au serveur) | KS-02 | 432930 | 42 |
Rappels : 432570…432960 et 432590/432920 sont des numéros A.mig plus petits que 433070/433080 déjà posés : pose hors ordre, comme le 39. Ne jamais reposer : 20261031120100, 121000, 110200, 141700, 404700, 422000, 422200, 431500, 418400/410/420 (déjà posées sous 429420/432230/429310), 421910–421960.

## 4. Allumages (train 43 ; condition commune : code en prod + contrôle visuel CSS nav fait)
| ordre | interrupteur | avant d'allumer |
|---|---|---|
| 1 | `chantier:spiegel_lesen_wie_kv` | rien (prêt depuis le 13.11) ; contrôle des écrans Baustelle |
| 2 | `smart.band_sieben`, `smart.verbunden_alle`, `smart.erfahrung_verbunden` | contrôle bande Josan 375/1280 clair/sombre (et SM-15 si posé) |
| 3 | `projekt.tracker.alarm` | contrôle Tracker (Kurve, Los, Vergleich) |
| 4 | `josan.gedaechtnis` puis `smart.auftragsbuch_server` | staging d'abord ; le livre des ordres se lit dans la Lage |
| 5 | `kraftstoff:wochen_archiv`, `kraftstoff:ma_nachtraeglich` | migrations posées ; contrôle MA Tank |
| 6 | `fuhrpark:fuehrerschein_tl_el`, `fuhrpark:schaden_jedes_fahrzeug`, `fuhrpark:schaden_nur_eigenes_fahrzeug`, `fuhrpark:bussgeld_abzug` | FZ-06 posé (train 40) pour bussgeld ; contrôle Ereignisse, Lohnabzüge |
| 7 | `doku:bautagebuch`, `unterkunft:kaution_schluessel`, `fuhrpark:team_sicht`, `verwaltung:av02_…`, `verwaltung:av12_…`, `verwaltung:av17_…` | 39 posé ; contrôle de chaque écran |
| 8 | `kraftstoff:rueckzahlung_nur_genehmigt` | 39 posé ; KS-04 peut suivre plus tard |
| 9 | `smart.ki_knopf`, puis la GF choisit `smart.kein_modell` | 39 posé ; décision n°5 |
| 10 | `koordination:loeschen_nur_poseur`, `ui:fehlerzustand` | 39+ posé ; contrôle Teamleiter et états vides |
| 11 | `gf:profil_v2` + droit `schreiben.leitlinien` | GF-04 (L6) posé au jeton ; grille GF-29 rejouée ; GF-27 au moins sur les écrans GF |
| 12 | `unterkunft:meldung_status` | UK-01 (train 40) ; nav 515 |
| 13 | `kraftstoff:alarm_server` | KS-05 posé + `vertrag.js` au jeton |
| 14 | `josan.vorwarnen` | SM-03 et SM-04 posés ; vérifier que rien d'ArbZG ne s'allume (`josan.arbzg_tor` reste AUS) |
| 15 | `material_inventarfeld_recht`, interrupteur Teilannahme, `flotte:fuelwk_treffpunkt` | MT-04 et KS-12 posés (train 41) |
| 16 | `material:stueck_familien`, `verwaltung:kosten_archiviert` | MT-10 prouvé ; VW-16 écrit |
| 17 | relevé d'état : smart.* de SM-08, `geld_sicht.material` | SELECT read_from, puis allumer ce qui est encore AUS avec son contrôle |

## 5. Abandonnés de ce domaine — proposition
| item | proposition | raison |
|---|---|---|
| smart-ki-36 (revert du 36) et kein_modell | reprendre (fait au 39 + allumage) | le 39 porte 432960 et la fiche kein_modell |
| k3_reparatur_freigabe_recht (120100, « droit sans lecteur ») | reprendre (GF-11) | on pose le droit AVEC son écran, il a donc un lecteur |
| 9 branches smart-* d'octobre | ne pas reprendre la branche | chaque fonction est en prod, en version plus récente |
| josan-band-chic (« référence ») | reprendre (SM-15) | petit, dans le bloc consolidé, derrière contrôle visuel |
| s-flotte 422000 / 422200 | ne pas reprendre | le lot J + 422400 font la même chose, plus large |
| G24 enum `storniert` (110200) | ne pas reprendre, sauf si la table `nachtraege` reçoit encore des lignes | elle sert d'import unique ; à prouver par un SELECT |
| qcm_a5 nachtraege_wache (141700) | ne pas reprendre | la prod a choisi l'archivage (G25) |
| s-chantier 421910–421960 | ne pas reprendre | elles rouvraient une faille de lecture |
| l3-statistiker : seuil MIN_KOEPFE | ne pas reprendre | contredit la décision C7 ; la fonction serveur, elle, est reprise (ST-12) |
| fuehrerschein-maske (431500) | ne pas reprendre | remplacée par le permis v4 (432600, posé) |
| a/u-app3-fzteam, a/chef-uniques-fzteam35 | ne pas reprendre | fzteam2 est au 39 |
| coord/koord-garde-t1, t1b, r3, gf-projekte-t25b | ne pas reprendre | repris dans 432920 (GF-16) |
| coord/rueckzahlung-garde, coord/stat-mineurs | ne pas reprendre | au 39 (432930, D9) ; seul S6 reste (KS-02) |
| t11-tank-rueckzahlung, m1/ba-05-a7w03r01 (doublon), a/u-app3-c (doublon) | ne pas reprendre | une seule source par fonction (t10, ba-05-material, ba-05-suite) |
| m1/ba-20-t48-v2, m1/ba-15-t48-*, m2/verw-c-konflikt | ne pas reprendre | T48 et verw-c sont au 39 |
| coord/h3-fahrgemeinschaft, coord/h3-verwaltung | ne pas reprendre | H3 t6 bis est en prod |
| a/chef-uniques-smart-1112 | ne pas reprendre | smart-ch4 et josan-ja8 sont en prod |
| T40 voie B étapes 3-4 (revert déclaré dans verw-c) | reprendre après preuve (KS-06) | « même abandonné doit revenir » ; d'abord voir ce qui manque |
| Leerstand g4a (Q1) | décision du propriétaire | la règle « état gardé » s'oppose au Wortlaut 45 |
| AD-4 prorata, T45, ArbZG | ne rien planifier | refus / ordre du propriétaire (banc AD-4 à retirer de VW-02) |

## 6. Décisions du propriétaire vraiment nécessaires
1. **Leerstand** (ST-14) : une maison sans occupant passe-t-elle en Leerstand 100 % (sort de la rentabilité des chantiers) ?
2. **Austritt et mois clos** (UK-11) : le lit reste occupé avec une cloche, ou on refuse tout le retrait comme aujourd'hui ?
3. **Loyer au jour** (UK-05) : à partir de quel mois (le « 2026-11 » prévu est passé) ?
4. **Statistiques D1, D3–D6** (ST-25) : à trancher (liste dans PASSATION-COORDINATEUR-1111.md:71).
5. **IA du Josan-Assistent** (SM-01/SM-10) : une fois le bouton allumé, l'IA reste-t-elle allumée (`smart.kein_modell` absent) ?

## 7. Risques
1. GfCockpit.jsx, koordination/logic.js et statistik/logic.js portent plus de 10 items : un seul porteur par fichier, sinon les couloirs C1/C2 se marchent dessus.
2. ba-05 existe en 3 copies (ba-05-material, ba-05-suite, u-app3-c) et une partie est déjà au 39 (ba05-w2) : risque de double application ; prouver chaque fonction contre la tête du 39 avant de réécrire.
3. echtzeitKarte.js est en conflit dans 4 branches : ne jamais le résoudre à la main, le régénérer au train.
4. Migrations hors ordre (432590, 432920 < 433080 posée) et 433070/433080 absentes du git de la prod : A.mig doit confirmer la pose et le git doit être réaligné d'abord.
5. Plus de 30 interrupteurs AUS dans ce domaine : allumer sans contrôle CSS rendrait des défauts visibles ; `gf:profil_v2` dépend de L6, encore WIP.

## Comptes par train (lignes du tableau, hors lignes « fusionné »)
| train | nombre | items |
|---|---|---|
| 39 (déjà dedans) | 13 | GF-01, GF-02, GF-03, SM-01, SM-02, PN-12, ST-01, MT-11, KS-01, FZ-15, UK-02, UK-03, VW-01 (+ verw-c et ba05-terrain, voir 0.) |
| 39+ (à ajouter, sinon 40) | 14 | GF-09, GF-16, GF-18, SM-03, SM-13, PN-15, ST-09, UK-04, VW-07, VW-08, VW-09, VW-10, VW-12, KS-05 |
| 40 | 4 | PN-14, KS-09, FZ-06, UK-01 (tous passent par un jeton) |
| 41 | 79 | GF-04, GF-06, GF-07, GF-08, GF-10…GF-14, GF-19…GF-22 ; SM-04, SM-11, SM-12, SM-15 ; PN-01…PN-11 ; ST-02…ST-08, ST-10, ST-11, ST-12, ST-24 ; MT-01…MT-09 ; KS-04, KS-07, KS-08, KS-10, KS-11, KS-12, KS-15 ; FZ-01…FZ-04, FZ-07…FZ-12 ; UK-05…UK-10, UK-12, UK-13 ; VW-02…VW-06, VW-18 |
| 42 | 34 | GF-05, GF-15, GF-23…GF-28 ; SM-09, SM-14 ; PN-18, PN-19, PN-20 ; ST-15…ST-23 ; KS-02, KS-03, KS-06, KS-16 ; FZ-05, FZ-13, FZ-14 ; VW-13…VW-17 |
| 43 | 23 | allumages : GF-29, SM-05…SM-08, SM-10, PN-13, PN-17, MT-10, KS-13, KS-14, FZ-16 ; décisions : ST-14, ST-25, UK-11 (puis 41) ; geste : VW-19 ; abandons tranchés : SM-16, SM-18, PN-21, PN-22, PN-23, ST-13, UK-14 |
| déjà / hors plan | 4 | SM-17, UK-15 (déjà), SM-19 (ArbZG), GF-30 (autres plans) |
| **total** | **171** | |
