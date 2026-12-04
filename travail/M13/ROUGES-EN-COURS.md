# M13 — ROUGES EN COURS (tenu à jour par M13)

Partage du 04.12 (M3) : **M13** = rouges HORS zone protégée ; **M9** = zone protégée (src/legacy/App.jsx, src/modules/ln, Netz*, tagesbericht/components, lohn/paie) + wortlaut-459 + boutons S38.
Branche : `m13/rouges-1203` (pas de PR, pas de force-push). Chaque rouge est rejoué SEUL sur la tête, en UTC ET en Europe/Berlin, avant d'être compté.

## ⏸ EN PAUSE (04.12 11:13Z, ordre M3 : mission format LN)
- Tranches Europe/Berlin : 1–8 faites, 9 ARRÊTÉE en cours (sur 74dc210bcb), 10–12 non lancées. Base m13/rouges-1204b @74dc210bcb.
- Berlin 8 : ketten-einmal-vorher-pglite ③ (199,7 > 180,1) et rls-app-state-pglite (0,602 > 0,567) rouges en tranche ; leur rejeu seul a été ARRÊTÉ avant résultat — à rejouer seuls à la reprise (borne non touchée). verw-c-sondes : garde dist.
- Reprise : rejouer ces deux bancs seuls, puis Berlin 9–12 sur la base posée du moment.

## TENUS PAR M13 (en cours)
- Base : m13/rouges-1203 = train6 m3/train6-1204 @701a6532d5 (fusion rapide, 04.12).
- Suite par tranches : UTC 11/12 en cours ; puis UTC 12, puis les 12 tranches Europe/Berlin.
- Tranche UTC 10 corrigée : ln-drehen-buehne (_buehne repli 0099b4fde5, retiré après train6 : 1e33487e2c), p077-1 (1c3bac1f4c), r25-dichtigkeit (892bcd3609), entete-modell-1123 (3046f2abcc), pastille-cliquable (_chromium ?url, f48b803ef2).

## À M9 (zone protégée) — relevés par M13, NON touchés
Rejoués seuls sur m13/rouges-1203 @ f4faaf20f7 (contient la base prod 3ae450df14), UTC ET Europe/Berlin, 04.12 :

| banc | état | fichier(s) / correctif |
|---|---|---|
| ~~agenten-datumfeld ③~~ | **VERT 12/12** (M9 3985bc5823, train2) | ~~LnDossier.jsx:520, ZahlungseingangFeld.jsx:31~~ |
| ~~hf-ios/garde-statique ①~~ | **VERT 3/3** (hotfix iOS 952ebb36ae) | ~~NetzSchutzListe.jsx:18 lookbehind~~ |
| ~~styles/refonte/hint-fehler-paie-chromium~~ | **VERT 116/116** (M9 3985bc5823, train2) | ~~App.jsx lignes citées~~ |
| ~~v10.ein-wort-bricht-nicht-in-der-mitte~~ | **VERT 5/5** (break-word + min-width:0, train OF-1) | ~~src/styles/lnModul.js~~ |
| ~~tagesbericht/vertretung-pglite~~ | **VERT 24/24** (liste des migrations, M3, OF-1 et 2) | — |
| ~~v10.ladewache-echter-geste ⑦~~ | **VERT 21/21** (M9 6b5853cf92, train2) | ~~Hinweis.jsx, HinweisTippHost.jsx~~ |
| ~~audit-knopf-ohne-grund (S38)~~ | **FERMÉ** : M9 m9/audit-knopf-s38-1204 @eb6738c0b0 (14 + les 5 de M13) + M12 @0794501959 (7 LnVersandSchirm), train6 | ln/ZahlungseingangFeld:32 ; tagesbericht/AnhaengeBlock:108, NetzCockpit:231/294/296/482, NetzRegelTest:249/274, NetzSchutzEinstufung:141, NetzVorschlaege:121/124, QeAnlegen:42 (M13 a fait les 5 hors zone : f1d41073c9) |
| ~~t40/t40-regel-graph-rein~~ | **FERMÉ** : M9 m9/urlaub-injektion-1204 @fcdd720a77 (injection), train6 — les 9 contournements IIFE de M13 y sont RETIRÉS (cycle disparu), ne pas réappliquer | 1e415d5a45 : src/modules/verwaltung/urlaubMonatZu.js → import() abschluss/repository, sperrLesung, queryClient |
| ~~wortlaut-459 (part M9)~~ | **FERMÉ** : M9 m9/rouges-base-1204 @d870ec83ea, train7 ; restent 9 selects de LnVersandSchirm chez M12 | — |
| audit-1111/lot2-09-lohn-ohne-bank (« le changement d'heure : 540 (octobre), 420 (mars) ») | **ROUGE en UTC seul** (480 reçu, 540 attendu), vert 16/16 à Berlin ; paie (n°6) : M13 n'a rien lu ni touché | src/lib/__tests__/audit-1111/lot2-09-lohn-ohne-bank.test.js — probablement épinglage du fuseau, à décider par M9 |
| ~~tagesbericht/zwilling-lernen-1203-aus~~ | **VERT 9/9** UTC et Berlin (M9 ba0fccd098, train11) | ~~70da93a8d6 NetzCockpit titles~~ |
| ~~design.schrift-einheitlich~~ | **VERT 9/9** UTC et Berlin (354690de8c, train12) | ~~LnVersandBadge.jsx:13 fontSize 12~~ |
| ~~c15-38-10 ④ + anon-public-42501 ②~~ | **VERTS 6/6 et 6/6** UTC et Berlin (M12 5a569445de, train14, posé) | ~~ln_mail_adressen_ok anon~~ |

## Gardes d'environnement (pas des défauts)
parcours-015 tl-abwesenheiten / tl-antraege / garde-p015 (lanceur-sur.sh) · profils verw-c-sondes (dist avant vitest) · lauf4/banc-spielen (TZ=Berlin exigé, 165/165 à Berlin) · lauf4/banc-doublon (charge).

## CORRIGÉS PAR M13 (banc ← commit, du plus récent au plus ancien)
| SHA | commit |
|---|---|
| 74dc210bcb | lauf4 liens ⑦ : registre et plan régénérés sur train14 (m13/rouges-1204b) |
| ~~71c9edb1c4~~ | leser-anker-poser ⑬ : régénéré sur train13 AVEC G1 — non retenu par M3, à refaire sur train13b quand M3 le dira |
| 18ca429998 | eventlog-direkt-garde : commentaire g6 de db-manifest reformulé (le nom du cron se lisait « eventlog ») |
| 27407b2a4b | mod1111-2-ist-am-gelebten-tag : fuseau de Berlin épinglé au chargement |
| b5c9cfce53 | rev-smart-1111/p071-lage-heute-nachtschicht : fuseau de Berlin épinglé |
| a55a18f8e5 | preuves-1111/p071-lage-heute-nachtschicht : fuseau de Berlin épinglé |
| afd2956cc4 | mx-nums-1280-375 : horloge du navigateur fixée au 20.11.2026 (monde palette) |
| 210f5fd8a2 | lauf4 liens ⑦⑧ : registre et plan régénérés après train7 |
| 218294f170 | v10.loi ③c : WORTLAUT-ABDECKUNG.md recalculé après train7 |
| cd16ac9ce6 | fusion de train7 (8c3f05175b) |
| f5e60b1cfa | schicht-kacheln-390 : horloge du navigateur fixée au 20.11.2026 (monde palette) |
| baeb02ef06 | lauf4 kontrollen ① : fichiers de jour régénérés par node scripts/v10/lauf4/kontrollen.mjs |
| 1e33487e2c | _buehne.js : repli treeshake:false retiré après train6 |
| f4faaf20f7 | rollen-inventar : les 5 places de la base prod entrent au Bestand (2e décision M3 du 04.12, aucun droit changé) |
| 1379d22798 | mod1111-1-abrechnung-am-tag-der-zeitumstellung : fuseau de Berlin épinglé au chargement |
| 2e0f166e84 | rev-lib-teil-c : fuseau de Berlin épinglé au chargement |
| 8979df7ae4 | wortlaut-541-k14-die-latenten-paare-zaehlen-berliner-tage : fuseau de Berlin épinglé au chargement |
| 75f0837a3d | agenten-zeit-anzeige-der-zeit : fuseau de Berlin épinglé au chargement |
| 8cedfac2ff | sim5-x18-die-schicht-kennt-ihren-tag-im-wochenplan : fuseau de Berlin épinglé au chargement |
| 6562d88365 | v10.loi ③c : WORTLAUT-ABDECKUNG.md recalculé par node scripts/v10/loi/wortlaut-abdeckung.mjs |
| 4d233aaf1d | p90-m-ws-gesendet-frisch ④ : la voie AUS épinglée dans sa forme de M9 B6bis-2 (30.11) |
| 442b3fe4ba | sim5-verlauf-spanne-appelants ③ : la garde du double clic est à la ligne 214 (4dc514575c) |
| a16d313fcd | rollen-inventar : les 8 places du 30.11 au 03.12 entrent au Bestand (décision M3 du 04.12, aucun droit changé) |
| 43eee27839 | echtzeitKarte.js régénérée après la fusion de la base prod 3ae450df14 |
| f1d41073c9 | audit-knopf-ohne-grund (S38) : cinq boutons refusés disent pourquoi (Verbandbuch, BelegStellvertretend, ErsatzAbgelehnt) |
| 6c459a2e9e | mod-todo-1111 : fuseau de Berlin épinglé au chargement |
| 43fa48fe3c | sim5-x18-die-woche-der-zeitumstellung-nennt-ihre-regel : fuseau de Berlin épinglé au chargement |
| a966160ff6 | p041-v4-tag-ist-der-schichttag : fuseau de Berlin épinglé au chargement |
| 0811a6d8d7 | zf01-ist-tagversatz-raender : fuseau de Berlin épinglé au chargement |
| 3b4c13fa10 | agenten-zeit-monatsgrenze-und-mitternacht : fuseau de Berlin épinglé au chargement |
| 467b53c3b3 | agenten-zeit-datumsautoritaet : fuseau de Berlin épinglé au chargement |
| cfd95da02b | agenten-11-09-side-nav-fixe : la règle .shell admet le repli 100dvh de f0c191eabd (MOBIL-A) |
| f3577e857d | heute-neu-in-team-karte : fuseau de Berlin épinglé au chargement |
| 9d01098621 | sim5-x18-zuschlag-gelebte-minuten : fuseau de Berlin épinglé au chargement |
| b22fdfe40d | sim5-x18-zeitumstellung-verstrichene-stunden : fuseau de Berlin épinglé au chargement |
| 6b1bcc2309 | g2-arbzg-mesure-et-juge : fuseau de Berlin épinglé au chargement |
| 4ec0aca675 | s3-plan-saetze-tag-von-hier : fuseau de Berlin épinglé au chargement |
| 61df5eaf67 | l16-17-ist-zeit-frappe : l'ancre admet la garde « geprüft » de 1925774811 (M3, 30.11) |
| db7343e72b | d7-schreib-zeile : la porte C09 (zeitMeldungFolgeTor.js) entre dans l'inventaire D7_SCHREIBSTELLEN |
| 440143ac96 | nummer-title-1280-375-nr206 : l'horloge du navigateur est fixée dans la semaine du banc (palette du 09.11) |
| 1e40a17e5c | lauf4 : LIENS-LAUF-4.json puis LIENS-PLAN.json régénérés (banc liens ⑦) |
| 60d6126e80 | mod-gemeinsam _chromium.buendeln : repli sans tree-shaking quand rolldown refuse l'IIFE (hf-kontingent hf2b, schirm-schalter-recht) |
| 124b157fdf | tag-mit-personen-sichtbar : fuseau de Berlin épinglé au chargement |
| d4415bfcf7 | r29a-p041-v5-kanal-manuell-tausch : fuseau de Berlin épinglé au chargement |
| 474a509f89 | wortlaut-541-k12-der-nackte-tag-liest-sich-in-berlin : fuseau de Berlin épinglé au chargement |
| 48a033f3cc | sim5-opt-01-das-journal-liest-nur-die-gezeigte-spanne : fuseau de Berlin épinglé au chargement |
| de43f58bb0 | p077-1-wa-gesendet-nur-mit-recht.rouge : l'extrait gesendet() reçoit waMaIdEinzeln (M9 B6bis-2, 30.11) |
| 7191ce6664 | praefixliste : les deux clés NETZ de cet appareil entrent dans ERLAUBTE_PREFIXE |
| a4cf3bbfe3 | mod-1111-ratio-datum-ruecknahme : fuseau de Berlin épinglé au chargement |
| a6beeb8c3c | pr-dispo-c-14 : l'extrait gesendet() reçoit waMaIdEinzeln (M9 B6bis-2, 30.11) |
| 7f7a3502b5 | c3-plan-saetze-tag-berlin : fuseau de Berlin épinglé au chargement |
| 9b28a7b94d | arbzg-nacht.rouge : fuseau de Berlin épinglé au chargement |
| 98c6bef78f | a2-ma-06-07-material-browser : la scène s'assemble sans tree-shaking (IIFE refusé depuis 1e415d5a45) |
| 47812a5edd | lauf4 : ANKER-APP-A-POSER.md régénéré par scripts/v10/lauf4/leser-anker-poser.mjs (banc leser-anker-poser ⑬) |
| 526a2dc5f3 | agenten-datumfeld ③ : Verbandbuch et BelegStellvertretend passent par DatumFeld |
| 248dd61cb9 | netz-echt-schutz-1202 (C) : le jour du passage suit now() (+2 jours ouvrés), plus une date du 02.12 |
| 8a62eb4776 | treffpunkt-ellipse-390 : l'horloge du navigateur est fixée dans la semaine du banc (palette du 09.11) |
| 04b57cd1d3 | zuschlaege-isoday-zaehlen.rouge : fuseau de Berlin épinglé au chargement |
| 63b0c8a7f5 | p2-bureau-telefon : Material à 360 px reçoit un tableau témoin de banc nommé (décision M3) |
| a04682300a | parcours-099-1111/fuehrerschein-formular-telefon : le banc empaquette en ES servi sous banc.local (IIFE refusé depuis 1e415d5a45) |
| 164e1d8c26 | parcours-099-1111/unterkunft-fahrtregel-komma : le banc empaquette en ES servi sous banc.local (IIFE refusé depuis 1e415d5a45) |
| 2462382593 | parcours-099-1111/fuehrerschein-geprueft-von : le banc empaquette en ES servi sous banc.local (IIFE refusé depuis 1e415d5a45) |
| 2392e395e3 | rev-fuhrpark-1111/p099-fuehrerschein-geprueft-von : le banc empaquette en ES servi sous banc.local (IIFE refusé depuis 1e415d5a45) |
| 9269d484f2 | nuit1121-ma-glocke-datum-de : lire les cloches quand la file Unterkunft est vide (29bb76fe23) |
| b182c062ad | demo-welt-netz : la garde admet l'enveloppe extérieure fehlerZaehlerFetch (016386a208) |
| e5318faebd | p099-fuehrerschein-formular-telefon : le banc empaquette en ES servi sous banc.local (IIFE refusé depuis 1e415d5a45) |
| 078a309468 | p099-unterkunft-fahrtregel-komma : le banc empaquette en ES servi sous banc.local (IIFE refusé depuis 1e415d5a45) |
| 43e519bcf5 | fg-plaetze-plural : le banc empaquette en ES servi sous banc.local (IIFE refusé depuis 1e415d5a45) |
| 8212372be8 | db-manifest : la fenêtre g6 (mois de Berlin + 7) n'est plus un écart si ses policies sont celles de event_log_2027_06 |
| 33dfa66b93 | M13 rouges : t44-i1 fehlerklartext — BelegStellvertretend.jsx (protocole Stellvertretend) affichait le message brut de l'erreur ; passe par klartextBreit (AUS = texte d'hier), comme K
| 289143129f | M13 rouges : d1-gestern-zeitumstellung D2 (UTC) — J calculé à la collecte avant beforeAll ; fuseau fixé au chargement (comme d7) |
| 070a659181 | M13 rouges : lohn/mineurs/d1-aus-identique (UTC) — empreintes de référence prises en heure de Berlin ; fuseau épinglé au chargement, aucun calcul de paie touché |
| aa0d4ec00e | M13 rouges : lohn/r33-lohn-betraege ×2 (UTC) — minutes vécues de la nuit DST, qui n'existe qu'à Berlin ; fuseau épinglé au chargement, aucun calcul de paie touché |
| 5a802dabbb | M13 rouges : sim5-x18-zeitumstellung ×11 (UTC) — le banc se déclare joué en Europe/Berlin sans l'épingler ; fuseau épinglé au chargement |
| d67b308ba0 | M13 rouges : n75-erloes-zeitraum ② (UTC) — borne de période en jour de l'appareil (Berlin), fuseau épinglé au chargement |
| b2c40c944d | M13 rouges : n278 ⑫ (UTC) — jour d'Einsatz et période en jour de l'appareil (Berlin), fuseau épinglé au chargement |
| 08cde30546 | M13 rouges : hygiene-base/c-eventlog-stand ⑤ — acte de registre 124 → 125 : trg_13_fuelreq_beleg_teile (20261201005000, BEFORE ligne sur state:fuelreq, sans table de transition) p
| b837e9fea9 | M13 rouges : wortlaut-477 ③ (dette 65 > 64) — décision M3 option (1) : les deux cloches « Tankbeleg-Konto angepasst » (ersetzenMitBetrag 2a78fcd809, kontoGlocke 735d143b35) porte
| 0664011bf9 | M13 rouges : plan-als-bild — B6bis-2 (264be35ca3, voulu et prouvé par b6bis-app-einzeln) écrit la même date sous la clé par nom ET les clés <tag>#<maId> ; le banc fige la nouvell
| 2ef36a7860 | M13 rouges : agenten-r21-dokumentenqualitaet A12 ×2 (UTC) — le jour se lit en fuseau de l'appareil (isoDay, n°252), l'appareil réel est à Berlin ; fuseau épinglé au chargement |
| 2f2905d193 | M13 rouges : w2-p16-das-archiv ④ ×4 — le banc rejoue la fin de supabase.js dans un bac à sable à trois liaisons ; 016386a208 y a ajouté fehlerZaehlerSenderSetzen (importée) →
| dd7824c020 | M13 rouges : n339-die-tote-sitzung ⑮bis — 016386a208 (compteur anonyme des refus) ajoute une 28ᵉ porte qui jette AVEC son statut ; le compte suit les portes (27 → 28), la règle
| c3bf86b38b | M13 rouges : b3-qualis-ungelesen-garde — nachweisStand.js#nachreichenZiel (C40) : [...qualis, neu] seulement après q trouvé dans un Array.isArray(qualis) ; une liste non lue prend l
| 4862e1082c | M13 rouges : wache1-jede-tabelle — les deux tables netz_schutz_klassen(+_verlauf), créées par 0480 (posée) et classées par la migration NEUVE 20261203004130, nommées dans SPAETER
| 58fec59d59 | M13 rouges : wortlaut-474-portrait ⑥ — la garde de l'ordre des blocs ne connaissait pas le 3ᵉ appendice MOBIL-A (f0c191eabd : `+TABLET_CSS+QUALITAET_CSS+MOBIL_A_CSS; + import fina
| c9f177d165 | M13 rouges : p0.design-premium — deux !important MORTS retirés (sous @media max-width:1020px : .side-brand{display:flex}, toute déclaration display de .side-brand dit flex ; .side-c
| 35e5c3b641 | M13 (revue M3 de 17939f96f5) : JosanWahl sert le ref de l'appelant ET son bouton interne — sous React 19 le ref arrivait dans ...reste et écrasait knopf (clic à côté, mesure de la
| 17939f96f5 | M13 rouges : wortlaut-459 ×2 — vraie faute : 6 <select> natifs revenus (GespraechTermin2Dialog 410b388165, BelegStellvertretend c0e45bdfd7) ; passés sur JosanWahl (même value/onCha
| cdc47c3303 | M13 rouges : aus-06-08 (AUS-08 ×2) — vraie faute : 0480 crée netz_schutz_klassen(+_verlauf) sans classe, werksreset_tabellen refuse (23514) ; migration 20261203004130 les classe sys
| 42c4e1e530 | M13 rouges : m2-lohn-entscheide-1111 — nuit du changement d'heure prouvée en heure de Berlin, fuseau épinglé au chargement (aucun calcul de paie touché) |
| 22dbcfa223 | M13 rouges : w2-datenschicht — carte echtzeit régénérée par le générateur (périmée depuis fecb7a53f0) : diff strictement additif — planungsfaelle/ketten/erfahrung/unterweisu
| 32ae163e15 | M13 rouges : mod-1111-4-leere-eintraege — monday stocké à minuit Berlin, fuseau épinglé au chargement |
| 18ed4af005 | M13 rouges : agenten-nachspiel-sain-dateien — monde écrit en heure de Berlin, fuseau épinglé au chargement |
| de33c67526 | M13 rouges : d7-postfach — fuseau Europe/Berlin fixé au chargement (les fixtures describe naissaient en UTC avant beforeAll) |
