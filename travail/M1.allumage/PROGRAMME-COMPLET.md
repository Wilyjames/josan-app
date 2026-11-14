# PROGRAMME D'ALLUMAGE COMPLET — M1.allumage, v2.3 13.11 21:0xZ (clone M5 : l.53 + comptages L4) ; v2 13.11 ~20:00Z (DEMANDE M4 …eq1n ; VERDICT 6szn « accepté » ; sonde prod M4 69s9 19:50Z)

- **Sources**
  - travail/M4/AUDIT-TRAIN1-37.md §F ;
  - travail/chef-38/REPARTITION-AUDIT-38-39.md ;
  - passation/M1-SUITE/PROGRAMME-ALLUMAGE.md (liste du jour, s7ip, rpmb) ;
  - fiches docs/schalter sur a/train38-1113 @08b744651f ;
  - code de la prod coord/train-ecrans-5 @51b741141d, en git grep seulement.
- **Aucune lecture de la prod.** La colonne « état » vient de l'audit F (SELECT M4 du 13.11) et de mes notes du jour. M4 sonde avant chaque geste (règle DÉJÀ : si la clé est déjà à sa valeur EIN, elle sort de l'écriture et du retour).
- **SQL commun** (staging puis prod, une clé ou un lot à la fois, err24 0.3 à +15 min) :
  - EIN : `update public.app_config set value = value || jsonb_build_object('<clé>','<EIN>') where key='read_from' returning value->>'<clé>';`
  - RETOUR : si la clé était absente, `update public.app_config set value = value - '<clé>' where key='read_from';` ; si elle était présente (« aus »), on remet « aus ».
  - Les portes c15 (e21_02, e23, e42_40) passent par `update public.app_state_c15_schalter set scharf = true where id='<porte>'` ; retour `scharf = false`. M4 vérifie le nom exact de la colonne d'id dans la migration.
- **Classe**
  - **A** = affichage seul, personne ne perd rien ;
  - **S** = serveur ou données, sans droit retiré ;
  - **D** = droits (une lecture ou une écriture est retirée ou donnée) ;
  - **P** = paie (montant ou décompte). Les classes D et P restent ÉTEINTES jusqu'à la phrase claire du propriétaire.
- **Contrôle visuel (règle du propriétaire 17:14Z)** : 390/1440 × clair/sombre, captures, « défauts vus : 0 », par nav37/nav37b, sur la tête de prod + la clé EIN.

## CORRECTION DE L'AUDIT (vérifiée par git grep sur la prod @51b741141d)
L'audit F dit : « 26 clés de fiches sans migration : le code n'est pas en prod ». C'est **faux pour 7 d'entre elles** : leur code client EST en prod (pas de migration, parce qu'elles sont client seul) :
- lohn:bestaetigt_ein_richter (src/modules/lohn/bestaetigtRichter.js, logic.js) ;
- lohn:feiertag_stundengenau (src/lib/lnOptimierung.js) ;
- lohn:minijob_baustelle_mindest (src/modules/lohn/minijobMindest.js) ;
- lohn:urlaub_ohne_vertrag_unbezahlt (src/lib/vertrag.js) ;
- anschlaege:nur_besetzte_rollen (src/modules/anschlaege/logic.js) ;
- material:stueck_familien (src/modules/material/stueckJuge.js) ;
- verwaltung:kosten_archiviert (src/modules/verwaltung/kostenArchiv.js).

Elles sont donc ALLUMABLES (avec contrôle visuel, et preuve de paie pour les 4 lohn:*). Pour les 19 autres (notation:* ×3, smart:* ×3, todo:* ×2, …), il me faut la liste exacte de M4 (a28_switch_off3.txt n'est pas sur le bus). Je ferai la même vérification ligne par ligne.

## LOTS PROPOSÉS (ordre d'allumage)
| Lot | Contenu | Condition de départ |
|---|---|---|
| **L1** (307 et 334 = an en prod depuis 20:12Z ; 326 remise à aus 20:22Z, attend le rejeu sur 4c2d, nav37b q1cq) | ma:plan_nur_echter_storno=an (307), komm:anfragen_nur_mit_recht=an (326), postfach:domaenen=an (334) | contrôle visuel fait, défauts 0 (nav37b 1w7h) ; 334 après la pose en prod de m4/hotfix-ln-css-1113 @1b3d9262c6 |
| **L2 affichage** | smart.band_sieben, smart.verbunden_alle, smart.erfahrung_verbunden, anschlaege:nur_besetzte_rollen, material:stueck_familien, verwaltung:kosten_archiviert, projekte:nachtrag_tracker | contrôle visuel par clé (banc rendu-37 --schluessel, déjà prêt pour band_sieben, verbunden, erfahrung, nachtrag) ; voir les réserves ligne par ligne |
| **L3 serveur sans droit retiré** | verlauf:archiv_tabelle, kraftstoff:wochen_archiv, josan.gedaechtnis, chat:nach_abschluss (+_tage), eigen_zeile, eigen_eintrag, nk:zweite_meldung, kraftstoff:ma_nachtraeglich, ma:arbeitsunfall, funktion.code_normalisieren, kvs:dokumente, dokumente:ma_beteiligt_schluessel | une clé à la fois, staging d'abord, err24 ; 4 bis du banc pglite de la fiche sur la tête de prod |
| **L4 droits (ÉTEINT)** | EN TÊTE : c15 e42_40 (M4 6szn ; dossier L4-e42_40.md, comptage par M4) ; ba-05-material l.50–52 + geld_sicht.material (M4 d0fj ; ligne 53 écrite par le clone 21:0xZ) ; puis chantier:spiegel_lesen_wie_kv, verlauf:antraege_wie_bildschirm, arbeitsunfall:foto_nur_verbandbuch, stunden_ohne_plan_write, plan.sperre_serveur + plansperre.je_funktion, c15 e21_02, e23, e42_40, db:pflichten, smart.auftragsbuch_server ; puis au 38 : app_state.ma_schreiben_nur_regel, verlauf:austritt_satz_maske, fuhrpark:fahrzeug_notiz_eng | phrase du propriétaire + comptage des comptes qui perdent (classe D) + banc pglite AUS/EIN 4 bis |
| **L5 paie (ÉTEINT)** | lohn:abrechnung_nur_lohn, buero:alter_monat_sperre, lohn:bestaetigt_ein_richter, lohn:feiertag_stundengenau, lohn:minijob_baustelle_mindest, lohn:urlaub_ohne_vertrag_unbezahlt | preuve de paie par personne (montant AUS vs EIN sur le mois en cours, liste des personnes qui changent) + phrase du propriétaire, une clé à la fois |
| **HORS** | planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen (aus exprès, propriétaire 17:23Z) ; smart.kein_modell (décision nominative) ; rechnung.register_v5, planung:arbzg_nacht, unterkunft:meldung_status (code pas en prod) | voir ligne |

## UNE LIGNE PAR CLÉ
Code : P = en prod (git grep src+migrations sur @51b741141d) ; 38 = au 38 seulement ; « — » = ni l'un ni l'autre.
| # | Clé = EIN | Ce qui change pour l'utilisateur | Code | Fiche | Preuve par profil (banc) | Écrans du contrôle visuel | Cl. | Lot | État / réserve |
|---|---|---|---|---|---|---|---|---|---|
| 1 | ma:plan_nur_echter_storno = an | Dans le plan du MA, seul un vrai Storno rend le jour « frei » ; « Ausfall · Entscheidung offen » et « Nicht durchgeführt » restent visibles. | P | ma-plan-nur-echter-storno.md | audit-a2-partiels-1113 ; sicht-37 | 307 MA Plan, 390/1440 × clair/sombre | A | L1 | contrôle visuel FAIT, défauts 0 |
| 2 | komm:anfragen_nur_mit_recht = an | TL et QM ne voient plus « LN prüfen » ni « Bewerten » comme du travail dans Team › Anfragen. | P | komm-anfragen-nur-mit-recht.md | mitteilungen.test (2 positions) ; sicht-37 TL/QM | 326 Team › Anfragen (TL, QM) | A | L1 | FAIT, défauts 0 |
| 3 | postfach:domaenen = an | Le Datencenter montre la boîte commune par domaine (onglets). | P | postfach-domaenen.md | postfach-334 7/7 ; sicht-37 28/28 | 334 Datencenter › Postfach (chefin, lohn) | A | L1 | défauts 0 avec le correctif 1b3d9262c6, qui doit être en prod AVANT |
| 4 | smart.band_sieben = ein | La bande « Josan denkt mit » ajoute au plus une phrase par dimension sur chaque écran. | P (App.jsx monté) | smart-band-sieben.md | band-sieben.test (15 profils × 10 écrans) | D2 : contrôle visuel nav37 nf28 FAIT, défauts 0 | A | L2 | prête |
| 5 | smart.verbunden_alle = ein | Bouton « 🔗 Verbunden » sur LN, Fahrzeug, Monat, Dossier et Dokument. | P | smart-verbunden-alle.md | verbunden-acht.test ; sicht-cles D5 | D5-ln, D5-fahrzeug, D5-monat, D5-dossier, D5-dokument | A | L2 | contrôle visuel EN ATTENTE (nav37 : le monde de démo n'avait ni véhicule ni dossier ; monde --welt-cles livré @3a1e9e9dde) |
| 6 | smart.erfahrung_verbunden = ein | Le volet Verbunden d'une Baustelle ou d'un LN montre les leçons du bon client. | P (partiel) | smart-erfahrung-verbunden.md | erfahrung-verbunden.test ; sicht-cles D3 | D3-akte | A | L2 | les patchs Akte CH10 ne sont PAS appliqués (sdk3) : EIN ne touche que le volet Verbunden ; contrôle visuel en attente |
| 7 | smart.morgen_abend = ein | « Heute zuerst » sous la salutation de la Lage, et à partir de 16 h ce qui est fait / ouvert. | P | smart-morgen-abend.md | lage-morgen-15 (63) ; vorwarnung-rendu heute-zuerst 390/1440 | Lage de chaque profil de bureau | A | — | DÉJÀ ein en prod (sonde M4 19:50Z) : règle DÉJÀ, rien à faire |
| 8 | projekte:nachtrag_tracker = an | Pastille « 📁 Projekt · Los » dans le Kasten du Wochenplan. | P (logique) | projekte-nachtrag-tracker.md | sicht-cles C (--welt-cles P-T51) | Wochenplan Kasten, Projekte › Nachträge | A | L2 | W1 (EinsatzProjektChip) N'EST PAS monté dans App.jsx (sdk3) : porteur M3.app37 (M4 6szn), au 38 si avant 21:00Z, sinon 39 ; sonde 19:50Z : absente |
| 9 | anschlaege:nur_besetzte_rollen = an | Le compteur « x/y Disposition » et les rappels du Schwarzes Brett ne visent plus un rôle que personne ne porte. | P | anschlaege-nur-besetzte-rollen.md | a2-gestes-10 (AUS/EIN/sans annuaire) | Schwarzes Brett (chefin, dispo) | A | L2 | rendu nav À ÉCRIRE (moi) |
| 10 | material:stueck_familien = an | Un seul juge des quantités entières (Stück) : la Bestandskorrektur refuse 1,5 Stk comme les 5 autres portes. | P | material-stueck-familien.md | ba21-stueck-juge-un-seul | Material › Bestand / Korrektur | A | L2 | contrôle visuel : sicht-l2 écran 318 (nav37b wusq) |
| 11 | verwaltung:kosten_archiviert = an | La Verwaltung peut saisir des coûts sur une Baustelle archivée (case à cocher). | P | verwaltung-kosten-archiviert.md | ba02-t09 | Verwaltung › Kosten | A | L2 | contrôle visuel : sicht-l2 écran 303 (nav37b wusq) |
| 12 | lot 1 du jour : smart.zwilling_woche=an, smart.ma_pastille=ein, josan.ma_heute=ein, smart.kette_kompass=an, smart.vorschau_kette=an, smart.staffelstab_lage=ein, smart.radar_lage=ein, smart.ziele_44=ein, smart.dauerauftrag_server=ein | Josan et SMART : Zwilling, pastille MA, Heute du MA, Ketten au Kompass, relais, Radar, cibles 44 px, ordres permanents. | P (lib CH7/CH8 et App CH1/CH2/CH9 posés) | une par clé | rejeu vert sur 3bba (vfqc) | Lage, MA Heute, Wochenplan | A/S | L2 | feu vert déjà donné (msqs) ; M4 sonde : allumées ou pas ? Si pas : contrôle visuel 390/1440 à faire |
| 13 | josan.woher, josan.zustaendig, josan.handeln, josan.deutsch_zuerst = ein | Josan dit d'où vient un chiffre, nomme le responsable, agit avec « oui », cite d'abord l'allemand. | P | josan-*.md | lot2 9/9 (yeo3) | assistant | A | — | DÉJÀ ein en prod (mes notes 16:5xZ) : rien à faire |
| 14 | verlauf:archiv_tabelle = an | Le Verlauf lit les archives de jour dans leur table (≈ 40 Mo hors d'app_state) ; rien ne change à l'écran. | P (402120) | verlauf-archiv-tabelle.md | banc de la fiche (t20) | Verlauf, jour archivé (lecture identique) | S | L3 | sonde : l archive est-elle à jour (cron) ? ; contrôle visuel sicht-l2 écran 310 (wusq) |
| 15 | kraftstoff:wochen_archiv = an | Un dossier Kraftstoff par MA, une ligne par semaine (Schätzung, ausgezahlt, Rest). | P (431150) | kraftstoff-wochen-archiv.md | banc de la fiche | Leitstand › Verbrauch ; MA « Meine Woche » ; Telefon TankMa | S | L3 | rendu nav À ÉCRIRE |
| 16 | josan.gedaechtnis = ein | Historique, favoris et veilles de Josan suivent le compte (et plus l'appareil). | P (431320) | josan-gedaechtnis.md | banc de la fiche | assistant (2 appareils) | S | L3 | écrit des données de compte : staging d'abord |
| 17 | chat:nach_abschluss = ein (+ chat:nach_abschluss_tage = N) | Le fil d'une Baustelle terminée reste écrivable N jours (30 par défaut). | P (418440) | chat-nach-abschluss.md | banc de la fiche | Chat d'une Baustelle archivée | S | L3 | l'audit nomme _tage ; il faut AUSSI la clé chat:nach_abschluss = ein ; N à choisir (défaut 30) |
| 18 | eigen_zeile = ein | Le MA n'a plus de refus PT409 quand quelqu'un d'autre change une autre partie de la même clé. | P (20261110120000) | eigen-zeile.md | lot-b-1111 | MA : Antrag / Tank envoyé pendant qu'un bureau écrit | S | L3 | AUS depuis le train 28 |
| 19 | eigen_eintrag = ein | Même chose, par Anfrage (fuelreq, antraege, sonstige_antraege) ; dépend de eigen_zeile. | P (111102000) | eigen-eintrag.md | lot-b-1111 | idem | S | L3 | APRÈS eigen_zeile |
| 20 | nk:zweite_meldung = an | La 2e déclaration du MA s'ajoute au dossier NK ouvert au lieu d'en créer un neuf. | P (432270) | nk-zweite-meldung.md | g20 pglite 19 | NK / QM | S | L3 | — |
| 21 | kraftstoff:ma_nachtraeglich = ein | Le MA peut compléter une Tank-Anfrage déjà envoyée. | P (432230) | kraftstoff-ma-nachtraeglich.md | banc de la fiche | MA Tank (390) | S | L3 | contrôle visuel : sicht-l2 écran 314 (wusq) |
| 22 | ma:arbeitsunfall = an | Le MA déclare un accident du travail ; Verwaltung et Dispo reçoivent une cloche ; Verbandbuch. | P (432240) | ma-arbeitsunfall.md | t01 client + pglite | MA « Problem melden », Krankmeldung ; Verwaltung/Lohn Verbandbuch | S | L3 | T01 est en conflit avec FAUTE-ARBEITSUNFALL-01 (photo) : allumer EN MÊME TEMPS que la ligne 27, ou après le tri R1 ; contrôle visuel sicht-l2 313, 313-verbandbuch, 324 (wusq) |
| 23 | funktion.code_normalisieren = ein | Le serveur reconnaît les anciennes graphies de fonction : `planbar` et `gesperrte_funktionen` peuvent changer pour certains MA. | P (429860) | funktion-code-normalisieren.md | n473 16 tests | Wochenplan (MA gesperrt / planbar) | S | L3 | compter AVANT les MA dont `planbar` change (N473_PROD=1 = constat) |
| 24 | kvs:dokumente = tables | Les Dokumente se lisent par têtes / miroir et non plus la ligne de 3,7 Mo ; même écran. | P | d2-runbook.md, d2.md | banc de la fiche | Dokumente (liste, ouverture) | S | L3 | question D2 du propriétaire (GESAMT-K4 §253) jamais tranchée : phrase du propriétaire d'abord |
| 25 | dokumente:ma_beteiligt_schluessel = ein | Serveur seul : têtes du MA jugées par clés pré-calculées (vitesse). | P | dokumente-ma-beteiligt-schluessel.md | dokumente-315 4/4 | aucun (réponse identique) | S | L3 | conditionnel : > 150 ms après 431340 + 432390/432400 posées |
| 26 | chantier:spiegel_lesen_wie_kv = an | Sans lohn.betraege_lesen, on ne lit plus les lignes « mit Beträgen » du miroir dokumentationen. | P (421500) | chantier-spiegel-lesen-wie-kv.md | spiegel-lesen-wie-kv-pglite | Dokumentation (profil sans Beträge) | D | L4 | comptage des comptes qui perdent |
| 27 | arbeitsunfall:foto_nur_verbandbuch = an | La photo d'un accident n'est plus lue que par lesen.verbandbuch et le déclarant (11 profils Dispo la perdent). | P (432250) | arbeitsunfall-foto-nur-verbandbuch.md | fix-au01 pglite | aucune photo tant que ma:arbeitsunfall est AUS | D | L4 | avec la ligne 22 |
| 28 | verlauf:antraege_wie_bildschirm = an | Le Verlauf ne montre plus le Antrag d'autrui (dont la Krankmeldung) qu'à qui le voit dans l'écran Anträge (DSGVO Art. 9). | P (418650) | verlauf-antraege-wie-bildschirm.md | banc de la fiche ; e21_02 | Verlauf › Anträge (QM, TL) | D | L4 | va avec la porte c15 e21_02 (ligne 31) |
| 29 | stunden_ohne_plan_write = ein | (lot L sécurité) écrire des Stunden sans droit plan.write est refusé au serveur. | P (111950) | fautes-serveur-1112.md / lot-l-sicherheit.md | banc .rouge de la fiche | Stunden (profil sans plan.write) | D | L4 | comptage |
| 30 | plan.sperre_serveur = ein ; plansperre.je_funktion = ein | Le serveur refuse d'ajouter au plan un homme gesperrt (global, puis par fonction). | P (429900/429950) | plan-sperre-serveur.md | plansperre-serveur 17 | Wochenplan (ajout gesperrt → refus) | D | L4 | embarquées au 37 « 3 gardes AUS » ; 1 puis 2 ; ordre : après la ligne 23 ; contrôle visuel sicht-l2 321 (wusq) |
| 31 | c15 e21_02 (scharf) | Porte serveur de la ligne 28. | P (418650) | c15-e21-entscheiden.md | idem 28 | idem 28 | D | L4 | — |
| 32 | c15 e23 (scharf) | La Verwaltung qui renomme un MA emporte ses retours WhatsApp en attente (aujourd'hui ils restent sous l'ancien nom). | P (418520) | bestaetigung-umbenennen-warueck-verwaltung.md | banc de la fiche | Personalakte › renommer ; Bestätigungen | D (donne) | L4 | droit DONNÉ, étroit |
| 33 | c15 e42_40 (scharf) | Un compte désactivé ou sans profil n'a plus RIEN au serveur (aujourd'hui il lit 39 clés et 29 RPC). | P (424000/424100) | konto-gueltig.md | s-droits-01 pglite | aucun écran (le compte est déjà refusé à l'écran) | D | L4 | **priorité de sécurité** : comptes inactifs avec session encore valide |
| 34 | db:pflichten = ein | Pas de Rechnungsfreigabe sans Leistungsnachweis (T38 R9). | P | db-pflichten.md | ein-wert-beide-teile-pglite | Rechnung › Freigabe | D | L4 | bloque un geste métier : phrase du propriétaire |
| 35 | smart.auftragsbuch_server = ein | Le carnet de commandes SMART est préparé par le serveur. | P | josan-gedaechtnis.md (renvoi) | — | — | D | L4 | **INTERDIT (M4, relayé M5 d0fj)** : les 3 gestes de levée ne sont pas faits — (1) sonde PT409 staging ET prod, (2) les 2 bancs, (3) ligne « LEVÉE » au registre. Ces 3 gestes sont inscrits au programme du 39. |
| 36 | app_state.ma_schreiben_nur_regel = ein | Serveur : un MA n'écrit que selon la Schreibregel (trg_15 refuse déjà) ; personne ne perd rien aujourd'hui. | 38 (432530) | — | pglite ; rendu nav « MA écrit sa journée » (maregel @3a1ef46fd1) | MA Heute | D | L4 après P38 | rendu nav attendu (hzmw) |
| 37 | verlauf:austritt_satz_maske = an | TL et QM ne voient plus le Stundenlohn d'un MA sorti dans le Verlauf. | 38 (432780) | — | pglite 9/9 ; austritt v5 @b076ce644b | Verlauf (TL, QM) | D | L4 après P38 | rendu nav attendu (1fgb) |
| 38 | fuhrpark:fahrzeug_notiz_eng = an | 8 profils perdent la lecture REST directe de notiz/daten des véhicules ; l'écran ne change pas. | 38 (432910) | — | pglite 19 comptes ; notiz @c4b786cbf8 | Kraftstoff-Anfrage MA (liste + TÜV) | D | L4 après P38 | **INTERDIT (etat/M4 23:55Z)** ; rendu nav attendu (t5py/8hp4) |
| 39 | lohn:abrechnung_nur_lohn = an | Seul le Lohn écrit le décompte (art « abrechnung ») d'un Zeitbefund. | P (431400) | lohn-abrechnung-nur-lohn.md | lohn-05 pglite (16 profils × 12 gestes) | Lohn › Zeitbefund | P | L5 | — |
| 40 | buero:alter_monat_sperre = an | Le verrou Büro juge aussi l'ancien mois au serveur (le client le fait déjà) ; rien ne change à l'écran. | P (432280) | buero-alter-monat.md | banc de la fiche | aucun | P | L5 | le plus sûr de L5 : à faire en premier |
| 41 | lohn:bestaetigt_ein_richter = an | La paie lit « bestätigt » avec les mêmes clés que le planning. | P (client) | lohn-bestaetigt-ein-richter.md | bestaetigt-zwei-richter-1112 | Lohn › Monat | P | L5 | preuve : personnes dont le montant change |
| 42 | lohn:feiertag_stundengenau = an | FZ heure par heure, coupé à minuit. | P (client) | lohn-feiertag-stundengenau.md | t47-feiertag | Lohn › Monat | P | L5 | idem |
| 43 | lohn:minijob_baustelle_mindest = an | Le Minijobber de la Baustelle a lui aussi le plancher de 8 h. | P (client) | lohn-minijob-baustelle-mindest.md | t47d | Lohn › Monat | P | L5 | règle définitive du propriétaire 12.11 13:00Z |
| 44 | lohn:urlaub_ohne_vertrag_unbezahlt = an | L'Urlaub d'un MA sans Vertragsart n'est plus payé. | P (client) | lohn-urlaub-ohne-vertrag-unbezahlt.md | ba06-b2 | Lohn › Monat | P | L5 | liste des MA sans Vertragsart d'abord (ils perdent de l'argent) |
| 50 | material.ma_nicht_erhalten = ein | Le MA peut enfin poser « Material nicht erhalten » depuis la SakraMappe (aujourd'hui le serveur refuse : BLOQUANT TERRAIN). Droit AJOUTÉ, étroit : un signalement neuf à son nom, sans changer ni retirer l'existant. | P (429300 + 429310) | material-ma-nicht-erhalten.md | material-429305-schalter-form-pglite VERT (13.11 ~20:45Z, prod 4c2d, piège v2, 0 sortie) ; material-ma-nicht-erhalten-leer-pglite → nav37/nav37b (sous-processus) | MA SakraMappe › « nicht erhalten » (390) ; Lager | D (ajout) | **L4** | ba-05-material (M4 d0fj : L4) ; nav37b ykbf : leer-pglite VERT ; À FAIRE : comptage des comptes qui GAGNENT (MA) |
| 51 | kraftstoff.ma_doppel_lesen = ein | Le MA voit la double Freigabe du Leitstand : son 2e Beleg n'est plus refusé, et son essai refusé n'est plus perdu (BLOQUANT TERRAIN). Droit de lecture AJOUTÉ sur state:fuelreq. | P (429410) | kraftstoff-ma-doppel-lesen.md | w03-ma-doppel-lesen-pglite VERT (même passe : 2 fichiers, 13/13) | MA Tank (390) ; Leitstand › Doppelbelege | D (ajout) | **L4** | idem ; À FAIRE : comptage |
| 52 | fuhrpark.rf2_archiv = ein | On peut supprimer (archiver) un véhicule qui a une assurance, un leasing ou une panne : la règle R-F2 lit l'archive (BLOQUANT TERRAIN). Effet seulement si schreib_zeile.fuhrpark = ein. | P (429420) | fuhrpark-rf2-archiv.md | r01-rf2-archiv-pglite → nav37/nav37b (sous-processus) | Fuhrpark › Fahrzeug löschen | S | **L4** | idem ; nav37b ykbf : r01-rf2-archiv VERT ; sonde : schreib_zeile.fuhrpark ; À FAIRE : comptage |
| 53 | geld_sicht.material = ein | Les montants du matériel loué (Preis, Nebenkosten, Kaution, Endkosten, Mietschein, aussi dans l'audit des Mietvorgänge) ne partent plus que vers material.miete_geld ou schreiben.material ; les autres profils Dispo reçoivent state:material sans ces champs. L'écran ne change pas (il montre déjà « — »). | P (109000 + 109100 ; greffe 422400) | geld-sicht.md | lot-j-geld-sicht/geld-sicht-pglite + geld-sicht-schreiben-aus-pglite (AUS = vorher, compte par compte) ; 4 bis sur 4c2d À DEMANDER (nav37/nav37b) | Material › Mietmaterial (TL : montants « — ») ; Fuhrpark : créer un Mietvorgang + confirmer une Rückgabe (rien ne change) | D | **L4** | M4 d0fj ; fiche « FÜR DEN INHABER » : PHRASE DU PROPRIÉTAIRE obligatoire (retire une lecture à 10 profils : TL, QM, Verwaltung, Einsatzplaner, Statistiker, Kraftstoff, LN-Management, Unterkunft, Fahrgemeinschaft, Projektmanager) ; Fuhrpark inchangé (décidé 10.11) ; comptage ci-dessous (§ COMPTAGES L4) ; EIN = update de la fiche puis `select public.geld_sicht_abgleichen()` → material:true ; RETOUR = `value - 'geld_sicht.material'` |
| 45 | planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen | Porte ArbZG du plan, carte ArbZG de Josan. | P | josan-arbzg-tor.md, josan-vorwarnen.md | vorwarnung 25/25 ; arbzg-rendu | Lage, Wochenplan | D/A | HORS | « aus » exprès (propriétaire 17:23Z) ; attend le correctif « pause réelle » (s-wagons37b) |
| 46 | smart.kein_modell = ein | Coupe l'appel au modèle de langue de Josan. | P | smart-kein-modell.md | kein-modell, -netz-16 | assistant | — | HORS | décision nominative du propriétaire |
| 47 | rechnung.register_v5 = an | Registre des factures v5 (liste multiple, Storno). | — (express rech) | — | register-v5-browser 6/6 | Rechnung | A | FAIT (M4) | ALLUMÉE en prod (etat/M4 02:32Z, n°8) |
| 48 | planung:arbzg_nacht = an | Juge le travail de nuit (ArbZG). | — (38/39) | — | arbzg-nacht.rouge | Wochenplan | D | HORS | choix 4_wochen/kalendermonat + jeton App.jsx |
| 49 | unterkunft:meldung_status | Statut des signalements d'Unterkunft (T03 v2). | 38 (432590) | — | node 7270 | Unterkunft | A | HORS | jeton backup.js + 515 nav (répartition) |

## COMPTAGES L4 (lignes 50–53) — **REMPLACÉ par travail/M1.allumage/L4-COMPTAGES.sql (14.11 ~05:00Z ; la jointure rp.rolle = p.role ci-dessous était FAUSSE)** — ancien texte :, staging puis prod, lecture seule, comptes seulement (aucun nom)
Rôle du compte = `profiles.role` ; droits = `role_permissions (rolle, permission)`. Comptes actifs = `aktiv is not false`. M4 vérifie les noms de colonnes avant (même réserve que L4-e42_40).
```sql
-- l.50 material.ma_nicht_erhalten et l.51 kraftstoff.ma_doppel_lesen : comptes qui GAGNENT (les MA actifs)
select count(*) as ma_actifs from public.profiles p where p.aktiv is not false and p.role = 'mitarbeiter';
-- l.52 fuhrpark.rf2_archiv : d'abord la condition, puis qui peut archiver un véhicule
select value->>'schreib_zeile.fuhrpark' as schreib_zeile_fuhrpark, value->>'fuhrpark.rf2_archiv' as rf2 from public.app_config where key='read_from';
select p.role, count(*) from public.profiles p join public.role_permissions rp on rp.rolle = p.role and rp.permission = 'schreiben.fuhrpark'
 where p.aktiv is not false group by 1 order by 1;
-- l.53 geld_sicht.material : comptes qui PERDENT (lisent state:material sans material.miete_geld ni schreiben.material)
select p.role, count(*) as comptes from public.profiles p
 where p.aktiv is not false and p.role <> 'mitarbeiter'
   and not exists (select 1 from public.role_permissions rp where rp.rolle = p.role and rp.permission in ('material.miete_geld','schreiben.material'))
 group by 1 order by 1;
select public.geld_sicht_abgleichen();   -- attendu AVANT : "material": false, geaendert tout 0
```
Le résultat de l.53 va au propriétaire avec la phrase à demander : « geld_sicht.material : ces profils (n comptes) ne reçoivent plus les montants de location ; l'écran ne change pas. On allume ? »

## ALLUMÉES HORS PROGRAMME PAR M4 (14.11) : lohn:ohne_pause_schicht (01:33Z), material:ausgabe_ablage_foto (n°7), rechnung.register_v5 (n°8).

## INTERDITS D'ALLUMAGE (etat/M4 tour 23:55Z)
ui:zentrale_kopf, fuhrpark:fahrzeug_notiz_eng (l.38), josan.vorwarnen (l.45), rechnung.register_v5 (l.47 : ALLUMÉE par M4, prod n°8 02:03Z — n'est plus interdite). Plus smart.auftragsbuch_server (l.35, 3 gestes au 39). Avant chaque lot : relire cette liste ET le registre.

## CLÉS DE FICHE SANS CODE EN PROD — reconstruit (M4 6szn : la liste brute est perdue)
Méthode : toutes les clés citées dans le titre des 258 fiches docs/schalter de a/train38-1113 @08b744651f (215 clés) ; une clé est « sans code en prod » si elle n'apparaît ni comme chaîne dans src (hors __tests__), ni dans supabase/migrations de la prod @51b741141d. Résultat : **23**. Les 7 de l'audit qui ont leur code client en prod (4 lohn:*, anschlaege, material, verwaltung) sont DÉJÀ aux lignes 9–11 et 41–44.
| Clé | Code au 38 (fichiers src+mig) | Migration de la fiche | Suite |
|---|---|---|---|
| abschluss.durchfuehrung_pflicht | 2 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| abschluss.erzwungen_mit_notiz | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| abschluss.laufender_monat_zu | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| abwesenheit:aenderung_nach_genehmigung | 5 | 20261113432320 | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| anforderungen.antwort_vor_ort | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| anforderungen.austritt_filter | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| app_state.datei_waise_eng | 1 | 20261113431440 | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| app_state.fileindex_dispo_eng | 1 | 20261113432350 | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| bestaetigung.homonyme_getrennt | 0 | 20261111429510 | **NI PROD NI 38 → OUBLIÉ, au 39** (renuméroter par A.mig) |
| durchfuehrung.abschluss_pruefung | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| durchfuehrung.befehl_ueberschreibungen | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| durchfuehrung.haken_mit_grund | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| durchfuehrung.kontrolle_cadenas | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| durchfuehrung.masse_gesehen | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| durchfuehrung.wiederoeffnen_mit_grund | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| fuhrpark:bussgeld_abzug | 12 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| fuhrpark:fuehrerschein_tl_el | 1 | 20261113432600 | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| fuhrpark:schaden_jedes_fahrzeug | 3 | 20261113432330 | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| fuhrpark:schaden_nur_eigenes_fahrzeug | 1 | 20261027035900 | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| ketten.ja_an_ersatz | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| ketten.vorbereitet_nicht_laeuft | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| ma.psa_unterschrift_streng | 1 | aucune (client seul) | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
| rechte:verdienst_eigen_leer | 1 | 20261113432540 | au 38 : allumable APRÈS P38, une ligne au programme du 38 (fiche + 4 bis + contrôle visuel si écran) |
Bilan : 22 entrent avec la prod du 38 (je les classerai en lots quand le 38 sera gelé) ; 1 oubliée, bestaetigung.homonyme_getrennt (429510), à reprendre au 39.

## LOTS DU 38 (préparés 14.11 00:5xZ sur a/train38-1113 @772a87ee85 ; valables APRÈS la pose du 38, chacun rejoué sur la tête de prod)
Source : fiche docs/schalter/<clé>.md du 38 ; EIN lu dans la fiche ou ETAT-CIBLE.json. Toutes AUS par défaut. Règles inchangées : sonde AVANT (DÉJÀ), staging puis prod, err24, contrôle visuel 390/1440 clair/sombre si écran.
| Lot | Clé = EIN | Effet (une phrase) | Migration | Classe |
|---|---|---|---|---|
| **L38-A** gardes client, personne ne perd | durchfuehrung.abschluss_pruefung = an | « Kontrolle abschließen » suit la même garde que « Situation bestätigen » (pas avant la Schicht). | — | A/S |
| L38-A | durchfuehrung.haken_mit_grund = an | ✗→✓ demande un motif (règle A1-8). | — | A/S |
| L38-A | durchfuehrung.wiederoeffnen_mit_grund = an | « wieder öffnen » demande un motif, tracé au Verlauf. | — | A/S |
| L38-A | durchfuehrung.kontrolle_cadenas = an | Une Kontrolle abgeschlossen reste fermée aussi pour le dépôt (pas seulement l'écran). | — | S |
| L38-A | durchfuehrung.masse_gesehen = an | « Alle offenen bestätigen » ne réécrit plus un constat déjà tranché ; l'écran nomme ce qui change. | — | S |
| L38-A | abschluss.erzwungen_mit_notiz = an | Clôture forcée sans motif refusée au dépôt ; la re-clôture ne l'écrase plus. | — | S |
| L38-A | abschluss.laufender_monat_zu = an | Le dépôt refuse de fermer le mois en cours (l'écran le refusait déjà). | — | S |
| L38-A | anforderungen.antwort_vor_ort = an | « Für dich » et la carte du chat ferment l'Aushang par une vraie réponse. | — | A |
| L38-A | anforderungen.austritt_filter = an | Un salarié sorti (austritt) ne reçoit plus d'Anforderung. | — | A |
| L38-A | ketten.ja_an_ersatz = an | Changer de remplaçant efface les « oui » donnés pour l'ancien. | — | S |
| L38-A | ketten.vorbereitet_nicht_laeuft = an | Le Kompass ne dit plus « läuft » pour un dossier préparé et pas lancé. | — | A |
| L38-A | ma.psa_unterschrift_streng = an | « Meine Unterschriften » ne range plus une PSA par le nom seul (homonymes, entrées sans nom). | — | A |
| **L38-D** droits (phrase du propriétaire + comptage) | app_state.datei_waise_eng = ein | Un fichier MARQUÉ orphelin n'est plus lu par les 15 profils Dispo (≤ 13 fichiers mesurés). | 432750 | D |
| L38-D | app_state.fileindex_dispo_eng = ein | state:fileindex : chaque Dispo ne reçoit que les ids des fichiers qu'il peut lire. APRÈS datei_waise_eng. | 432770 | D |
| L38-D | fuhrpark:schaden_nur_eigenes_fahrzeug = an | Le MA ne peut plus écrire une panne sur un véhicule qui n'est pas le sien (RETRAIT). Avec schaden_jedes_fahrzeug. | 035900 (existante) | D |
| L38-D | fuhrpark:schaden_jedes_fahrzeug = an | Bouton « Schaden / Unfall melden » pour tout véhicule utilisé par le MA (droit DONNÉ, étroit). | 432330 | D (ajout) |
| L38-D | fuhrpark:fuehrerschein_tl_el = an | TL et EL : classe et validité du permis, sans numéro ni coûts (décision du propriétaire 12.11 16:00Z). | 432600 | D |
| L38-D | rechte:verdienst_eigen_leer = an | Le standard de sonder.verdienst_eigen devient vide (le MA ne voit plus son gain en € sans droit explicite). | 432540 (texte) | D |
| L38-D | durchfuehrung.befehl_ueberschreibungen = an | La commande durchfuehrungAbschliessen juge avec les surcharges des Stammdaten, comme l'écran. Peut donner OU retirer. | — | D |
| **L38-P** paie (preuve par personne + phrase) | abschluss.durchfuehrung_pflicht = an | Un constat de Durchführung ouvert empêche la clôture du mois (Lohn). | — | P |
| L38-P | abwesenheit:aenderung_nach_genehmigung = an | Raccourcir ou annuler un Urlaub déjà genehmigt (bouton + garde serveur). | 432320 | P |
| L38-P | fuhrpark:bussgeld_abzug = an | Bußgeld : le conducteur à l'heure des faits, et une retenue sur salaire PROPOSÉE. | — | P |
Bilan : 12 en L38-A (client seul, allumables en un lot après contrôle visuel), 7 en L38-D, 3 en L38-P. Plus les l.36–38 (déjà au programme ; l.38 INTERDIT). bestaetigung.homonyme_getrennt reste au 39.

## BANCS DE RENDU QUI MANQUENT → demandes
- **FAIT 19:44Z** : banc visuel `sicht-l2-browser.test.js` sur m1/rendu-37-1113 @da143c372a (prod 51b741141d + bancs) ; il réutilise les écrans de rendu-37 : 303 (l.11), 318 (l.10), 314 (l.21), 313/313-verbandbuch/324 (l.22, 27), 310 (l.14), 321 (l.30). Joué par nav37b (DEMANDE wusq). Un autre lot se passe par SICHT_NR / SICHT_SCHL.
- **Moi, ensuite** : écran pour la ligne 9 (Schwarzes Brett, vue msgs, teamleiter) et pour la ligne 15 (Kraftstoff-Dossier) ; puis 17 (chat) et 20 (NK).
- **Porteurs des fiches** (seulement si M4 me les nomme ; sinon je les écris moi-même) : 18–19 (lot B, M1/M2 lot-l), 23 et 30 (M2 zero-plansperre), 33 (M2.s-droits37), 39–44 (M3.app37 R4 : preuve de paie par personne, pas un banc d'écran).
- **nav37** : lignes 5, 6, 8 sur le monde --welt-cles @3a1e9e9dde (DEMANDE o50l en cours).

## CE QU'IL ME FAUT DE M4
1. ~~Liste des 26~~ : reconstruite ci-dessus (23 + les 7 de l'audit).
2. L'état actuel en prod des 9 clés de la ligne 12 et des 3 de L1 (allumées ou pas) : une seule sonde, par toi.
3. ~~Porteur W1~~ : M3.app37 (6szn).
