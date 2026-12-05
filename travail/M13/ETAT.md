# M13 · ETAT — ROUGES DE LA PROD 75379f8d45
Branche m13/rouges-1203 depuis origin/m9/ln-struktur-1203 @75379f8d45 — tête 17939f96f5 (poussée). Aucune PR, aucun déploiement, aucune écriture en base.
Reproduits sur un checkout propre, TZ=UTC et TZ=Europe/Berlin, vitest un fichier à la fois.

| n° | banc | cause | correctif | commit |
|---|---|---|---|---|
| 1 | d7-postfach-korrektur-und-namen | banc : TZ posé dans beforeAll, mais les fixtures `lokal()` des describe sont calculées à la collecte (avant beforeAll) → nées en UTC | TZ épinglé au chargement du module | de33c67526 |
| 2 | dateien/agenten-nachspiel-sain-dateien | banc : monde écrit en heure de Berlin (« 23:30Z = 00:30 le 16 à Berlin »), fuseau non épinglé | TZ épinglé au chargement (convention de 89 bancs) | 18ed4af005 |
| 3 | dateien/mod-1111-4-leere-eintraege | banc : `monday` stocké à minuit Berlin (22:00Z), lu comme dimanche en UTC | idem | 32ae163e15 |
| 4 | w2-datenschicht ×2 | carte `src/lib/echtzeitKarte.js` non régénérée depuis fecb7a53f0 (clé C21 plan:krank_offen_hinweis_1130 + 4 autres) | régénérée PAR LE GÉNÉRATEUR ; diff strictement additif (planungsfaelle/ketten/erfahrung/unterweisung ajoutés comme lecteurs, 3 clés ln 1130 en KARTE, 5 clés en OHNE_LESER) ; aucun lecteur retiré ; 11 bancs echtzeitKarte verts | 22dbcfa223 |
| 5 | p0.design-premium | 2 `!important` NÉCESSAIRES neufs (MOBIL-A P2-3, styles/mobilA.js:32) ; feuille 101 / plafond 99 | option (a) de M3 : 2 marques MORTES retirées (.side-brand / .side-close sous max-width:1020px), recensement Chromium + géométrie identique ; banc zwei-tote-important-chromium ; plafond inchangé | c9f177d165 |
| 6 | lohn/m2-lohn-entscheide-1111 ×3 | banc : la nuit DST (24./25.10, 28./29.03) n'existe qu'en heure de Berlin ; sous AUS netMinutes compte en fuseau de l'appareil ; fuseau non épinglé | TZ épinglé au chargement ; AUCUN calcul de paie touché, aucune donnée de paie lue | 42c4e1e530 |
| 7a | aus-06-08 ×2 (AUS-08) | VRAIE FAUTE serveur : 20261202000480 crée netz_schutz_klassen(+_verlauf) sans ligne tabellen_klassen → werksreset_tabellen refuse 23514 pour tout profil (sortie d'usine bloquée en prod) | migration neuve 20261203004130 : les deux tables classe `system` (analogie 20261201001000 netz_motor_stufen / _einstellungen_verlauf) — **NON POSÉE ; numéro à confirmer par A** | cdc47c3303 |
| 7b | wortlaut-459 ×2 | VRAIE FAUTE : 6 `<select>` natifs revenus (GespraechTermin2Dialog 410b388165 ×1, BelegStellvertretend c0e45bdfd7 ×5) | passés sur JosanWahl (value/onChange/ref/id/data-* inchangés) ; 3 bancs qui lisaient `<option selected>` relisent les options du vrai composant / le libellé de son bouton ; plafond 4 inchangé ; 14 bancs voisins verts | 17939f96f5 |

## n°5 — pourquoi je ne relève pas
Les deux `!important` sont NÉCESSAIRES (preuve : retirés, mobil-a/p2-bureau-telefon rougit, 15 boîtes re-défilent au téléphone : ~20 règles `max-height:62vh` de spécificité > (0,4,0), ex. `.kf-lt.stk.stk.stk.stk[data-rf-form] .table-scroll:has(...)`). Ce n'est donc pas une régression de rendu, mais un plafond qui monte — règle permanente « on ne monte jamais une borne de banc » et doc « Un plafond ne remonte pas ». Options pour M3 : (a) retirer deux autres `!important` morts de la feuille (vérif Chromium par règle, lot à part) ; (b) décision explicite de remonter à 101 + doc DESIGN-PREMIUM §2 mise à jour.

## À signaler
- src/lib/echtzeitKarte.js est sous src/lib/** (fichier « compte A ») : fichier GÉNÉRÉ, régénéré par son script, comme fecb7a53f0 (M3).
- Migration 20261203004130 : à poser par A (staging puis prod). Numéro libre dans les 150 branches récentes.

Revue M3 : régression ref JosanWahl (React 19) corrigée → 35e5c3b641 (banc josanwahl-ref-1203-chromium), EN PROD 22:32Z avec la migration 20261203004130.
POINT D'ARRÊT : 8 bancs sur 8 verts. Tête c9f177d165 (option a), à poser au train suivant. Hors liste, rouge déjà sur la base : wortlaut-474-portrait ⑥.

## 04.12 — liste M9 (via M3), tête 2ef36a7860
| banc | cause | correctif | commit |
|---|---|---|---|
| wortlaut-474-portrait ⑥ | garde de l'ordre des blocs ignorait le 3ᵉ appendice MOBIL-A (f0c191eabd) | fin exacte reconnue, témoins refusés | 58fec59d59 |
| wache1-jede-tabelle | 004130 classe après la création (0480 posée) | SPAETER_KLASSIERT | 4862e1082c |
| b3-qualis-ungelesen-garde | nachreichenZiel (C40) : spread après Array.isArray | exception écrite | c3bf86b38b |
| n339 ⑮bis | 016386a208 : 28ᵉ porte avec statut | compte 27→28 | dd7824c020 |
| w2-p16 ④ ×4 | bac à sable sans fehlerZaehlerSenderSetzen (016386a208) | liaison fournie | 2f2905d193 |
| agenten-r21 A12 ×2 (UTC) | jour de l'appareil (n°252), banc sans TZ | TZ épinglé | 2ef36a7860 |
Laissés : plan-als-bild (App.jsx, M9) ; wortlaut-477 ③ (décision M3/M9, cloches kraftstoff sans clé) ; register-v5 (ln, M9) ; vertretung-pglite (M9).
POINT D'ARRÊT : suite complète par 12 tranches (UTC puis Berlin) en cours sur 2ef36a7860.

## 04.12 — db-manifest fenêtre g6
- m13/rouges-1203 @ 8212372be8 : scripts/db-manifest.mjs reconnaît la fenêtre g6 (mois de Berlin + 7, policies identiques à event_log_2027_06) ; banc 3 cas src/__tests__/m13-g6-fenster/ vert UTC + Berlin. Lecture prod et --schreiben : M3/A.
- Suite par tranches : en cours.

## 04.12 — base prod e379d421f4
- Fusionnée : m13/rouges-1203 @ 5d049364e5. 25 bancs M13 + m02-manifest-rekonstruktion verts UTC + Berlin. register-v5 rendu-browser seul 104/104.

## 04.12 — tranche UTC 3/12
- Corrigés (@a04682300a) : 7 bancs p099 IIFE→ES (cause 1e415d5a45, rolldown garde une 2e chunk) ; demo-welt-netz (016386a208 fehlerZaehlerFetch) ; nuit1121 ④ (29bb76fe23 cloches en fond).
- Signalé à M3 : mobil-a/p2-bureau-telefon material (témoin sans tableau large, cause non établie).

## 04.12 — tranche UTC 4/12
- @47812a5edd : zuschlaege rouge TZ, treffpunkt-ellipse horloge 20.11, netz-echt-schutz (C) jour relatif, agenten-datumfeld (5 sites ; 2 restent en zone ln M9), ANKER-APP-A-POSER régénéré. p2-bureau-telefon témoin de banc (63b0c8a7f5, décision M3).
- Non corrigé : garde-p015 (lanceur-sur.sh).

## 04.12 — tranche UTC 5/12
- @7191ce6664 : a2-ma-06-07 (treeshake:false), arbzg-nacht/c3/mod-1111-ratio (TZ), pr-dispo-c-14 (waMaIdEinzeln), praefixliste (2 clés NETZ). Signalé : hint-fehler-paie-chromium (App.jsx/paie).

## 04.12 — tranche UTC 6/12
- @124b157fdf : p077-1 (waMaIdEinzeln) ; TZ : sim5-opt-01, wortlaut-541, r29a-p041, tag-mit-personen-sichtbar.
- Signalé (zone protégée) : lookbehind dans tagesbericht/components/NetzSchutzListe.jsx:18 (iOS < 16.4), banc hf-ios/garde-statique.
- Suite : relancée tranche par tranche (limite 2 h atteinte), worktree à la tête.

## 04.12 — tranche UTC 7/12
- @f3577e857d : _chromium.buendeln repli treeshake (hf-kontingent ×2), liens régénéré, nummer-title horloge, d7 inventaire C09, l16-17 ancre geprüft, TZ ×5.

## 04.12 — tranche UTC 8/12
- @f1d41073c9 : side-nav 100dvh, TZ ×6, S38 5 boutons (12 restent en ln/tagesbericht).
- À décider M3 : ladewache ⑦ (écouteurs Hinweis/HinweisTippHost), rollen-inventar-wache (8 nouvelles places).

## 04.12 — base prod 3ae450df14
- Fusionnée (f33400fc49), carte echtzeit régénérée (43eee27839), rollen-inventar +8 admin_fest selon décision M3 (a16d313fcd). 5 places de la base prod soumises à M3.

## 04.12 — tranche UTC 9/12
- @1379d22798 : sim5-verlauf ligne 214, p90 ④ forme B6bis-2, WORTLAUT-ABDECKUNG recalculé, TZ ×5.
- ARRÊT paie (n°6) signalé à M3 : t40-regel-graph-rein, cause 1e415d5a45 (urlaubMonatZu → import() abschluss/repository, sperrLesung, queryClient), non touché.

## 04.12 — tranche UTC 10/12 + train6
- Corrigés : ln-drehen-buehne 0099b4fde5, p077-1 1c3bac1f4c, r25-dichtigkeit 892bcd3609, entete-modell-1123 3046f2abcc, pastille-cliquable f48b803ef2.
- train6 (701a6532d5) fusionné en avance rapide ; 15 bancs touchés rejoués seuls : tous verts UTC et Berlin (t40 ×2, p099 ×7, a2-ma-06-07, hf2b, schirm-schalter-recht, pastille, ln-drehen-buehne, audit-knopf).
- Repli treeshake:false de _buehne.js retiré (inutile sans le cycle) : 1e33487e2c, ln-drehen-buehne 4/4 UTC et Berlin.
- En cours : tranche UTC 11.

## 04.12 — tranche UTC 11/12
- 7 rouges en tranche ; rejoués seuls sur 1e33487e2c :
  - kontrollen ① : ancres déplacées → fichiers de jour régénérés, baeb02ef06 (10/10 UTC et Berlin).
  - schicht-kacheln-390 : monde palette, horloge fixée, f5e60b1cfa (3/3 UTC et Berlin).
  - lot2-09-lohn-ohne-bank : paie, rouge en UTC seul, vert à Berlin → À M9 via M3, non touché.
  - lot-d4-kosten-pglite (465 ms > 300 en tranche) et c8-kaskade : verts seuls, charge seulement ; borne non touchée.
  - banc-last, banc-befunde : gardes TZ=Berlin (verts à Berlin).
- Tranche UTC 12 en cours.

## 04.12 — train7 + tranche UTC 12/12 (fin des tranches UTC)
- train7 8c3f05175b fusionné : cd16ac9ce6. Générateurs relancés là où leur banc rougissait : v10.loi 218294f170, liens 210f5fd8a2 (11/11 UTC et Berlin).
- Tranche 12, rejoués seuls : mx-nums afd2956cc4 (6/6), p071 ×2 a55a18f8e5 b5c9cfce53, mod1111-2 27407b2a4b (verts UTC et Berlin).
- p72-d1-20 : garde TZ=Berlin (vert à Berlin).
- zwilling-lernen-1203-aus : rouge UTC et Berlin, cause 70da93a8d6 (M9 S38, NetzCockpit), zone protégée → M3/M9, non touché.
- Tête m13/rouges-1203 : 27407b2a4b. Suite : tranches Europe/Berlin 1–12.

## 04.12 — tranches Europe/Berlin 1 et 2, train11
- Berlin 1 : design.schrift-einheitlich rouge (LnVersandBadge.jsx fontSize 12, zone projekte, M12) → M3, non touché.
- Berlin 2 : gardes p015 seulement.
- train11 16c6b87d81 fusionné (avance rapide, contient m13 @27407b2a4b) ; zwilling-lernen vert 9/9 UTC et Berlin (M9 ba0fccd098).
- Berlin 3 en cours sur 16c6b87d81.

## 04.12 — Berlin 3, train12
- Berlin 3 : vert entier.
- train12 354690de8c fusionné (avance rapide) ; design.schrift-einheitlich vert 9/9 UTC et Berlin.
- Berlin 4 en cours sur 354690de8c.

## 04.12 — Berlin 4, train13
- train13 05c911c117 fusionné (avance rapide).
- eventlog-direkt-garde : mon commentaire g6 (8212372be8) nommait le cron g6-event-log-pflege → lu « eventlog » ; reformulé 18ca429998 (16/16, g6-fenster 5/5, UTC et Berlin).
- leser-anker-poser ⑬ : régénéré 71c9edb1c4 (21/21 UTC et Berlin).
- garde-p015 : garde (lanceur-sur.sh).
- Berlin 5 en cours sur 05c911c117 (les deux correctifs ci-dessus ne touchent pas la tranche).

## 04.12 — changement de base : train13 retiré
- M3 : train13 (05c911c117, G1 de M10) ne part pas. Base = m3/train13b-1204 @6434a2f38a (prod 354690de8c + G3 + mon 18ca429998 cherry-pické).
- m13/rouges-1203 contient G1 (avance rapide, déjà poussée) : la recaler exigerait un force-push, interdit. Nouvelle branche m13/rouges-1204b depuis origin/m3/train13b-1204 = 6434a2f38a, poussée ; m13/rouges-1203 laissée telle quelle.
- 71c9edb1c4 (ANKER régénéré avec G1) non repris ; à refaire sur train13b au signal de M3.
- Plus d'avance rapide sur un train non annoncé posé.
- Berlin 6 arrêtée (tournait avec G1), relancée sur 6434a2f38a. Berlin 5 avait tourné avec G1 : verte.

## 04.12 — Berlin 6 (base train13b 82a1cf9214)
- m13/rouges-1204b avancée sur m3/train13b-1204 @82a1cf9214 (ANKER par M3) ; leser-anker-poser 21/21 UTC et Berlin.
- Berlin 6 : c15-38-10 ④ et anon-public-42501 ② rouges UTC et Berlin — anon exécute ln_mail_adressen_ok(text[]) (migration ln_mail M12, sans revoke). À M3/M12, non touché.
- Berlin 7 en cours sur 82a1cf9214.
- train13b et train14 POSÉS (M3). m13/rouges-1204b avancée sur train14 @5a569445de. c15-38-10 6/6, anon-public-42501 6/6, of2-ln-mail-adressen-revoke 3/3, UTC et Berlin.

## 04.12 — Berlin 7
- liens ⑦ rouge (registre en retard après les trains) : régénéré 74dc210bcb sur m13/rouges-1204b ; liens 11/11 UTC et Berlin, liens-format 10/10.
- Berlin 8 en cours sur 5a569445de.

## 04.12 11:13Z — PAUSE des rouges, mission « format LN » (M3, cahier travail/M3/DESIGN-PROJEKTE-LN-1204.md @a1d1581adf)
- Arrêt noté dans ROUGES-EN-COURS (Berlin 9 arrêtée ; 2 bancs de vitesse de Berlin 8 à rejouer seuls).
- Périmètre M13 (cahier) : module LN, onglets Zu prüfen, Fehlend, Abrechnung, Woche, Archiv ; écran RE setzen / Rechnungen / Tankbelege. La barre d'onglets sombre reste à M9.
- Ceci lève, pour ce périmètre seulement et sur ordre de M3, l'interdit initial « ne touche pas src/modules/ln/* ». Présentation seulement : aucun calcul, donnée, droit ni texte métier (sauf règle 8).
- Branche m13/ln-format-1204 depuis origin/m3/train14-1204 @5a569445de.

## 04.12 — format LN livré (en attente du rejeu complet des bancs LN)
- Branche m13/ln-format-1204 @8e4b20ddad (depuis origin/m3/train14-1204 @5a569445de), 4 commits : JSX (icônes, règle 8, puce Quelle) + aide des bancs M9 ; CSS ; bancs ; générateurs.
- Décision M3 (a) appliquée sans reprendre d'empreinte : _ln-format-m13.js défait le format par paires exactes avant les reconstructions de M9.
- Captures et tableau : travail/M13/captures-format-1204/ (vorher/ 28, nachher/ 28, TABLEAU.md).

- 13:07Z — format LN : régression barre d'onglets corrigée (.ln-card:not(.mod-bereich)), banc ⑤ AA, captures nachher refaites ; branche m13/ln-format-1204 @637820b5e1. Sous-titres .mod-bereich-unter 2,28:1 en clair déjà sur la base (M9).
- 13:23Z — format LN, relecture M3 (Fehlend, 4 points) : m13/ln-format-1204 @3b8ab0ca78 (après fusion ecb654f141 @d8a8c171df) ; banc ⑥ ; captures nachher refaites. 192 fichiers UTC puis Berlin en cours.
- 13:48Z — format LN : toutes les captures refaites sous la carte des clés de PROD (pas de ModulKopf) ; banc ⑦ ; m13/ln-format-1204 @6144fd1f02.
- 14:38Z — format LN tour 2 (relecture M3 14:12Z) : m13/ln-format2-1204 @12c770a2d7 ; captures avant/après (clés de prod) et TABLEAU dans captures-format2-1204/ ; 261 fichiers UTC puis Berlin à suivre.
- 15:11Z — format LN tour 2 : réserves train15b (cadenas ouvert, .ln-ikon de base hors LN, capture Baustellen-Postfach) ; m13/ln-format2-1204 @76d6135164 ; captures après refaites ; 261 fichiers UTC en cours.

## 04.12 ~17:50Z — HOTFIX Zuordnung delivered
- `m13/hotfix-zuordnung-1204` @9011ce845a (from b0470d0c47). Fehlend: the Zuordnung gestures are no longer folded (visible « Zuordnen: » row, Manuell = btn-dark). Postfach: Zuordnen = btn-dark when it is the next step. Presentation only.
- New bench `m13-hotfix-zuordnung-1204/zuordnung-sichtbar-browser`: red 2/9 on b0470, 9/9 on the hotfix.
- 253 LN benches: UTC 248 green + 3 skipped by design + 2 inherited reds; Berlin 249 + 2 + 2 inherited reds (audit-schirm TrackerRegister, design.klassen projekte).
- Captures: `captures-hotfix-zuordnung-1204/` (validated by M3 at 17:30Z).
- ln-format2: `8f790206f0` = 0d486d9639 (v10 break-word, 4 rgba → var(--linie)) + hotfix merge; frozen in train 17. Tip e72da033f5 = revert of c94fbd575f (same tree as 8f790206f0).
- `m13/ln-format3-1204` @c94fbd575f: V-C2-4 (LnwBearbeiten « Zeile n » on --tx-muted). Still to do: V-C2-3 / V-C2-6. The 42501 LN-Versand upsert is in projekte, so M12.
- Incident: the bus merge 1b3352d22b went out with the default identity. M3 says leave it.

## 04–05.12 — after the hotfix
- The round-2 Postfach REGRESSION, caught by `zuordnung-sichtbar`: Zuordnen was behind « … ». Fixed in `m13/ln-format3-1204` @933a2227ff (train 17 in place of 8f790206f0).
- Train 17 review fixes, ln-format3 @e9d089023b:
  - the priority and the open task are visible again, outside « Details » (⑧ measures it);
  - `.ln-ikon` and the base `.lnp-*` rules are scoped to `:is(.ln-mgmt,.lnp)`.
  - Train 17 is in prod at 6e93260ea5, including e9d089023b.
- 286-file replays:
  - 933a2227ff and e9d089023b: 3 reds, none mine (TrackerRegister, design.klassen projekte, v10 Projekte/nm).
  - `m13/ln-format4-1204` @81d89dfe85 (from 6e93260ea5): 0 red in UTC and Berlin.
- V-C2-6: Rechnungen `.drow .b` → --fw-text. New bench ⑩ (≤ 2 weights per card, 6 LN screens), red on 6e93260ea5.
- V-C2-3 (DokumentAnsicht, dateien) and the LN-Versand 42501: M12, per M3. Not touched.

## 05.12 ~08:55Z — ARRÊT (ordre de la propriétaire via M3) — état pour la passation
Tout est committé et poussé. Aucune modification locale en suspens. Bancs coupés (aucun processus vitest restant).

| Branche (depuis afd5b1e51c) | SHA poussé | Contenu | Bancs |
|---|---|---|---|
| m13/todo-doppelglocke-1205 | **9f4cc3b776** | Double cloche, règle (a) seule après relecture M3 : le client se tait sur preuve (cloche auto-taeglich du jour de Berlin dans le flux chargé) ; règle horaire et serverLaufVon retirés | banc doppelglocke 9/9 UTC + Berlin ; ROUGE 6/9 sur afd5b1e51c, 4/9 sur dd7ba68f8d. **165 fichiers NON relancés sur 9f4cc3b776** (la version précédente dd7ba68f8d : 165/165 UTC 1793+5 skip, Berlin 1798) |
| m13/audit-ln-1205 | **2b64784596** | TODO V1–V4 (ea13800001) + LN V6 | 146 fichiers : UTC 146/146 verts (3013) ; Berlin **coupé à 42/146**, 0 échec (1116) |
| m13/josan-vorwarnen-1205 | **990819601f** | F3 : sources passées (App.jsx l.115/5218/5683, line-neutral) + vorwarnQuellen.js ; sm04 épingle le nouveau texte | 57 fichiers : UTC 57 (56 verts à 43c598c322 + sm04 rouge → corrigé, 6/6 UTC+Berlin à 990819601f) ; Berlin **coupé à 42/57**, 0 échec (1232) |
| m13/assistent-format-1205 | **e03b2fb15c** | V8 (capitales, 🔊 🎤 ■) + V9 (catalogue replié, 29 531 → 4 892 px à 390) | banc assistent-format 3/3 UTC + Berlin, ROUGE sur afd5b1e51c ; **98 fichiers NON lancés** |

À reprendre : 165 (double cloche @9f4cc3b776), fin Berlin audit (104 restants) et F3 (15 restants), 98 Assistent (UTC + Berlin). Listes : travail/M13/audit-ln-1205/listes/ (dg-alle, audit-liste, f3-liste2, as-liste).
Note de fusion : audit-ln et assistent-format touchent les deux mêmes lignes de src/styles/qualitaet.js (l.20 et l.178) → conflit trivial (garder les deux modules CSS).
Captures avant/après : travail/M13/audit-ln-1205/captures (TODO, LN Rechnungen, F3 Lage, Assistent).

## 05.12 ~10:35Z — M13 relancée : bancs coupés finis + train 1 prêt
Bancs des branches (en série) :
- audit-ln @2b64784596, Berlin : 146/146 fichiers, 3013 verts, 0 rouge (UTC déjà 146/146).
- josan-vorwarnen @990819601f, Berlin : 57/57 fichiers, 1503 verts, 1 skip, 0 rouge (UTC déjà 57/57).
Train 1 (correction M3 : deux trains) :
- **m13/train-1205 @d0eda0d6e7** = 0c3bbd76e0 (afd5b1e51c + 20261205100700 + 20261205100800) + merge audit-ln + merge josan-vorwarnen + merge de la prod 9e6fed5808 (train19).
  - 83a786730e = revert de la fusion assistent-format poussée par erreur avant la correction (pas de force-push).
  - Conflit vertretung-pglite : la liste des migrations, union triée (+20261205100000).
  - kontrollen --pruefen rc=0 ; db-manifest 0 écart ; build factice 140 assets, 0 domaine réel dans dist/.
- Union audit + F3 + vertretung-pglite, 199 fichiers, sur d0eda0d6e7 :
  - UTC : 3689 verts, 166 skip, 2 fichiers rouges ;
  - Berlin : 3852 verts, 1 skip, 2 fichiers rouges.
- Rouges et cause (rejoués seuls sur d0eda0d6e7, afd5b1e51c et 9e6fed5808, en UTC puis en Berlin) :
  - tb-ersatz-bericht-tag (UTC + Berlin) : rouge seul sur la tête, vert sur afd5b1e51c et sur 9e6fed5808 ; rouge aussi sur josan-vorwarnen 990819601f seule ; vert sur audit-ln.
    - Cause : _patchStand.js épingle l'empreinte de la base reconstruite d'App.jsx. F3 change App.jsx l.115, 5218 et 5683 (1 ligne chacune, hors des lignes du patch).
    - Empreinte attendue 2fe01e0760af3d20…cde9ef, obtenue ca1f37a2c4104b29…25fbb2f.
    - NON réépinglé (arbitrage M3/R17).
  - hint-rot-latent-chromium (Berlin ; UTC sur 83a786730e) : ENOENT sur le fichier temporaire `.tb-ersatz-basis-*.jsx` que tb-ersatz crée dans src/, les deux tournant dans la même tranche. Vert seul partout (115/115, 3 SHA × 2 TZ).
  - banc-spielen (UTC seulement) : la garde TZ=Europe/Berlin, même rouge (165 skip) sur afd5b1e51c et sur 9e6fed5808 ; vert 165/165 en Berlin.
Suite : as-liste (98) en UTC puis en Berlin sur e03b2fb15c, puis m13/assistent-train-1205 (@056743dce1 = train-1205 + assistent-format) et l'union de 278 fichiers en UTC puis en Berlin.

## 05.12 ~11:15Z — tb-ersatz réépinglé (GO M3) + train 2 assistent prêt
- m13/train-1205 **@3d2914e44b** = d0eda0d6e7 + un seul commit : _patchStand.js, DATEIEN.app.basisSha256 → ca1f37a2…25fbb2f (GO M3 10:34Z, josan-vorwarnen l.115, 5218, 5683). tb-ersatz seul : 28/28 en UTC et 28/28 en Berlin.
- assistent-format, as-liste sur e03b2fb15c en UTC : 2 rouges causés par la branche, ui-bilanz-qm-breite et tagesbericht/styles (« la fin BREITE_FEIN → REFONTE → MOBIL_FEIN »). ASSISTENT_MODUL_CSS était posé après MOBIL_FEIN.
  - Correctif source **m13/assistent-format-1205 @83a18e7296** : posé juste avant BREITE_FEIN, gagne par la spécificité ; aucun banc touché.
  - as-liste (98) sur 83a18e7296 : UTC 1281 verts / 0 rouge ; Berlin 1281 / 0.
- **m13/assistent-train-1205 @5deda6a257** = train-1205 @3d2914e44b + assistent-format @83a18e7296 (qualitaet.js : TODO_MODUL_CSS et ASSISTENT_MODUL_CSS gardés, 178 l.).
  - kontrollen rc=0 ; db-manifest 0 écart ; build factice 140 assets, 0 domaine réel.
  - Union 278 : UTC 4500 verts, 166 skip, 2 fichiers rouges ; Berlin 4665 verts, 1 skip, 1 fichier rouge.
  - Rouges :
    - hint-rot-latent-chromium (UTC + Berlin) : ENOENT sur `.tb-ersatz-basis-*.jsx`, fichier temporaire de tb-ersatz dans la même tranche ; seul 115/115 en UTC et en Berlin.
    - banc-spielen (UTC seulement) : garde TZ, identique sur afd5b1e51c et 9e6fed5808.

## 05.12 ~13:00Z — train 2 assistent prêt sur la prod 2a6dfe85c4 (train21)
- Train 1 (a94fd1d638) posé en prod par M3 dans train21 (2a6dfe85c4).
- **m13/assistent-train-1205 @d619e69c81** = … d30eb00002 (29-bis, déjà en prod) + merge 2a6dfe85c4 (3dc871f006) + merge assistent-format @04ae7c44c9. `merge-base --is-ancestor 2a6dfe85c4 HEAD` OK ; le front diffère de la prod par les 6 fichiers d'assistent-format seulement.
- V2 M40-RV : `.shell .ja.ja-gross .ja-briefing.ja-briefing` (0,5,0) > refonte/assistenz.js l.239 (0,4,0) ; mesuré à .01em à 390 et 1280 ; sans !important, CSS commune non touchée.
- Captures `captures-train2/` sous la carte de prod 1373 clés, fed99c3e6076 (confirmée par M3) :
  - « avant » = 2a6dfe85c4, « après » = d619e69c81 ;
  - 390/1280, clair/sombre ; 0 ModulKopf, 0 débordement ;
  - hauteur à 390 : 29 531 → 4 892 px ; capitales : 396 → 0.
- Union 278 :
  - UTC : 4502 verts, 166 skip, 1 fichier rouge (banc-spielen, la garde TZ, identique sur la base) ;
  - Berlin : 4665 verts, 1 skip, 1 fichier rouge (hint-rot, ENOENT de tranche sur le fichier temporaire de tb-ersatz ; seul 115/115 en UTC et en Berlin).
- kontrollen rc=0 ; db-manifest 0 écart ; build factice 140 assets, 0 domaine réel.

## 05.12 ~15:45Z — relectures NZ + e2-stammdaten
- Lot ADMIN NZ : GO 9544f12474 (travail/M3/revue-nz-admin-zwilling.md). Posé par M3 à 14:05Z, clé allumée à 14:08Z.
- **m13/e2-stammdaten-1205 @8b21440612** : la fixture t36 e2 réépinglée (4 vues master, +15 « LN-Management, »). Cause par bissection : 355149a889 (M12, lnb voit Projekte, voulu). Bancs 42 fichiers verts (un rouge de charge, vert seul). Rapport : inbox/M3/20261205T1545Z-M13-e2-pret.md.
- NZ berichte-leer 1703ec12af : NON. kompakt-aus-empreintes « team lesen » est à réépingler par NZ ; le fond est bon (travail/M40/REVUE-M13-nz-berichte-leer.md).
