# C2-PROFILS-C (lot interne I110, compte 2) — les (C) d'I75 : lecteurs morts, clés lues nulle part, fiches sans clé, contrôle des gardes serveur

Écrit le 19.12.2026 sur `reprise/c2-annexe-profils-1219`, à la suite d'I75 (@62cfa0e3a4). **Documents et patchs seulement**, aucune suppression de code. Seul le champ **Profil** est traité. La paie (Lohn), les projets et les absences ne sont jamais ouverts : le filtre porte sur le **chemin**, avant toute lecture (`LOHN_PFAD`, comme `preuves-pruefen.mjs`).

**Déjà là (non refait)** : I61 @89d8b213f6 (patchs 01/02), I75 @62cfa0e3a4 (patchs 03/04, `ANNEXE-PROFILS-B.md`, `preuves.json`, sonde5). `preuves-pruefen.mjs` et `preuves.json` sont inchangés.

**Ajouté** :
- ce document ;
- `05-profils-serveur-stichprobe.patch` : 10 lignes **Profil**, tirées de la garde SQL ;
- `05-ohne-wirkung-vorschlag.patch` : 7 lignes **Profil** « ohne Wirkung » ou « kein Profil », **proposition** ;
- `05-generes.patch` : `offen-pose-n.json` régénéré, 17 manques « Profil » en moins ;
- `sonde/kette.mjs`, `sonde/erreichbar.mjs`, `sonde/tabelle.js`, `sonde/patch05.py`.

## Résultat en bref

| Liste d'I75 | Nombre | Ce que montre I110 |
|-------------|--------|--------------------|
| lecteur mort | 49 | **45 sont vivants** : la sonde ne suivait pas constante `*_SCHALTER` → fonction → importeur. 32 atteignent un écran, 13 s'exécutent au chargement d'un module (toute session). **3 vraiment morts**, **1 script seulement**. |
| lue nulle part (src) | 12 | 3 sont lues par une fonction edge, 2 sont des interrupteurs de **build**, 1 est lue dynamiquement (`kvs:` + domaine). **2 fiches portent une clé fausse**, 1 est lue dans `src/lib/woche.js` (**paie**, non ouvert → exclue). **3 sont sans effet**. |
| sans clé | 39 | **toutes du compte 1** (aucune fiche c2) : tableau « clé manquante / à qui » → besoins pour C1. Aucun patch de clé : il changerait l'index des fiches. |
| garde serveur seulement | 120 | 10 tirées (graine 110) : **7 concordent** avec la garde SQL, **2 fiches sont muettes** (Profil tiré du SQL), **1 est mal classée** (clé fausse `public.role_permissions` ; vrai interrupteur `VITE_RECHTE_RT_SITZUNG`, côté client). |

## Pourquoi « lecteur mort » était faux (défaut de la sonde, pas des fiches)

Le motif est presque toujours le même :

```
export const HF_GEWOHNHEIT_RUHIG_SCHALTER = "hotfix:gewohnheit_ruhig_1215";   // ← la sonde voit la clé ici
export function gewohnheitRuhigAn() { return schalterAn(HF_GEWOHNHEIT_RUHIG_SCHALTER) === true; }
```

La sonde s'arrêtait sur la constante de haut niveau (« oben_ohne_symbol » ou « kein_konsument »). Elle ne suivait pas l'étape constante → fonction du même fichier → importeur.

`sonde/kette.mjs` suit cette chaîne, symbole par symbole, jusqu'à 6 niveaux, sur les seuls fichiers atteignables depuis `src/main.jsx` (`sonde/erreichbar.mjs` : 4014 fichiers hors paie). Un fichier étranger ne compte que s'il **importe** le module qui définit le symbole.

Deux défauts ont été trouvés et corrigés en écrivant l'outil, et chacun suffisait à fabriquer des « morts » :
1. le chemin d'import était cherché dans un texte dont les chaînes étaient blanchies, donc jamais trouvé ;
2. sur une ligne à plusieurs instructions (`App.jsx:38`), le bloc retenu doit être celui qui contient la clé, pas le premier de la ligne.

Les appels `m.nom(…)` après un `import()` dynamique (`supabase.js:604`, `supabase.js:1070`) échappent à l'outil. Ils ont été vérifiés à la main et sont nommés dans le tableau.

**Conséquence pour le compte 1** : les 45 vivants ne sont **pas** « ohne Wirkung ». Ils retournent en (B). La borne haute est le point d'arrivée de la chaîne (colonne Preuve) : par exemple `App.jsx#Dispo` = profils Büro, `MaPlan.jsx` = Mitarbeiter, démarrage = toute session. Aucune ligne Profil n'est proposée pour eux dans ce lot : il faut d'abord trancher les gardes sur la chaîne, comme pour les autres (B).

## 1. « lecteur mort » (49) — liste exacte

Lecteur = la ligne où la clé apparaît (sonde1). « vivant — démarrage » = la chaîne finit dans une instruction de haut niveau, exécutée au chargement du module.

| # | Clé | Fiche | Lecteur (fichier:ligne) | Verdict | Preuve |
|---|-----|-------|-------------------------|---------|--------|
| 1 | `app:fix_tranche1_1208` | `app-fix-tranche1-1208.md` | `legacy/App.jsx:38` | vivant — écran | atteint `legacy/App.jsx:1349#App` ; chaîne : legacy/App.jsx:38#tranche1Fix → legacy/App.jsx:1349#App |
| 2 | `auth:passwort_zehn` | `auth-passwort-zehn.md` | `legacy/App.jsx:129` | vivant — écran | atteint `legacy/App.jsx:3602#PasswordModal` ; chaîne : legacy/App.jsx:129#PASSWORT_MIN → legacy/App.jsx:3602#PasswordModal |
| 3 | `bestaetigung:woche_ablehnung_kommend` | `bestaetigung-woche-ablehnung.md` | `modules/bestaetigung/repository.js:363` | vivant — écran | atteint `legacy/App.jsx:7641#PlanEdit` ; chaîne : modules/bestaetigung/repository.js:363#WOCHE_ABLEHNUNG_KOMMEND → modules/bestaetigung/repository.js:364#wocheAblehnungNurKommend → modules/bestaetigung/repository.js:857#_rueckRepositoryRoh → modules/bestaetigung/repository.js:1087#rueckRepository → legacy/App.jsx:7641#PlanEdit |
| 4 | `concept:ablaeufe_v2_1216` | `concept-ablaeufe-v2-1216.md` | `modules/planspiel1215/host/schalter.js:25` | vivant — écran (hôte Planspiel) | atteint `modules/planspiel1215/host/appDaten.jsx:44#appDatenLaden` ; chaîne : modules/planspiel1215/host/schalter.js:25#ABLAEUFE_V2_SCHALTER → modules/planspiel1215/host/schalter.js:29#ablaeufeV2An → modules/planspiel1215/host/quellenLeser.js:154#quellenFuer → modules/planspiel1215/host/leser.js:40#alleLesen → modules/planspiel1215/host/appDaten.jsx:44#appDatenLaden |
| 5 | `datencenter:zeiger_zeile_1123` | `datencenter-zeiger-zeile-1123.md` | `modules/datencenter/components/DatencenterSituationen.jsx:33` | vivant — écran | atteint `modules/datencenter/components/DatencenterSituationen.jsx:145#DatencenterSituationen` ; chaîne : modules/datencenter/components/DatencenterSituationen.jsx:33#zeigerZeileAn → modules/datencenter/components/DatencenterSituationen.jsx:145#DatencenterSituationen |
| 6 | `dispo:import_namen` | `dispo-import-alias-aus-daten.md` | `lib/dispo/wocheErsetzenPlan.js:396, lib/dispo/wocheErsetzenPlan.js:410` | script seulement | `namenTabellenAusZeilen` n'est appelé que par `scripts/dispo/woche-ersetzen.mjs:416` et `scripts/dispo/woche-ersetzen-tabellen.mjs:270` (CLI d'import) ; aucun écran |
| 7 | `dokumente:archiv_nachholen` | `dokumente-archiv-nachholen.md` | `lib/dokument/versionenArchiv.js:276` | vivant — écran | atteint `legacy/App.jsx:1379#App` ; chaîne : lib/dokument/versionenArchiv.js:276#versionArchivieren → lib/dokument/ablage.js:535#vorgaengerAuslagern → lib/dokument/ablage.js:713#_ablageRoh → lib/dokument/ablage.js:2399#dokumentAblage → legacy/App.jsx:1379#App |
| 8 | `ecrire:direkt_part` | `ecrire-direkt-part.md` | `supabase.js:1204` | vivant — démarrage | exécuté au chargement du module `supabase.js:1200` ; chaîne : supabase.js:1204#direktPartAn → supabase.js:1200#<oben:ExpressionStatement> |
| 9 | `fix:leser_akteur_1218` | `fix-leser-akteur-1218.md` | `lib/vernetzung/leserRpc.js:35` | vivant — démarrage | exécuté au chargement du module `lib/vernetzung/leserRpc.js:11` ; chaîne : lib/vernetzung/leserRpc.js:35#AKTEUR_WARTEN_SCHALTER → lib/vernetzung/leserRpc.js:47#ECHT → lib/vernetzung/leserRpc.js:48#quellen → lib/vernetzung/leserRpc.js:67#leserAufruf → lib/vernetzung/leserRpc.js:11#<oben:ExpressionStatement> |
| 10 | `hotfix:einsatz_ruhig_1215` | `hotfix-einsatz-ruhig-1215.md` | `lib/hotfixEinsatzRuhig1215.js:18` | vivant — écran | atteint `modules/zwillingRegler/verhalten/AppZwilling.jsx:61#PlanInnen` ; chaîne : lib/hotfixEinsatzRuhig1215.js:18#HF_EINSATZ_RUHIG_SCHALTER → lib/hotfixEinsatzRuhig1215.js:22#einsatzRuhigAn → modules/zwillingRegler/verhalten/AppZwilling.jsx:61#PlanInnen |
| 11 | `hotfix:gewohnheit_ruhig_1215` | `hotfix-gewohnheit-ruhig-1215.md` | `lib/hotfixGewohnheitRuhig1215.js:17` | vivant — écran | atteint `modules/zwillingRegler/verhalten/AppZwilling.jsx:116#PlanAuffaelligInnen` ; chaîne : lib/hotfixGewohnheitRuhig1215.js:17#HF_GEWOHNHEIT_RUHIG_SCHALTER → lib/hotfixGewohnheitRuhig1215.js:22#gewohnheitRuhigAn → modules/zwillingRegler/verhalten/AppZwilling.jsx:116#PlanAuffaelligInnen |
| 12 | `hotfix:telefon_premium_1215` | `hotfix-telefon-premium-1215.md` | `modules/telPremium/schalter.js:13` | vivant — démarrage | exécuté au chargement du module `modules/telPremium/index.js:13` ; chaîne : modules/telPremium/schalter.js:13#TEL_PREMIUM_SCHALTER → modules/telPremium/schalter.js:18#telPremiumAn → modules/telPremium/schalter.js:26#telPremiumAnwenden → modules/telPremium/schalter.js:37#telPremiumStarten → modules/telPremium/index.js:13#<oben:ExpressionStatement> |
| 13 | `hotfix:wochenplan_karten_1215` | `hotfix-wochenplan-karten-1215.md` | `lib/hotfixWochenplanKarten1215.js:12` | vivant — écran | atteint `modules/zwillingRegler/verhalten/AppZwilling.jsx:123#PlanZwilling` ; chaîne : lib/hotfixWochenplanKarten1215.js:12#HF_WOCHENPLAN_KARTEN_SCHALTER → lib/hotfixWochenplanKarten1215.js:16#wochenplanKartenAn → modules/zwillingRegler/verhalten/AppZwilling.jsx:123#PlanZwilling |
| 14 | `koordination:bericht_kennzahlen` | `koordination-bericht-kennzahlen.md` | `modules/koordination/kachelKennzahlen.js:25` | vivant — écran | atteint `modules/todo/components/TodoEcke.jsx:109#BerichtBox` ; chaîne : modules/koordination/kachelKennzahlen.js:25#BERICHT_KENNZAHLEN_SCHALTER → modules/koordination/kachelKennzahlen.js:29#berichtKennzahlenAn → modules/todo/components/TodoEcke.jsx:109#BerichtBox |
| 15 | `kraftstoff:anfrage_glocke_weg_1121` | `kraftstoff-anfrage-glocke-weg-1121.md` | `modules/kraftstoff/repository.js:3863` | vivant — écran | atteint `legacy/App.jsx:6552#WochenboardGrid` ; chaîne : modules/kraftstoff/repository.js:3863#KS_ANFRAGE_GLOCKE_WEG_SCHALTER → modules/kraftstoff/repository.js:3863#ksAnfrageGlockeWegAn → modules/kraftstoff/repository.js:3863#ksAnfrageGlockeWeg → modules/kraftstoff/repository.js:1354#kv → legacy/App.jsx:6552#WochenboardGrid |
| 16 | `lesen:fehler_gnade` | `lesen-fehler-gnade.md` | `lib/leseFehler.js:115` | vivant — démarrage | exécuté au chargement du module `lib/leseFehlerGnade.js:18` ; chaîne : lib/leseFehler.js:115#GNADE_SCHALTER → lib/leseFehlerGnade.js:17#gnadeSchalterAn → lib/leseFehlerGnade.js:18#<oben:ExpressionStatement> |
| 17 | `lesen:spiegel_konto_marke` | `lesen-spiegel-konto-marke.md` | `AuthGate.jsx:36` | vivant — écran | atteint `AuthGate.jsx:36#spiegelKontoPruefen` ; chaîne : AuthGate.jsx:36#SPIEGEL_KONTO_SCHALTER → AuthGate.jsx:36#spiegelKontoPruefen |
| 18 | `lesen:team_buendel` | `lesen-team-buendel.md` | `modules/dispoteam/teamBuendel.js:26` | vivant — démarrage | exécuté au chargement du module `modules/dispoteam/kommServer.js:17` ; chaîne : modules/dispoteam/teamBuendel.js:26#BUENDEL_SCHALTER → modules/dispoteam/teamBuendel.js:151#teamBuendelEinbauen → modules/dispoteam/kommServer.js:17#<oben:IfStatement> |
| 19 | `lies_zeile:zeile_fehlt_1122` | `lies-zeile-zeile-fehlt-1122.md` | `lib/liesZeileBlobAus.js:24` | vivant — démarrage | `zeilenLesenUmhuellen` est installé par `src/supabase.js:1070` (`import("./lib/liesZeile.js").then((m) => … m.zeilenLesenUmhuellen(…))`) : toute session ; l'outil ne suit pas `m.nom` |
| 20 | `material:entwurf_veraltet_pruefen` | `material-entwurf-veraltet-pruefen.md` | `modules/material/entwurfVeraltet.js:13` | vivant — démarrage | exécuté au chargement du module `modules/material/repository.js:3537` ; chaîne : modules/material/entwurfVeraltet.js:13#ENTWURF_VERALTET_SCHALTER → modules/material/entwurfVeraltet.js:16#entwurfVeraltetPruefen → modules/material/entwurfVeraltet.js:22#entwurfVeraltet → modules/material/repository.js:3387#_mieteTor → modules/material/repository.js:3537#<oben:ExpressionStatement> |
| 21 | `material:miete_formular_zeigen` | `material-miete-formular-zeigen.md` | `modules/material/mieteFormularZeigen.js:15` | vivant — écran | atteint `modules/material/components/MaterialMiete.jsx:67#MaterialMiete` ; chaîne : modules/material/mieteFormularZeigen.js:15#MIETE_FORMULAR_ZEIGEN_SCHALTER → modules/material/mieteFormularZeigen.js:18#mieteFormularZeigenAn → modules/material/mieteFormularZeigen.js:22#mieteFormularZeigen → modules/material/components/MaterialMiete.jsx:67#MaterialMiete |
| 22 | `material:miete_menge_spalte` | `material-miete-menge-spalte.md` | `modules/material/mieteMengeSpalte.js:12` | vivant — écran | atteint `modules/material/components/MaterialMiete.jsx:52#MaterialMiete` ; chaîne : modules/material/mieteMengeSpalte.js:12#MIETE_MENGE_SPALTE_SCHALTER → modules/material/mieteMengeSpalte.js:15#mieteMengeSpalteAn → modules/material/components/MaterialMiete.jsx:52#MaterialMiete |
| 23 | `material:stueck_familien` | `material-stueck-familien.md` | `modules/material/stueckJuge.js:21` | vivant — démarrage | exécuté au chargement du module `modules/material/stueckJuge.js:28` ; chaîne : modules/material/stueckJuge.js:21#STUECK_FAMILIEN_SCHALTER → modules/material/stueckJuge.js:25#stueckJugeAn → modules/material/stueckJuge.js:28#<oben:ExpressionStatement> |
| 24 | `netz:signal_einmal_kanaele_1204` | `netz-signal-einmal-kanaele-1204.md` | `lib/zwilling/signalEinmal.js:340` | vivant — écran | atteint `modules/tagesbericht/components/WochenVorrat.jsx:30#wochenvorrat` ; chaîne : lib/zwilling/signalEinmal.js:340#SIGNAL_EINMAL_KANAELE_SCHALTER → lib/zwilling/signalEinmal.js:342#kanaeleAn → lib/zwilling/signalEinmal.js:420#einmalAufgabeZu → modules/tagesbericht/components/WochenVorrat.jsx:30#wochenvorrat |
| 25 | `nk:keine_doppel_massnahme` | `nk-keine-doppel-massnahme.md` | `lib/audit/nichtkonformitaeten.js:59` | vivant — écran | atteint `modules/koordination/components/GfAbteilungLeiste.jsx:60#GfAbteilungLeisteInnen` ; chaîne : lib/audit/nichtkonformitaeten.js:59#NK_KEINE_DOPPEL_SCHALTER → lib/audit/nichtkonformitaeten.js:59#nkKeineDoppel → lib/audit/nichtkonformitaeten.js:704#_nkRoh → lib/audit/nichtkonformitaeten.js:1127#nichtkonformitaetenRepository → modules/koordination/components/GfAbteilungLeiste.jsx:60#GfAbteilungLeisteInnen |
| 26 | `notation:abzug_nach_grund` | `notation-abzug-nach-grund.md` | `modules/durchfuehrung/repository.js:44` | vivant — écran | atteint `modules/ma/MaPlan.jsx:586#MaPlan` ; chaîne : modules/durchfuehrung/repository.js:44#ABZUG_NACH_GRUND_SCHALTER → modules/durchfuehrung/repository.js:44#abzugNachGrundAn → modules/durchfuehrung/repository.js:426#_durchfuehrungRepositoryRoh → modules/durchfuehrung/repository.js:627#durchfuehrungRepository → modules/zeitbefund/repository.js:663#_roh |
| 27 | `notation:relecture_attendue` | `notation-relecture-attendue.md` | `modules/notation/hooks.js:8` | vivant — écran | atteint `legacy/App.jsx:3993#Dispo` ; chaîne : modules/notation/hooks.js:8#RELECTURE_SCHALTER → modules/notation/hooks.js:30#useNotation → legacy/App.jsx:3993#Dispo |
| 28 | `perf:ma_heute_wartet` | `perf-ma-heute-wartet.md` | `lib/maStartPlan.js:138` | vivant — écran | atteint `AuthGate.jsx:619#AuthGate` ; chaîne : lib/maStartPlan.js:138#MA_HEUTE_SCHALTER → lib/maStartVorladen.js:51#maStartVorladen → AuthGate.jsx:619#AuthGate |
| 29 | `perf:ma_katalog_marke_sofort` | `perf-ma-katalog-marke-sofort.md` | `lib/dokument/maKatalogSeit.js:98` | vivant — écran | `maDokumenteLesen` appelé dans `src/legacy/App.jsx:19585` (partie MA d'App) |
| 30 | `planspiel:ablauf_innen_1218` | `planspiel-ablauf-innen-1218.md` | `modules/planspiel1215/lesen/innen/ablauf.js:24, modules/planspiel1215/liste/stadt.js:7` | mort | `lesen/innen/ablauf.js` et `liste/stadt.js` n'ont aucun importeur atteignable depuis `src/main.jsx` (seuls `_kw.js` les nomme, en commentaire) |
| 31 | `planspiel:autopilot_netz_1217` | `planspiel-autopilot-netz-1217.md` | `modules/planspiel1215/host/gestenBruecke.js:225` | vivant — écran (hôte Planspiel) | atteint `modules/planspiel1215/host/appDaten.jsx:43#appDatenLaden` ; chaîne : modules/planspiel1215/host/gestenBruecke.js:225#AUTOPILOT_NETZ_SCHALTER → modules/planspiel1215/host/gestenBruecke.js:226#autopilotNetzAn → modules/planspiel1215/host/appDaten.jsx:43#appDatenLaden |
| 32 | `planspiel:baustellen_1218` | `planspiel-baustellen-1218.md` | `modules/planspiel1215/host/schalter.js:99` | vivant — écran (hôte Planspiel) | atteint `modules/planspiel1215/host/appDaten.jsx:53#appDatenLaden` ; chaîne : modules/planspiel1215/host/schalter.js:99#BAUSTELLEN_SCHALTER → modules/planspiel1215/host/schalter.js:102#baustellenAn → modules/planspiel1215/host/appDaten.jsx:53#appDatenLaden |
| 33 | `planspiel:innen_ansicht_1218` | `planspiel-innen-ansicht-1218.md` | `modules/planspiel1215/host/innen.js:34, modules/planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx:27` | vivant — écran (hôte Planspiel) | atteint `modules/planspiel1215/host/appDaten.jsx:123#appDatenLaden` ; chaîne : modules/planspiel1215/host/innen.js:34#INNEN_MOTOR_SCHALTER → modules/planspiel1215/host/innen.js:36#innenMotorAn → modules/planspiel1215/host/appDaten.jsx:123#appDatenLaden |
| 34 | `planspiel:liste_1218` | `planspiel-liste-1218.md` | `modules/planspiel1215/liste/tor.js:6` | mort | `liste/tor.js` ← `liste/PlanspielListe.jsx` ← `liste/schicht.js`, qui n'a aucun importeur (nommé seulement en commentaire, `PlanspielListe.jsx:35`) |
| 35 | `planspiel:pupitre_stopp_1217` | `planspiel-pupitre-stopp-1217.md` | `modules/planspiel1215/host/schalter.js:75` | vivant — écran (hôte Planspiel) | atteint `modules/planspiel1215/host/pupitre/Pupitre.jsx:109#Pupitre` ; chaîne : modules/planspiel1215/host/schalter.js:75#PUPITRE_STOPP_SCHALTER → modules/planspiel1215/host/schalter.js:78#pupitreStoppAn → modules/planspiel1215/host/pupitre/Pupitre.jsx:109#Pupitre |
| 36 | `planspiel:soll_gesten_1217` | `planspiel-soll-gesten-1217.md` | `modules/planspiel1215/host/gestenBruecke.js:153` | vivant — écran (hôte Planspiel) | atteint `modules/planspiel1215/host/appDaten.jsx:98#appDatenLaden` ; chaîne : modules/planspiel1215/host/gestenBruecke.js:153#SOLL_GESTEN_SCHALTER → modules/planspiel1215/host/gestenBruecke.js:154#sollGestenAn → modules/planspiel1215/host/appDaten.jsx:98#appDatenLaden |
| 37 | `planung:index_vereinigen_1206` | `planung-index-vereinigen-1206.md` | `data/repositories/planung.js:2252` | vivant — démarrage | exécuté au chargement du module `data/repositories/planung.js:2257` ; chaîne : data/repositories/planung.js:2252#PLAN_INDEX_VEREINIGEN_SCHALTER → data/repositories/planung.js:2253#planIndexVereinigenAn → data/repositories/planung.js:2257#<oben:BlockStatement> |
| 38 | `pwa:update_pruefung_bfcache_1206` | `pwa-update-pruefung-bfcache-1206.md` | `modules/pwa/bfcachePruefung.js:27` | vivant — démarrage | exécuté au chargement du module `main.jsx:136` ; chaîne : modules/pwa/bfcachePruefung.js:27#PWA_BFCACHE_SCHALTER → main.jsx:136#<oben:IfStatement> |
| 39 | `qm:erklaerung_glocke_faellt_1121` | `qm-erklaerung-glocke-faellt-1121.md` | `lib/audit/nichtkonformitaeten.js:59` | vivant — écran | atteint `modules/koordination/components/GfAbteilungLeiste.jsx:60#GfAbteilungLeisteInnen` ; chaîne : lib/audit/nichtkonformitaeten.js:59#NK_ERKLAERUNG_GLOCKE_SCHALTER → lib/audit/nichtkonformitaeten.js:59#nkErklaerungGlockeAn → lib/audit/nichtkonformitaeten.js:59#nkErklaerungGlockeWeg → lib/audit/nichtkonformitaeten.js:983#_nkRoh → lib/audit/nichtkonformitaeten.js:1127#nichtkonformitaetenRepository → modules/koordination/components/GfAbteilungLeiste.jsx:60#GfAbteilungLeisteInnen |
| 40 | `qm:nk_eigene_glocke` | `qm-nk-eigene-glocke.md` | `lib/audit/nichtkonformitaeten.js:59` | vivant — écran | atteint `modules/koordination/components/GfAbteilungLeiste.jsx:60#GfAbteilungLeisteInnen` ; chaîne : lib/audit/nichtkonformitaeten.js:59#NK_EIGENE_GLOCKE_SCHALTER → lib/audit/nichtkonformitaeten.js:59#nkEigeneGlocke → lib/audit/nichtkonformitaeten.js:609#_nkRoh → lib/audit/nichtkonformitaeten.js:1127#nichtkonformitaetenRepository → modules/koordination/components/GfAbteilungLeiste.jsx:60#GfAbteilungLeisteInnen |
| 41 | `rechte:rt_wieder_lesen_1204` | `rechte-rt-wieder-lesen-1204.md` | `lib/rechteRtWiederLesen.js:20` | vivant — démarrage | `starteRechte` appelé par `src/supabase.js:604` (`m.starteRechte(supabase)`, import dynamique) : toute session |
| 42 | `statistik:datum_klartext` | `statistik-datum-klartext.md` | `modules/statistik/repository.js:25` | vivant — écran | atteint `legacy/App.jsx:6552#WochenboardGrid` ; chaîne : modules/statistik/repository.js:25#DATUM_KLARTEXT_SCHALTER → modules/statistik/repository.js:25#datumKlartextAn → modules/statistik/repository.js:25#datumKlartext → modules/statistik/repository.js:479#kv → legacy/App.jsx:6552#WochenboardGrid |
| 43 | `statistik:perioden_berlin_1122` | `statistik-perioden-berlin-1122.md` | `modules/statistik/logic.js:113` | vivant — écran | atteint `modules/statistik/components/StatistikBereich.jsx:166#fuelWochenImZeitraum` ; chaîne : modules/statistik/logic.js:113#PERIODEN_BERLIN_1122_SCHALTER → modules/statistik/logic.js:113#perioden1122An → modules/statistik/logic.js:113#periodenBerlinAn → modules/statistik/logic.js:113#periodenDatum |
| 44 | `statistik.entscheidung_frist_pflicht` | `statistik-entscheidung-frist-pflicht.md` | `modules/statistik/wirtschaft.js:367` | vivant — écran | atteint `modules/statistik/components/WirtschaftCockpit.jsx:812#BaustellenDetail` ; chaîne : modules/statistik/wirtschaft.js:367#ENTSCHEIDUNG_FRIST_PFLICHT_SCHALTER → modules/statistik/wirtschaft.js:367#entscheidungFristPflichtAn → modules/statistik/wirtschaft.js:365#entscheidungFehler |
| 45 | `statistik.perioden_berlin_tag` | `statistik-perioden-berlin-tag.md` | `modules/statistik/logic.js:113` | vivant — écran | atteint `modules/kraftstoff/components/MitAutoRecap.jsx:164#MitAutoRecap` ; chaîne : modules/statistik/logic.js:113#PERIODEN_BERLIN_TAG_SCHALTER → modules/statistik/logic.js:113#periodenBerlinAn → modules/statistik/logic.js:113#periodenDatum → modules/statistik/logic.js:117#periodenKeyRoh |
| 46 | `ui:iphone17_1208` | `ui-iphone17-1208.md` | `lib/iphone17.js:26` | vivant — démarrage | exécuté au chargement du module `lib/iphone17Start.js:16` ; chaîne : lib/iphone17.js:26#IPHONE17_SCHALTER → lib/iphone17.js:34#iphone17An → lib/iphone17.js:160#iphone17Einsetzen → lib/iphone17Start.js:16#<oben:IfStatement> |
| 47 | `ui:responsive_gesamt_fein` | `ui-responsive-gesamt-fein.md` | `styles/responsiveGesamtSchalter.js:45` | vivant — démarrage | exécuté au chargement du module `styles/responsiveGesamtStart.js:30` ; chaîne : styles/responsiveGesamtSchalter.js:45#FEIN_SCHALTER → styles/responsiveGesamtSchalter.js:48#feinAn → styles/responsiveGesamtSchalter.js:37#responsiveGesamtEinsetzen → styles/responsiveGesamtStart.js:30#<oben:IfStatement> |
| 48 | `zwilling:verteilung_1204` | `zwilling-verteilung-1204.md` | `modules/tagesbericht/zwillingVerteilung.js:19` | mort | `verteilungAn`/`verteilungHier` de `tagesbericht/zwillingVerteilung.js` n'ont aucun appelant ; tous les `verteilungAn` importés viennent de `zwillingRegler/stand.js` (autre clé, `zwilling:katalog_verteilung_1213`) |
| 49 | `zwilling:verteilung_sofort_1213` | `zwilling-verteilung-sofort-1213.md` | `modules/zwillingRegler/laden.js:47` | vivant — écran | atteint `legacy/App.jsx:4037#Dispo` ; chaîne : modules/zwillingRegler/laden.js:47#SOFORT_SCHALTER → modules/zwillingRegler/laden.js:49#sofortAn → modules/zwillingRegler/laden.js:53#stempelPruefen → modules/tagesbericht/schalter.js:415#useTagesberichtSchalter → legacy/App.jsx:4037#Dispo |

**Les 4 sans effet dans l'app** (ligne Profil proposée par `05-ohne-wirkung-vorschlag.patch`) : `planspiel:ablauf_innen_1218`, `planspiel:liste_1218`, `zwilling:verteilung_1204` (« ohne Wirkung ») ; `dispo:import_namen` (« kein Profil — nur Betriebs-Skript »). **À décider par le compte 1** : marquer la fiche, ou retirer la clé du plan. Aucun code n'est supprimé.

## 2. « clé lue nulle part (src) » (12)

Recherche sur `src`, `supabase` (migrations et fonctions edge) et `scripts`, sans les bancs ni les chemins de paie.

| # | Clé | Fiche | Où elle est lue | Verdict |
|---|-----|-------|-----------------|---------|
| 1 | `admin.passwort_nur_rechte` | `admin-passwort-nur-rechte.md` | `supabase/functions/admin-accounts/index.ts:295` (`PASSWORT_SCHALTER`) | **lue par une fonction edge** : classe « serveur », garde de l'edge (pas de SQL) |
| 2 | `notify:id_stabil` | `notify-id-stabil.md` | `supabase/functions/notify/index.ts:532` | **edge** |
| 3 | `notify.ohne_recht_nur_eigene` | `notify-ohne-recht-nur-eigene.md` | `supabase/functions/notify/index.ts:241` | **edge** |
| 4 | `perf:huelle_leitstand_1123` | `perf-huelle-leitstand-1123.md` | `scripts/lib/chunk-plan.mjs:36` | **interrupteur de build** : aucun profil, découpage du paquet |
| 5 | `perf:vendor_export_1216` | `perf-vendor-export-1216.md` | `scripts/lib/chunk-plan.mjs:150` | **interrupteur de build** |
| 6 | `kvs:dispomsgs` | `kvs-dispomsgs.md` | dynamique : `src/data/kvLeseQuellen.js:23` (`LESE_PRAEFIX = "kvs:"`) + domaine `src/modules/chat/postAufbewahrung.js:43` (`"dispomsgs"`) | **lue** (clé composée) → (B) : la lecture de `state:dispomsgs` est celle de la poste interne |
| 7 | `plan.woche_archivieren` | `plan-woche-archivieren.md` | aucune ; le code lit **`planung:woche_archivieren`** (`supabase/migrations/20261112402100_t21_plan_woche_archivieren.sql:13`, `src/lib/gesperrteSchalter.js:19`, `supabase/functions/konfig/index.ts:69`) | **clé fausse dans la fiche**. `pruefen --check` liste d'ailleurs `planung:woche_archivieren` en « Schlüssel ohne Fiche ». À corriger par C1 : la fiche doit nommer `planung:woche_archivieren` |
| 8 | `autopilot:planung_1214` | `autopilot-planung-1214.md` | la fiche dit elle-même (titre) que la clé s'appelle **`autopilot:plan_1214`**. Elle est lue dynamiquement : `src/lib/autopilot/autopilot.js:14` (`` `autopilot:${domaene}_1214` ``) | **fichier de fiche mal nommé** (le slug donne l'ancienne clé) → (B), écrans Planung |
| 9 | `ics:alt_uid_bereinigung_1122` | `ics-alt-uid-bereinigung-1122.md` | selon la fiche : `src/lib/woche.js` (`buildICSWecker`) | **EXCLUE — fichier de paie**, non ouvert. Lohn/Projekte : manuell, auf Wunsch des Chefs |
| 10 | `bestaetigung.homonyme_getrennt` | `bestaetigung-homonyme-getrennt.md` | aucune ; la fiche : « PROPOSITION, NON POSÉE » | **sans effet** → patch 05 « ohne Wirkung » |
| 11 | `statistik.quartal_sprung` | `statistik-quartal-sprung.md` | aucune ; le lecteur `quartalSprungAn` que la fiche situe dans `App.jsx` n'existe plus | **lecteur disparu** → patch 05 « ohne Wirkung » (ou remettre le lecteur : C1) |
| 12 | `ma:status_ehrlich` | `ma-status-ehrlich.md` | commentaire seulement (`src/modules/maDesign2/plan/planGesten.js:91`) ; aucune migration | **sans effet** → patch 05 « ohne Wirkung » (ou livrer le lecteur : C1) |

## 3. « sans clé » (39) — la clé qui manque, et à qui

**Propriétaire** : la fiche qui a créé le fichier, d'après `git log --diff-filter=A`. Les 39 viennent toutes de lots du compte 1 (M2, M3, M6, M8, M9, M12, ASM, lots L/D/F/G…). **Aucune fiche c2** : il n'y a donc pas de patch §2bis, tout part en besoins C1.

**Cause commune** : `pruefen.mjs` ne reconnaît une clé que si elle a la forme `KEY = /^[a-z][a-z0-9_]*[:.][a-z0-9_.:]+$/` et se trouve dans les 12 premières lignes. Une clé « plate » (`read_from["berliner_tag"]`), une majuscule, un tiret ou un `VITE_*` n'est pas vue.

**Pas de patch de clé ici**, par choix : ajouter une clé en tête change `fichenIndex.json` (épinglé, régénéré seulement par son script). C'est au compte 1 de décider.
- soit élargir `KEY` dans `pruefen.mjs` ;
- soit écrire une clé canonique dans la fiche.

| # | Fiche | Clé (telle que le code la lit) | Pourquoi « sans clé » | Propriétaire | Besoin C1 |
|---|-------|-------------------------------|-----------------------|--------------|-----------|
| 1 | `berliner-tag.md` | `berliner_tag` | clé plate (ni `:` ni `.`) | C1 (q-waechter F-S4) | reconnaître les clés plates |
| 2 | `chat-nebendaten.md` | `chat_nebendaten` | plate | C1 (rev-chat) | idem |
| 3 | `datei-kopf.md` | `datei_kopf` | plate | C1 (Lot F) | idem |
| 4 | `eigen-lesen-viele.md` | `eigen_lesen_viele` | plate | C1 (Lot F) | idem |
| 5 | `eigen-zeile.md` | `eigen_zeile` | plate | C1 (sans collision) | idem |
| 6 | `fahrgemeinschaft-register-recht.md` | `fahrgemeinschaft_register_recht` | plate | C1 (ASM t41) | idem |
| 7 | `kasten-kraftstoff-betrag.md` | `kasten_kraftstoff_betrag` | plate | C1 (train 32) | idem |
| 8 | `ma_wochen_index.md` | `ma_wochen_index` | plate | C1 (M2 b1) | idem |
| 9 | `material-inventarfeld-recht.md` | `material_inventarfeld_recht` | plate | C1 (ASM t41) | idem |
| 10 | `material-tagesnachricht-schreibrecht.md` | `material_tagesnachricht_schreibrecht` | plate | C1 (train 32) | idem |
| 11 | `nummern-server.md` | `nummern_server` | plate | C1 (lot G) | idem (la fiche cite aussi une clé de paie : la ligne Profil reste manuelle) |
| 12 | `offline-sensibel.md` | `offline_sensibel` | plate | C1 (lot G) | idem |
| 13 | `schreib-ohne-lesen.md` | `schreib_ohne_lesen` | plate | C1 (lot G) | idem |
| 14 | `schreib-quittung.md` | `schreib_quittung` | plate, fiche de préparation | C1 (M6) | idem |
| 15 | `boot-auto-neu-laden.md` | `boot_auto_neu_laden` | plate (`v2:boot_auto_neu_laden`, ligne 29, est la clé de stockage local, pas l'interrupteur) | C1 (M6.DIAG) | idem |
| 16 | `start_wache_netz_tot.md` | `start_wache_netz_tot` | plate | C1 (ASM-40) | idem |
| 17 | `tuer-nachtschicht-ende.md` | `tuer_nachtschicht_ende` | plate | C1 (M2) | idem |
| 18 | `rechte-nur-aktives-profil.md` | `rechte_nur_aktives_profil` | plate, préparation | C1 (M6) | idem |
| 19 | `gate-sweep-refus-am-zustand-1122.md` | `gate-sweep:refus_am_zustand_1122` | tiret dans le préfixe | C1 (M8) | admettre `-` dans `KEY` |
| 20 | `pflichten-audit-fix-modA-1208.md` | `pflichten:audit_fix_modA_1208` | majuscule `A` | C1 (M3) | admettre les majuscules, ou renommer la clé (geste serveur) |
| 21 | `assets-ohne-luecke.md` | `ASSETS_OHNE_LUECKE` (wrangler) | interrupteur de déploiement | C1 (M6.DIAG) | catégorie « Build/Deploy » : Profil = alle |
| 22 | `duplikat-nach-speichern.md` | `VITE_DUPLIKAT_NACH_SPEICHERN` | variable de build | C1 (M6) | idem |
| 23 | `rechte-ma-eigene.md` | `VITE_RECHTE_MA_EIGENE` | build | C1 (l-revue-c) | idem |
| 24 | `vertrag-komma.md` | `VITE_VERTRAG_KOMMA` | build | C1 (l-revue-d) | idem |
| 25 | `c15-e19-01-chat-abteilung-schreiben.md` | porte `e19_01` (table `app_state_c15_schalter`, colonne `tuer`) | pas une clé `read_from` | C1 (DIAG) | forme de clé pour les portes C15 (ex. `c15:e19_01`), décision C1 |
| 26 | `konto-gueltig.md` | porte `e42_40` (`supabase/migrations/20261111424000_m2_droits_konto_gueltig.sql:30`) | idem | C1 (m2/s-droits) | idem |
| 27 | `spiegel-nur-trigger.md` | porte `e42_42` | idem | C1 (m2/s-droits) | idem |
| 28 | `feld-merge.md` | famille `feld_merge.<domäne>` | gabarit, pas une clé | C1 (LOT D) | fiche de famille : lister les domaines, ou les exempter |
| 29 | `umzug-kern.md` | famille `schreib_zeile.<domäne>` | gabarit | C1 (K1-UMZUG) | idem |
| 30 | `umzug-u8.md` | famille `schreib_zeile.<domaene>` | gabarit | C1 (U8/D8) | idem |
| 31 | `zeile-lesen.md` | famille `lies_zeile.<d>` | gabarit | C1 (K1-BAU-ZEILE) | idem |
| 32 | `dokumente-work-mem-1216.md` | — (migration « sans clé », dit le titre) | pas d'interrupteur | C1 (REPRISE C3) | exempter (fiche de migration) |
| 33 | `hotfix-dark-inline-1112.md` | — | correctif sans interrupteur | C1 (M2) | exempter |
| 34 | `ln-mail-einrichtung-1204.md` | — (runbook d'installation d'OF-2 ; la clé `ln:mail_ms_1203` a sa propre fiche) | runbook | C1 (M12) | exempter |
| 35 | `staging-pruefung-of2-of3.md` | — (kit de vérification) | runbook | C1 (M12) | exempter |
| 36 | `lot-l-sicherheit.md` | — (runbook de 4 migrations) | runbook | C1 (Lot L) | exempter |
| 37 | `rouges-1202.md` | — (« aucune clé », dit le titre) | document de bancs | C1 (M9) | exempter |
| 38 | `datum-streng.md` | `VITE_DATUM_STRENG` | build ; la fiche cite une clé de paie | C1 (M6) | **paie** : manuell, auf Wunsch des Chefs |
| 39 | `urlaub-op-id-einmal.md` | `urlaub:op_id_einmal` (titre, sans backticks) | forme reconnue, mais le titre n'a pas de backticks | C1 (ASM t41 LZ) | **absences (Urlaub)** : exclue, manuell |

## 4. « garde côté serveur seulement » (120) — 10 fiches tirées au hasard

Tirage : `random.seed(110)`, puis `random.sample` sur les 120 clés du tableau d'I75. Les clés trop proches de la paie sont **remplacées par la suivante du tirage**, sans aller plus loin que leur titre ou leur en-tête :
- `netz:verteilung_1204` (aiguillage vers « Lohn ») ;
- `netz:frist_mindest_1208` (étapes Lohn) ;
- `konto.eine_fiche_ein_konto` (effet sur les PDF de paie).

Ont été écartées en chemin `netz:schritt_ende_1204`, `sicherheit:krank_datum_1217` (absences), le doublon de `glocke:keine_auferstehung_1064` et `kraftstoff:lexoffice_1201`.

Le droit est lu dans la **dernière** migration qui définit la fonction, ou qui la greffe.

| # | Clé | Fiche | Ce que dit la fiche | Garde SQL (droit lu) | Verdict |
|---|-----|-------|---------------------|----------------------|---------|
| 1 | `zwilling:regler_schnell_1216` | `zwilling-regler-schnell-1216.md` | rien sur les profils | `zwilling_autonomie_einheitlich` → `zwilling_leitstand_garde()` (`20261216100200…sql:56`) : 42501 « Nur für das Büro » pour tout compte sans profil Büro (`20261213140000_zwilling_leitstand_voll.sql:65`) ; `zwilling_netz_stufe` réservé à `service_role` | **fiche muette** → Profil « nur Büro » (patch 05) |
| 2 | `glocke:dm_zurueckziehen` | `glocke-dm-zurueckziehen.md` | « jedem Büro-Konto » | `glocke_zurueckziehen` : MA déjà limité (`20261111423120…sql:110`), clé `komm_schalter_an('glocke:dm_zurueckziehen')` (`:119`) | **concorde** |
| 3 | `public.role_permissions` | `rechte-rt-sitzung.md` | canal temps réel des droits, « avant toute connexion » | **pas de garde SQL** : le vrai interrupteur est `VITE_RECHTE_RT_SITZUNG` (`src/lib/rechte.js:214`) | **mal classée** : la sonde a pris le nom de table pour la clé. Profil « alle Sitzungen » (patch 05) |
| 4 | `sakra:schreiben_fest` | `sakra-schreiben-fest.md` | anlegen : jeder, der darf ; épingler sous « an » : `ln.bearbeiten` | policy insert : `ln.kanal.select` ou compte MA (`20261111421800…sql:55`) ; épingler : `ln.bearbeiten` (`:57`) | **concorde** |
| 5 | `material.rueckgabe_ganze_stueck` | `material-rueckgabe-ganze-stueck.md` | Mitarbeiter + profils `schreiben.material` | `material_rueckgabe_einreichen` : MA seulement pour lui (`20261111307000…sql:82`), sinon `app_state_schreibbar('state:material')` (`:113`) | **concorde** (la liste des profils vient de `rollenrechte-produktion.json`, non relue) |
| 6 | `dokumente:cas` | `dokumente-cas-fiche-runbook.md` | seulement les comptes qui lisent toute la liste (`app_state_lesbar`) ; MA non | `ext28_dokument_cas_basis` : `app_state_lesbar(p_key)` (`20261031022000…sql:121`), clé (`:59`) | **concorde** |
| 7 | `glocke:keine_auferstehung_1064` | `glocke-keine-auferstehung-1064.md` | rien sur les profils | `glocke_senden` : tout profil actif (`20261123190000…sql:95`) ; la clé (`:248`) n'ajoute aucune borne de profil | **fiche muette** → Profil « jedes aktive Konto » (patch 05) |
| 8 | `eigen_eintrag.chats_autor` | `eigen-eintrag-chats-autor.md` | Büro = « kraftstoff », MA = « ma » ; serveur non jugé | `app_state_ma_sitzung()` (`20261121120000…sql:91`), clé (`:41`) | **concorde** |
| 9 | `kraftstoff.ma_doppel_lesen` | `kraftstoff-ma-doppel-lesen.md` | « Nur Mitarbeiter-Sitzung » | `if not …_an() or not app_state_ma_sitzung()` (`20261111429410…sql:90`) | **concorde** |
| 10 | `app_state.fileindex_dispo_eng` | `app-state-fileindex-dispo-eng.md` | chaque profil Dispo ; MA inchangé | MA ou service → null (`20261113432770…sql:114`) ; `drole` connue dans `app_state_dispo_profil` (`:116`) | **concorde** |

**Bilan du tirage** :
- 7/10 concordent ;
- 2 fiches sont muettes sur le profil ;
- 1 est mal classée : ce n'est pas une garde serveur, et la clé lue est fausse.

À noter (latent, sans effet aujourd'hui) : dans `glocke_zurueckziehen`, la branche « sans `glocke_med_verdeckt` » (`20261111423120…sql:122-130`) ne porte pas la clause `dm:`/`dg:`. Comme `glocke_med_verdeckt` est posée avant (`20261106120500`), seule la première branche tourne.

## Appliquer (après FICHES-POSE-N, I61 et I75)

```
D=docs/plan-1217/compte2/besoins
# … FICHES-POSE-N 00–03, régénération, puis annexe-profils 01–04 (voir ANNEXE-PROFILS-B.md) …
git apply $D/annexe-profils/05-profils-serveur-stichprobe.patch
git apply $D/annexe-profils/05-ohne-wirkung-vorschlag.patch      # PROPOSITION : à ne poser que si C1 choisit « ohne Wirkung »
git apply $D/annexe-profils/05-generes.patch                     # ou : node scripts/c2-fichen/pruefen.mjs --alle --offen-schreiben scripts/c2-fichen/offen-pose-n.json
```

- Les 17 lignes **Profil** vont **en fin de fiche**, hors des 12 lignes de tête lues par `kopfSchluessel`. Les jetons en forme de clé n'y sont pas entre backticks.
  - Un premier essai, ligne insérée sous le titre, ajoutait de fausses clés (`ln.bearbeiten`, `ln.kanal.select`) à `fichenIndex.json` et en sortait deux autres. Il a été jeté.
- Résultat :
  - `fichenIndex.json` et `schalterManifest.json` sont **inchangés** (régénérés, comparés octet pour octet) ;
  - seul `offen-pose-n.json` bouge : 17 manques « Profil » en moins.
- Les deux patchs 05 sont indépendants. Sans `05-ohne-wirkung-vorschlag.patch`, régénérer `offen-pose-n.json` plutôt que d'appliquer `05-generes.patch`, qui suppose les deux.

## Contrôles et bancs

Arbre complet : pose n + FICHES 00–03 + régénération + annexe 01–04 + les trois 05. Chaque fichier est joué seul, `--maxWorkers=1`, en UTC puis en Europe/Berlin, avec les mêmes résultats.

| Contrôle / banc | Résultat |
|-----------------|----------|
| `preuves-pruefen.mjs` | OK, 7329 preuves, code 0 |
| `pruefen --alle --check --offen` | code 0, 0 manque hors liste |
| `messung-schalter-manifest --pruefen`, `zwilling-fichen-index --pruefen` | à jour, code 0 |
| `scripts/c2-fichen/__tests__/alle.test.js` | 5/5 |
| `scripts/c2-fichen/__tests__/pruefen.test.js` | 6/7 : le rouge **antérieur** déjà noté en I61 et I75 (`concept-v2-bestaetigung-verantwortlich-1219.md`, Rückweg). Il est rouge aussi **sans** les patchs 05 (rejoué) |
| `scripts/c2-registre/__tests__/c2registre.test.js` | 13/13 |
| `src/modules/v2/__tests__/keine-paie.test.js` | 328/328 |
| `src/modules/v2/anschluss/__tests__/registre-1217.test.js` | 6/6 |

**Paie** : aucun fichier de paie ouvert. Les outils filtrent par chemin avant lecture (`erreichbar.mjs` : un fichier de paie reste une feuille jamais lue ; `kette.mjs` refuse un lecteur de paie). `ics:alt_uid_bereinigung_1122` (lecteur `woche.js`) est exclue sans lecture. Aucun fichier épinglé ni généré n'est modifié dans la branche : documents et patchs seulement.

**Outils** (dans `sonde/`, chemins à passer en argument) :
- `node erreichbar.mjs <arbre> [fichiers…]` : atteignabilité depuis `src/main.jsx` ; `ALLE=<json>` écrit la liste.
- `node kette.mjs <arbre> <fichier:ligne@clé>…` : la chaîne d'usage.
- `tabelle.js` : la table de la section 1 (lancée depuis le dossier de la sonde).
- `patch05.py <arbre> <dossier>` : fabrique les deux patchs 05.
