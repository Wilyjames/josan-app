# VAGUES DU 43 — liste exacte des clés (CTRL, 2026-11-16T08:18:26Z)

> **18:23Z : RETOUR DES DROITS (ordre du propriétaire, M6 n6g3) — 28 clés RETIRÉES (prod 18:20:59Z). Chaîne refaite : V1 561 819f225cb286 · V2 564 fd95888586c0 · V3 598 9fb53c10ae70 · V4 630 3b3344228ff1 · V5 777 68f39887f5e3 = prod-apres-retour-droits2-M6.json OCTET POUR OCTET · V6 790 6aa3aabc9485 ; staging 780 bf6df18c65a6 → V6 793 8ab2c28b2d7d (journal-allumage/staging-attendu-V6-CTRL.json). Tous les md5 d’avant 18:22Z sont caducs.**
> **18:16Z : V5b ANNULÉE ENTIÈRE (ordre du propriétaire, M6 qf71 : « laisse les droits, ne touche rien ») — 11 clés de droits + porte e18_01 en ANNULÉE. V6 posée sur V5 : prod 805 4437a45f6aa1 → 818 17aae9467d6d ; staging 808 148e55da6264 → 821 073de22a5bed (journal-allumage/staging-attendu-V6-CTRL.json). V5 prod posée 18:04Z = 4437a45f6aa1 OCTET POUR OCTET. Aucune des 13 clés V6 ne change un droit (voir SUIVI).**
> **17:47Z : RETOUR PROD GF (M6 gy2n, phrase du propriétaire) — gf:profil_v2, gf:cockpit_periode, gf:kachel_nicht_gemessen RETIRÉES (V2). Chaîne refaite : V2 571 c8ef21ace887 … V4 641 d2b98aed4eaa = prod-apres-retour-gf-M6.json OCTET POUR OCTET ; V5 805 4437a45f6aa1 (= calcul M6) ; V5b.11/12 816 34f0a9eda1ff ; V6 829 8a23e6d47b31. Les md5 d’avant 17:46Z sont caducs.**
> **17:35Z : V5.b RÉVISÉ (M6 a0ub, NAV37 cvzd) — ln:postfach_tafel RETIRÉE de V5 et des vagues du 43 (posée seule, elle change le Postfach sans lecteur connu). V1–V4 inchangées (octet pour octet). Nouvelle chaîne : V5 565c9943092c (808) · V5b.1 b99a24b5036e · … · V5b.11 = V5b.12 25e293361053 (819) · V6 7cca724054fc (832). Staging attendu V5 : 811 clés md5 5191adca2029. Les md5 V5+ antérieurs (eed6…, …, fc3611bb70a2) sont CADUCS.**
> **14:30Z : HF2.e (M4 j9fw) — migration lese_rest state:wa_ohne + mae:client REMISE en prod 14:27Z ; prod 566 clés md5 801220a38c1e = carte « après V1 » d'ORIGINE, OCTET POUR OCTET (journal prod-apres-hf2e.json). CHAÎNE D'ORIGINE REMISE : V2 0c3bc821d52a · V3 aaab743c486c · V4 6ec8b969c1db · V5 eed6182cfd61 · V5b.11 = V5b.12 046df640b08f · V6 fc3611bb70a2 (833). Les 18 cartes recalculées = celles d'avant HF2.f, octet pour octet. La chaîne HF2.f (e3d6…/9765…/8a60…) est CADUQUE. 2e méthode : M6.**
> **13:47Z : HF2.f (M4 ubf2) — mae:client RETIRÉE de la prod 13:45:49Z (hotfix Plan senden). V1 posée = 25 clés : prod actuelle 565 clés md5 e3d68702b159 = carte « après V1 » recalculée, OCTET POUR OCTET. Nouvelle chaîne : V2 9765349a5688 · V3 c04a50d27f08 · V4 1c2af1307ccc · V5 2b8e74f7f7bd · V5b.1..11 846ef066ee42 … a6889cf710dd · V6 8a606c364d59 (832). TOUS les md5 V1+ précédents (801220a38c1e, 0c3bc821d52a, aaab743c486c, 6ec8b969c1db, eed6182cfd61, 046df640b08f, fc3611bb70a2) sont REMPLACÉS. mae:client ne revient dans aucune vague tant que HF2 n'est pas clos.**
> **10:59Z : contrôle Fable M4 (125n), tranché CTRL : V5 −ln:sakra_aendern (→ 44, ordre 433490:25-26) +notify:id_stabil ("ein", edge notify/index.ts:532, fiche § 4 retour ; sans effet si l'edge déployée n'a pas T24) ; kv.spiegel_fehler_alarm ("ein") et planung:archivierte_woche_gesperrt ("an") : valeur PROUVÉE mais SANS fiche → 44. V1–V4 INCHANGÉS. md5 : V5 eed6182cfd61 … V5b.11/12 046df640b08f, V6 fc3611bb70a2 (833). md5 V5+ précédents REMPLACÉS.**
> **10:41Z : contrôle Fable (M6 8tl3), tranché CTRL : V5 +d8:ohne_zuweisungen (avant zuweisungen_zu, 433090:23 ; le HORS était un drapeau automatique faux) −ln_ma_digital (frein inversé, actif par absence) ; V5b.11 = rollen:loehne_nur_saetze_lesen ("ein", fiche § Retour) ; la porte e18_01 devient V5b.12 (toujours dernière) ; 6 « valeur non prouvée » = freins actifs par absence, rien à poser. V1–V4 INCHANGÉS. md5 : V5 b9cfca1a2749 … V5b.11 15ebb1ac439a, V6 f767b913a1a7 (833). md5 V5+ précédents REMPLACÉS.**
> **09:55Z : M4 wj79 → V5b.11 = armement de la porte C15 e18_01 (scharf = true), dernier des droits ; pas une clé read_from : md5 inchangés (V5b.10 a1076969d1c7, V6 1ca5a305bb14). Rôles et retour écrits.**
> **09:50Z : M5 buom → V6.11 fuhrpark:bussgeld_abzug (montant selon données, 0 attendu si aucune entrée confirmée ; dépend FZ-06 ; M4 compte par l'app avant), V6.12 abwesenheit:krank_df_zuruecknehmen (aucun montant ; H3 durchfuehrung:krank_zurueck_melden est déjà en V3, donc allumé AVANT), V6.13 bulletin_bis_heute reste dernier. md5 V6 1ca5a305bb14 (832 clés), remplace cdbf911d2d3a. Relecture paiea39-r attendue avant verrou V6.**
> **09:46Z : M4 u0ki → V5 +verlauf.ein_lesen (fiche § Retour) +fuhrpark:schaden_jedes_fahrzeug ; V5b.10 ma:schutz_kontoart ; kaskade_foto_h3 et homonym → 44 (fiches SANS § Zurück) ; bussgeld_abzug et krank_df_zuruecknehmen : V6 en ATTENTE M5 ; geld_sicht.doku/vorschuss/potenzial, archive_auf_abruf → 44. md5 : V5 39c26858aaf1 … V5b.10 a1076969d1c7, V6 cdbf911d2d3a. V1–V4 INCHANGÉS (801220a38c1e / 0c3bc821d52a / aaab743c486c / 6ec8b969c1db). md5 V5+ précédents REMPLACÉS.**
> **09:44Z : M4 oj7d (demande du propriétaire, profil GF) → gf:profil_v2, gf:cockpit_periode, gf:kachel_nicht_gemessen passent de V5 en V2 ("an", roles.js:670 / gfPeriode.js:25 / GfCockpit.jsx:1269). Fiche § Zurück requise (M6), sinon V2b juste après. md5 : V2 0c3bc821d52a, V3 aaab743c486c, V4 6ec8b969c1db ; V5 et suivants INCHANGÉS (7ec3889fc3cf …). Les md5 V2 c8ef21ace887, V3 f8f24eef8ce6, V4 d2b98aed4eaa sont REMPLACÉS.**
> **09:37Z : contre-liste M4 jcvr (53) classée (contre-m4/CLASSEMENT-53.md) : +11 clés en V5, +1 en V5b.9 (rechte:menue_erst_nach_tabelle). V1–V4 INCHANGÉS. md5 V5..V6 recalculés : V5 7ec3889fc3cf … V5b.9 6f7b96fbe244, V6 693d251418a7. Les md5 V5 81071e215899 … V6 6afb73ec29d8 sont REMPLACÉS.**
> **09:24Z : 3 clés Projekte entrées en V1 (fiches contrôlées) → md5 V1..V5 recalculés : 801220a38c1e / c8ef21ace887 / f8f24eef8ce6 / d2b98aed4eaa / def634ad4926. Les md5 db2b7dcd073d, 333deceb9903, 8c95664de608, 4b529a3e6357, 9845c38c2459 sont REMPLACÉS.**
> **08:24Z : M4 c0z9 → `smart.kein_modell`, `lohn:teamleiter_lesen`, `lohn:urlaub_kuerzung_entscheidung`, `kv_spiegel.azkeinstellungen`, `schreib_zeile.azkeinstellungen` HORS → 44. md5 V2/V3/V4 recalculés. Les md5 précédents (65991e90f42e, 6de6807ebf40, aceb76c7b0c2, ca28afa0a918, 0f2fb92dada4) sont FAUX.**
> **08:20Z : V3/V4 suspendus (liste incomplète). REFAITS depuis ECARTS-PAIE-43 (M5) + code : voir V3/V4 ci-dessous et le tableau md5. Les anciens md5 V3 ca28afa0a918 et V4 0f2fb92dada4 sont FAUX.**

Phrase du propriétaire : « Allume tout directement dans le 43 » (M4 ubyg, DECISIONS 2026-11-16T07:55:38Z). Ordre M4 j06t : le CODE du 43 (gel **4672bbf22b**) en prod d'abord, PUIS V1 → V4, err24 après chaque vague ; une vague rouge = on retire SES clés seulement.

## Bases
- Carte de départ : `travail/M4/controle/read-from-prod-20261116T0720Z.json` (540 clés), **md5 fichier 5aa5ab24732f**.
- Code : gel 4672bbf22b. **Le nom et la valeur viennent du code** (M4 qqx6) : pour chaque clé, la comparaison EXÉCUTÉE a été citée (fichier:ligne) puis relue par CTRL :
  - 29 « ein » + 1 « tables » + 20 « an » : la valeur est sur la ligne citée ;
  - 29 « an » par `schalterAn` (backendFlag.js:171, `=== "an"`) sur la ligne citée ;
  - 37 « an » par un lecteur intermédiaire, chacun remonté à `schalterAn` : lohnMineurAn, luAn, lohnEntscheidAn (QUELLE = schalterAn), datesSchalterAn (datesSchalterLeserSetzen(schalterAn)), lohnSchalterAn (lohnFlagAn = schalterAn), vertragSchalterAn (uovSchalterAn = schalterAn), nwSchalter (nwSchalterAn = schalterAn), nvSchalterAn, zbSchalterAn, fzSchalterAn, bwSchalterAn, ntSchalterAn, stammSchalterAn ; serveur : app_state_schalter_an (`= 'an'`, mig 20261112418580:50) ;
  - serveur seul : fuhrpark:fuehrerschein_tl_el `'an'` (mig 432600:113), funktion.code_normalisieren `'ein'` (429860:62), plan.sperre_serveur `'ein'` (429900:70), stunden_ohne_plan_write `'ein'` (433300:96).
- **PIÈGE** : il y a DEUX `smartSchalterAn` (src/modules/smart/schalter.js:46 → "ein" ; src/lib/entscheidungen.js:1589 → "an"). Les clés josan.* et la plupart des smart.* s'allument avec **"ein"**.
- Toutes les clés à POSER sont **absentes** de la carte prod : aucune valeur existante n'est remplacée (540 + 250 = 790, V1–V6 ; 28 clés de droits RETIRÉES 18:20:59Z (M6 n6g3) ; V5b ENTIÈRE ANNULÉE 18:14Z (droits intouchés) ; gf:profil_v2, gf:cockpit_periode, gf:kachel_nicht_gemessen RETIRÉES 17:44:39Z ; mae:client remise par HF2.e 14:27Z ; ln:postfach_tafel RETIRÉE 17:31Z).

## md5 des cartes cibles (même mise en forme que le fichier prod ; la re-sérialisation de la carte prod redonne bien 5aa5ab24732f)

| après | clés posées | total | md5 |
|---|---|---|---|
| V1 | 21 | 561 | 819f225cb286 |
| V2 | 3 | 564 | fd95888586c0 |
| V3 | 34 | 598 | 9fb53c10ae70 |
| V4 | 32 | 630 | 3b3344228ff1 |
| V5 | 147 | 777 | 68f39887f5e3 |
| V5b.1 | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V5b.2 | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V5b.3 | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V5b.4 | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V5b.5 | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V5b.6 | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V5b.7 | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V5b.8 | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V5b.9 | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V5b.10 | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V5b.11 | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V5b.12 (porte e18_01) | 0 | 777 | 68f39887f5e3 (ANNULÉE) |
| V6 | 13 | 790 | 6aa3aabc9485 |

Fichiers : `travail/M4/controle/read-from-cible-43-apres-V{1..4}.json`. Pour comparer une carte relue en prod : `node travail/M4/controle/cible-43.cjs <carte-relue.json> travail/M4/controle/VAGUES-43.md <dossier>` (la 1re ligne donne le md5 de la carte relue).

## Conditions par vague
- **V3 : `lohn:einstellungen` JAMAIS avant le 43 en prod** (défaut dur de la prod 852d1a0f0e : import JosanWahl dans un commentaire, LohnEinstellungen.jsx l.14 ; réparé par 776d5ac40d).
- **V3, V4 (paie)** : mois témoin AUS contre AN au staging, calcul par l'app, écart nommé dans travail/M5/T43/ECARTS-PAIE-43.md (relu par paiea39-r). Tout écart non nommé = vague rouge.
- **V2 : `smart.kein_modell` = "ein" COUPE le modèle d'IA** (sens inversé). C'est bien ce que dit SM-10 ; à confirmer par M4 que c'est voulu.
- **V1 : `kvs:dokumente` = "tables"** (backendFlag.js:148 ; "an" ne ferait rien).
- n°48 : captures NAV37 0wir acceptées comme preuve V1. n°47 `material:stueck_familien` : déjà en prod (07:06:04Z), hors vagues.

## HORS du verrou (clé non prête : attend, sans retarder sa vague — M4 mlz0)
| n° | item | chaîne du plan | cause |
|---|---|---|---|
| 39 | PN-13 | `projekt.tracker.alarm` | **erreur du registre** : champ du projet (seuil, lvLose.js:182), pas une clé. La clé du n°39 est `projekte:nachtrag_tracker` (en V1). |
| — | SM-08 | `smart.dossier_link_sicht`, `smart.radar_oeffnen_recht` | le code lit `smart:dossier_link_sicht` et `smart:radar_oeffnen_recht` (deux-points). Type G, hors vagues. |
| — | P116 | `ln:ordre_umlauf_natur` | aucun lecteur (la migration lit `dokumente:umlauf_natur`). |
| — | P120 | `chat:nach_abschluss_tage` | réglage numérique (jours), pas un interrupteur. |
| — | A11 | `lohn.betraege_lesen` | droit d'accès, EXCLU (M4 12:35Z). |
| — | SM-08 | `smart.kette_kompass`, `smart.vorschau_kette` | déjà EIN en prod ("an", lues par entscheidungen.js:1589). |

Note P66 : `eigen_zeile` et `eigen_eintrag` sont AUSSI des clés maîtresses (`coalesce(membre, maître) = 'ein'`, mig 20261110120000:77-84 et 20261111102000:96) → elles sont en V3. `eigen_zeile` = 'ein' vaut pour TOUT grundschluessel sans entrée propre (effet large) ; `eigen_eintrag` ne change rien (ses 3 membres sont déjà 'ein').

## EXCLUS (ordre du propriétaire / M4)
n°30 ArbZG (planung:arbzg_streng, josan.arbzg_tor, josan.vorwarnen, clés de nuit) ; n°55 `chat:teamchat_id_drossel` (client d'abord) ; P17 `zeit:zf_mineurs` (au 44) ; tous les gestes G et abandons X ; SM-07/SM-08 (type G).

## Les tables
### V1

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| 48 | KS-13 | `kraftstoff:wochen_archiv` | `"an"` | absente | POSER |
| 39 | PN-13 | `projekte:nachtrag_tracker` | `"an"` | absente | POSER |
| 21 | P112 | `doku:bautagebuch` | `"an"` | absente | POSER |
| 22 | P113 | `ma:arbeitsunfall` | `"an"` | absente | POSER |
| 22 | P113 | `arbeitsunfall:foto_nur_verbandbuch` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| 20 | P111 | `komm:nur_eigene_nachrichten` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| 26 | P117 | `dokumente:schon_unterwegs_streng` | `"an"` | absente | POSER |
| 25 | P116 | `ln:vorbereitet_nur_auf_wunsch` | `"an"` | "an" | DÉJÀ |
| 25 | P116 | `ln:auf_kommando` | `"an"` | absente | POSER |
| 25 | P116 | `ln:menage` | `"an"` | absente | POSER |
| 25 | P116 | `ln:ordre_css` | `"an"` | "an" | DÉJÀ |
| 25 | P116 | `ln:ordre_entscheid_ln` | `"ein"` | "ein" | DÉJÀ |
| 25 | P116 | `ln:ordre_kopf` | `"an"` | "an" | DÉJÀ |
| 25 | P116 | `ln:ordre_profil` | `"an"` | "an" | DÉJÀ |
| 25 | P116 | `ln:ordre_reiter` | `"an"` | "an" | DÉJÀ |
| 25 | P116 | `ln:ordre_unterschrift` | `"an"` | "an" | DÉJÀ |
| 25 | P116 | `ln:ordre_zutun` | `"an"` | "an" | DÉJÀ |
| 23 | P114 | `nk:zweite_meldung` | `"an"` | absente | POSER |
| 23 | P114 | `dokumente:ma_beteiligt_schluessel` | `"ein"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| 24 | P115 | `kvs:dokumente` | `"tables"` | absente | POSER |
| 19 | P110 | `mae:client` | `"an"` | absente | POSER |  <!-- posée V1 ; retirée 13:45:49Z (HF2), remise prod 14:27Z (HF2.e, M4 j9fw) -->
| 27 | P118 | `planung:duplikat_neu_zuordnen` | `"an"` | absente | POSER |
| 27 | P118 | `plan:storno_grund_pflicht` | `"an"` | absente | POSER |
| 27 | P118 | `schicht:nach_versand_streng` | `"an"` | "an" | DÉJÀ |
| 28 | P119 | `audit:parcours_gefuehrt` | `"ein"` | absente | POSER |
| 28 | P119 | `ui:barrierefrei` | `"an"` | absente | POSER |
| 28 | P119 | `ui:zentrale_kopf` | `"an"` | absente | POSER |
| 29 | P120 | `verlauf:antraege_wie_bildschirm` | `"an"` | absente | POSER |
| 29 | P120 | `chat:nach_abschluss` | `"ein"` | "ein" | DÉJÀ |
| 29 | P120 | `josan.antrag_arten` | `"ein"` | absente | POSER |
| 29 | P120 | `c15:e23` | `"an"` | "an" | DÉJÀ |
| 49 | KS-14 | `kraftstoff:ma_nachtraeglich` | `"ein"` | absente | POSER |
| 40 | PN-17 | `chantier:spiegel_lesen_wie_kv` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| 7 | A10 | `fuhrpark:fuehrerschein_tl_el` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| 39b | PN-07/08 | `projekte:nachtrag_zahlung` | `"an"` | absente | POSER |
| 39b | PN-10 | `projekte:nachtrag_storno` | `"an"` | absente | POSER |
| 39b | PN-19 | `projekte:ist_korrektur_perioden` | `"an"` | absente | POSER |

### V2

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| 32 | SM-05 | `smart.auftragsbuch_server` | `"ein"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| 33 | SM-06 | `josan.gedaechtnis` | `"ein"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| 36 | SM-10 | `smart.kein_modell` | `"ein"` | absente | HORS-44 (M4 c0z9) |
| 18 | P109 | `plan.sperre_serveur` | `"ein"` | absente | POSER |
| 18 | P109 | `plansperre.je_funktion` | `"ein"` | absente | POSER |
| 18 | P109 | `funktion.code_normalisieren` | `"ein"` | absente | POSER |
| oj7d | GF-01/02 | `gf:profil_v2` | `"an"` | absente | RETIRÉE (retour prod 17:44:39Z, phrase du propriétaire, M6 gy2n) |
| oj7d | GF-06 | `gf:cockpit_periode` | `"an"` | absente | RETIRÉE (retour prod 17:44:39Z, phrase du propriétaire, M6 gy2n) |
| oj7d | GF-07 | `gf:kachel_nicht_gemessen` | `"an"` | absente | RETIRÉE (retour prod 17:44:39Z, phrase du propriétaire, M6 gy2n) |


### V3

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| 1 | P62 | `lohn:abrechnung_nur_lohn` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| 1 | P62 | `buero:alter_monat_sperre` | `"an"` | absente | POSER |
| 1 | P62 | `lohn.abzug_folgemonat` | `"ein"` | "ein" | DÉJÀ |
| 2 | P63 | `lohn:feiertag_stundengenau` | `"an"` | absente | POSER |
| 2 | P63 | `lohn:minijob_baustelle_mindest` | `"an"` | absente | POSER |
| 2 | P63 | `lohn_grundlage_ausgleich` | `"ein"` | absente | POSER |
| 2 | P63 | `lohn:bestaetigt_ein_richter` | `"an"` | absente | POSER |
| 2 | P63 | `lohn:urlaub_ohne_vertrag_unbezahlt` | `"an"` | absente | POSER |
| 4 | P65 | `lohn.abschluss_journal_nur_anfuegen` | `"ein"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| 4 | P65 | `stunden_ohne_plan_write` | `"ein"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| 4 | P65 | `verlauf:austritt_satz_maske` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:export_gesamt_csv` | `"an"` | absente | POSER |
| 4 | P65 | `zeit:nachmeldung_reklamation` | `"an"` | absente | POSER |
| 4 | P65 | `zeit:ist_person_zuordnen` | `"an"` | absente | POSER |
| 4 | P65 | `zeit:schicht_fahrt_nachtrag` | `"an"` | absente | POSER |
| 4 | P65 | `durchfuehrung:krank_zurueck_melden` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:algo_okt_1114` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:nachweis_eigene_zeilen_1114` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:buero_ueberlappung_server` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:buero_einsatz_rueckfrage_1114` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:brutto_hinweis` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:sperre_failclosed` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:monat_geteilt` | `"an"` | absente | POSER |
| 4 | P65 | `buero:datev_vermerk_monat` | `"an"` | absente | POSER |
| 4 | P65 | `buero:monat_uebernehmen_sammel` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:buero_satz_ein_ort` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:segment_merken` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:urlaub_kuerzung_entscheidung` | `"an"` | absente | HORS-44 (M4 c0z9) |
| 4 | P65 | `lohn:urlaub_kuerzung_ausblenden` | `"an"` | absente | POSER |
| 4 | P65 | `urlaub:jahreswechsel_18h` | `"an"` | absente | POSER |
| 4 | P65 | `urlaub:kontojahr_anzeige` | `"an"` | absente | POSER |
| 4 | P65 | `urlaub:uebertrag_verfall_waechter` | `"an"` | absente | POSER |
| 4 | P65 | `antraege:gespraech_glocke` | `"an"` | absente | POSER |
| 4 | P65 | `abwesenheit:resturlaub_spalte` | `"an"` | absente | POSER |
| 4 | P65 | `urlaub:op_id_einmal` | `"an"` | absente | POSER |
| 4 | P65 | `lohn:einstellungen` | `"ein"` | absente | POSER |
| 4 | P65 | `zeit:ist_hinweis_strikt` | `"an"` | absente | POSER |
| 5 | P66 | `eigen_zeile` | `"ein"` | absente | POSER |
| 5 | P66 | `eigen_eintrag` | `"ein"` | absente | POSER |

### V4

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| 3 | P64 D14 | `lohn:nachweis_feiertag_unbezahlte_schicht` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:nachweis_zuschlag_vertrag_tag` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:nachweis_pause_gelebt` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:nachweis_pdf_azk_folgemonat` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:nachweis_feiertag_vertrag_am` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:nachweis_verlauf_feiertage_berechnet` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:urlaubsentgelt_nur_bezahlt` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:wochenstunden_vertrag_am` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:azk_vormonat_monat_zu` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:buero_kondition_datiert` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:abzug_verfuegbar_altformat` | `"an"` | absente | POSER |
| 3 | P64 D14 | `zeitbefund:abrechnung_ohne_sid` | `"an"` | absente | POSER |
| 3 | P64 D14 | `zeitbefund:ist_folgt_person` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:wartezeit_krank_baustelle` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:uez_je_tag` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:buero_fixgehalt_unbezahlt` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:grundlohn_je_satz` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:glocken_nur_lohn` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| 3 | P64 D14 | `lohn:vertrag_verlauf_nachtrag` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:pruefassistent_mineurs` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:lnw_zuschlaege_wie_paie` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:netminutes_24h_null` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:lnw_bis_2400` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:vertragwechsel_rueckwirkend` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:minuten_seit_basis_berlin` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:rentabilitaet_wie_paie` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:entscheide_1111_nz6h` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:entscheide_1111_azk_konto` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:entscheide_1111_uhrzeit` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:entscheide_1111_vma999_okt` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:entscheide_1111_werkstudent_okt` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:entscheide_1111_lohngruppe_vertrag` | `"an"` | absente | POSER |
| 3 | P64 D14 | `lohn:entscheide_1111_beginn_ende` | `"an"` | absente | POSER |
| 54 | P47/A11 | `lohn:teamleiter_lesen` | `"an"` | absente | HORS-44 (M4 c0z9) |

### HORS V3/V4

| n° | chaîne | cause |
|---|---|---|
| 4 | `zeit:zf_mineurs` | P17 → train 44 (M4 mlz0) |
| 4 | `kv_spiegel.azkeinstellungen` | pas read_from : ligne app_config `kv_spiegel` → geste à part, M4 choisit |
| 4 | `schreib_zeile.azkeinstellungen` | attend le geste `kv_spiegel` (ordre M5 (c) 11 : kv_spiegel → schreib_zeile → lies_zeile) |
| 4 | `lohn:urlaub_mindest_teilzeit` | lue nulle part (M5 ; CTRL : 0 lecteur src ni migration) |

### V5 — écrans (INVENTAIRE-CLES-43 v2, M4 lak0) — 165 clés POSER (155 + 11 jcvr − 3 gf: en V2 + 2 u0ki ; les 9 clés de droits sont en V5b)

Valeur prouvée par le CODE (lecteur résolu : schalterAn@backendFlag/schalterKarte → "an" ; smartSchalterAn@modules/smart/schalter.js et josanSchalterAn → "ein" ; comparaison `=== "x"` ; migration `= 'x'`). Les 3 clés Projekte sont en V1 (fiches § retour contrôlées par CTRL : travail/M4/controle/fiches-43/, bancs pn07/pn08/pn10/pn-19 21/21 sur le gel).
**À SURVEILLER en premier (droits / connexion / écriture)** : `material:bestand_streng` (n°47 : rend Bestandskorrektur active (NAV37 : l'écriture passait sans elle)), `auth:passwort_zehn` (mot de passe ≥ 10 : touche la connexion), `rechte.je_konto` (droits par compte), `rechte:modul_kein_gemeinsam` (droits), `rechte:verdienst_eigen_leer` (droits), `unterkunft:schreibrechte` (droits), `koordination:loeschen_nur_poseur` (droit de suppression), `anschlaege:nur_besetzte_rollen` (rôles).

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| — | INV | `abwesenheit:zurueck_ehrlich` | `"an"` | absente | POSER |
| — | INV | `anforderungen.antwort_vor_ort` | `"an"` | absente | POSER |
| — | INV | `anforderungen.austritt_filter` | `"an"` | absente | POSER |
| — | INV | `antraege:gespraech_teamleiter` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `antraege:vorschuss_storno_gleicher_monat` | `"an"` | absente | POSER |
| — | INV | `arbeitsunfall:unfall_ohne_fileindex` | `"an"` | absente | POSER |
| — | INV | `audit:kennzahlen_schirm` | `"an"` | absente | POSER |
| — | INV | `audit:mappe_pdf` | `"an"` | absente | POSER |
| — | INV | `chat:alle_entfernen_leitung` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `cockpit:metier` | `"an"` | absente | POSER |
| — | INV | `datencenter:fakt_ohne_ids` | `"an"` | absente | POSER |
| — | INV | `datencenter:nur_sichtbare_quellen` | `"an"` | absente | POSER |
| — | INV | `datencenter:plan_erledigt_bleibt` | `"an"` | absente | POSER |
| — | INV | `db:pflichten` | `"ein"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `dokumente:korrektur_feld_recht` | `"an"` | absente | POSER |
| — | INV | `durchfuehrung.abschluss_pruefung` | `"an"` | absente | POSER |
| — | INV | `durchfuehrung.befehl_ueberschreibungen` | `"an"` | absente | POSER |
| — | INV | `durchfuehrung.haken_mit_grund` | `"an"` | absente | POSER |
| — | INV | `durchfuehrung.kontrolle_cadenas` | `"an"` | absente | POSER |
| — | INV | `durchfuehrung.masse_gesehen` | `"an"` | absente | POSER |
| — | INV | `durchfuehrung.wiederoeffnen_mit_grund` | `"an"` | absente | POSER |
| — | INV | `entscheidungen:quelle_label` | `"an"` | absente | POSER |
| — | INV | `fahrgemeinschaft:handfahrten_ma` | `"an"` | absente | POSER |
| — | INV | `fahrgemeinschaft:plaetze_deckel` | `"an"` | absente | POSER |
| — | INV | `fahrgemeinschaft_register_recht` | `"an"` | absente | POSER |
| — | INV | `flotte:fuelwk_treffpunkt` | `"an"` | absente | POSER |
| — | INV | `fuhrpark.fiche_fassung` | `"ein"` | absente | POSER |
| — | INV | `fuhrpark:fuehrerschein_nur_lesen` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `fuhrpark:fz02_fristen_glocken` | `"an"` | absente | POSER |
| — | INV | `fuhrpark:fz04_tuev_grenzen` | `"an"` | absente | POSER |
| — | INV | `fuhrpark:gf11_reparatur_freigabe` | `"an"` | absente | POSER |
| — | INV | `fuhrpark:team_sicht` | `"ein"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `geraet:berechtigungen` | `"an"` | absente | POSER |
| — | INV | `glocke:erinnerung_homonym_refus` | `"an"` | absente | POSER |
| — | INV | `glocke:stichtag_accuse_knopf` | `"an"` | absente | POSER |
| — | INV | `heute:fg_abgefahren_weg` | `"an"` | absente | POSER |
| — | INV | `josan.dimensionen` | `"ein"` | absente | POSER |
| — | INV | `ketten.ja_an_ersatz` | `"an"` | absente | POSER |
| — | INV | `ketten.vorbereitet_nicht_laeuft` | `"an"` | absente | POSER |
| — | INV | `komm:abwesenheit_maske` | `"an"` | absente | POSER |
| — | INV | `komm:tl_ohne_dispo_faden` | `"an"` | absente | POSER |
| — | INV | `koordination:befund_wiederkehr` | `"an"` | absente | POSER |
| — | INV | `koordination:bericht_kennzahlen` | `"an"` | absente | POSER |
| — | INV | `koordination:frist_pflicht_auftrag` | `"an"` | absente | POSER |
| — | INV | `kraftstoff:anfrage_korrektur` | `"ein"` | absente | POSER |
| — | INV | `kraftstoff:lohnabzug_recht_streng` | `"ein"` | absente | POSER |
| — | INV | `kraftstoff:offline_wartet_netz` | `"ein"` | absente | POSER |
| — | INV | `kraftstoff:pruefung_glocke_immer` | `"ein"` | absente | POSER |
| — | INV | `kraftstoff:rueckzahlung_ausnahme` | `"ein"` | absente | POSER |
| — | INV | `kraftstoff:rueckzahlung_nur_genehmigt` | `"an"` | absente | POSER |
| — | INV | `leerstand:eine_regel` | `"an"` | absente | POSER |
| — | INV | `lesen:fehler_gnade` | `"an"` | absente | POSER |
| — | INV | `ln:dossier_monatssperre` | `"ein"` | absente | POSER |
| — | INV | `ln:foto_pdf` | `"an"` | absente | POSER |
| — | INV | `ln:kompass_nur_gelesen` | `"an"` | absente | POSER |
| — | INV | `ln:rechnung_rueckweg` | `"an"` | absente | POSER |
| — | INV | `ln:zeitraum_baustelle` | `"an"` | absente | POSER |
| — | INV | `ma.psa_unterschrift_streng` | `"an"` | absente | POSER |
| — | INV | `ma:meine_meldungen` | `"an"` | absente | POSER |
| — | INV | `ma:nur_ansicht_ohne_tuer` | `"an"` | absente | POSER |
| — | INV | `material.ausgabe_lot` | `"ein"` | absente | POSER |
| — | INV | `material.fiche_fassung` | `"ein"` | absente | POSER |
| — | INV | `material.ma_verlust_melden` | `"ein"` | absente | POSER |
| — | INV | `material:entwurf_veraltet_pruefen` | `"an"` | absente | POSER |
| — | INV | `material:fehlschlag_wache_nur_schreiber` | `"an"` | absente | POSER |
| — | INV | `material:miete_formular_zeigen` | `"an"` | absente | POSER |
| — | INV | `material:miete_menge_spalte` | `"an"` | absente | POSER |
| — | INV | `material:transfer_grau_mit_grund` | `"an"` | absente | POSER |
| — | INV | `material:uebergabe_nur_empfaenger` | `"an"` | absente | POSER |
| — | INV | `material_inventarfeld_recht` | `"an"` | absente | POSER |
| — | INV | `material_teilannahme_fehlt` | `"an"` | absente | POSER |
| — | INV | `nk:keine_doppel_massnahme` | `"an"` | absente | POSER |
| — | INV | `notation:abzug_nach_grund` | `"an"` | absente | POSER |
| — | INV | `notation:bewertet_schliesst` | `"an"` | absente | POSER |
| — | INV | `notation:bitte_zur_karte` | `"an"` | absente | POSER |
| — | INV | `notation:hilfe_objektiv` | `"an"` | absente | POSER |
| — | INV | `notation:objektiv_mit_punkten` | `"an"` | absente | POSER |
| — | INV | `notation:relecture_attendue` | `"an"` | absente | POSER |
| — | INV | `notifications:postfach_ohne_ziel_kein_plan` | `"an"` | absente | POSER |
| — | INV | `perf:akte_nur_mit_recht` | `"an"` | absente | POSER |
| — | INV | `perf:profil_merken_5min` | `"an"` | absente | POSER |
| — | INV | `perf:start_nach_laden` | `"an"` | absente | POSER |
| — | INV | `plan:kandidat_lohn_nur_recht` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `plan:treffpunkt_nur_uk_kraft` | `"an"` | absente | POSER |
| — | INV | `planung:edit_monat_zu` | `"an"` | absente | POSER |
| — | INV | `planung:globale_demo_kv` | `"an"` | absente | POSER |
| — | INV | `planung:globale_demo_sperre` | `"an"` | absente | POSER |
| — | INV | `planung:lokaler_flag_nur_ohne_team` | `"ein"` | absente | POSER |
| — | INV | `postfach:lohn` | `"an"` | absente | POSER |
| — | INV | `postfach:unterkunft` | `"an"` | absente | POSER |
| — | INV | `qm:kontrolle_je_besuch` | `"an"` | absente | POSER |
| — | INV | `qm:nk_bewertung_offen` | `"an"` | absente | POSER |
| — | INV | `qm:nk_eigene_glocke` | `"an"` | absente | POSER |
| — | INV | `smart.band_sieben` | `"ein"` | absente | POSER |
| — | INV | `smart.erfahrung_verbunden` | `"ein"` | absente | POSER |
| — | INV | `smart.ki_knopf` | `"ein"` | absente | POSER |
| — | INV | `smart.verbunden_alle` | `"ein"` | absente | POSER |
| — | INV | `smart:bilanz_luecke` | `"ein"` | absente | POSER |
| — | INV | `stammdaten:start_suche` | `"an"` | absente | POSER |
| — | INV | `statistik.aktion_wartet_relesen` | `"an"` | absente | POSER |
| — | INV | `statistik.befund_nach_abschluss` | `"an"` | absente | POSER |
| — | INV | `statistik.entscheidung_frist_pflicht` | `"an"` | absente | POSER |
| — | INV | `statistik.ergebnis_gemerkt` | `"an"` | absente | POSER |
| — | INV | `statistik.korrektur_nur_geaendert` | `"an"` | absente | POSER |
| — | INV | `statistik.lohn_unbekannt_export` | `"an"` | absente | POSER |
| — | INV | `statistik.perioden_berlin_tag` | `"an"` | absente | POSER |
| — | INV | `statistik:eingang_gedeckelt` | `"an"` | absente | POSER |
| — | INV | `statistik:lohnkosten_server` | `"an"` | absente | POSER |
| — | INV | `suche:antraege_recht` | `"an"` | absente | POSER |
| — | INV | `suche:rechnungen_nur_recht` | `"an"` | absente | POSER |
| — | INV | `team:entwurf_je_person` | `"an"` | absente | POSER |
| — | INV | `todo:fremde_abteilung_sperre` | `"an"` | absente | POSER |
| — | INV | `todo:frist_erinnerung` | `"an"` | absente | POSER |
| — | INV | `todo:team_person_allein` | `"an"` | absente | POSER |
| — | INV | `tuer_nachtschicht_ende` | `"an"` | absente | POSER |
| — | INV | `ui:bereich_pastille_ziel` | `"an"` | absente | POSER |
| — | INV | `ui:fehlerzustand` | `"an"` | absente | POSER |
| — | INV | `ui:responsive_gesamt` | `"an"` | absente | POSER |
| — | INV | `ui:toast_rueckgaengig` | `"an"` | absente | POSER |
| — | INV | `unterkunft:austritt_monat_zu` | `"an"` | absente | POSER |
| — | INV | `unterkunft:kaution_schluessel` | `"an"` | absente | POSER |
| — | INV | `unterkunft:meldung_status` | `"an"` | absente | POSER |
| — | INV | `unterweisung:nur_eigene` | `"an"` | absente | POSER |
| — | INV | `verlauf:archiv_tabelle` | `"an"` | absente | POSER |
| — | INV | `verwaltung:ablauf_j7_hoch` | `"an"` | absente | POSER |
| — | INV | `verwaltung:av02_bestandsschutz_erneuerung` | `"ein"` | absente | POSER |
| — | INV | `verwaltung:av17_schulung_monat_zu` | `"ein"` | absente | POSER |
| — | INV | `verwaltung:kosten_archiviert` | `"an"` | absente | POSER |
| — | INV | `verwaltung:medizin_name_bewahren` | `"an"` | absente | POSER |
| — | INV | `verwaltung:papierkorb_spur` | `"an"` | absente | POSER |
| — | INV | `verwaltung:pflicht_freigabe_glocke` | `"an"` | absente | POSER |
| — | INV | `verwaltung:psa_zweite_lieferung` | `"an"` | absente | POSER |
| — | INV | `verwaltung:urlaub_saisie_fest` | `"ein"` | absente | POSER |
| — | INV | `zeiten:ist_offen_bis_antwort` | `"an"` | absente | POSER |
| — | INV | `app_state.datei_waise_eng` | `"ein"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `app_state.fileindex_dispo_eng` | `"ein"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `backfill:nur_leere` | `"an"` | absente | POSER |
| — | INV | `d8:buero_zeilen` | `"an"` | absente | POSER |
| — | 8tl3 | `d8:ohne_zuweisungen` | `"an"` | absente | POSER |
| — | INV | `d8:zuweisungen_zu` | `"an"` | absente | POSER |
| — | INV | `datei:eigene_mit_rolle` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `konto.eine_fiche_ein_konto` | `"ein"` | absente | POSER |
| — | INV | `ma:meine_dokumente` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `ma:schichten_nur_versendet` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `ma:wa_ohne_verbergen` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `notation:dispo_ohne_stellungnahme` | `"an"` | absente | POSER |
| — | INV | `notation:dispo_zusammenfassung` | `"an"` | absente | POSER |
| — | INV | `plan:sicht_pro_zelle` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `planung:nur_schreiben_plan` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `waechter:glocke_nur_mit_recht` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | INV | `waechter:glocken_recht` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | jcvr | `anmeldung:speicher_voll_raeumen` | `"an"` | absente | POSER |
| — | jcvr | `dokument:freigabe_je_fassung` | `"an"` | absente | POSER |
| — | jcvr | `dokument:unterschrift_nach_freigabe` | `"an"` | absente | POSER |
| — | jcvr | `ln:annehmen_nach_zuordnung` | `"an"` | absente | POSER |
| — | jcvr | `ln:digital_hinweis` | `"an"` | absente | POSER |
| — | jcvr | `ln:folge_ln` | `"an"` | absente | POSER |
| — | jcvr | `ln:papier_pruefen` | `"an"` | absente | POSER |
| — | jcvr | `ln:postfach_tafel` | `"an"` | absente | RETIRÉE (NAV37 cvzd, DÉCIDÉ M6 a0ub 17:31Z : effet sans lecteur → hors vagues 43) |
| — | jcvr | `ma:heute_karte` | `"an"` | absente | POSER |
| — | jcvr | `ma:startpunkt_meldung` | `"an"` | absente | POSER |
| — | jcvr | `perf:ma_heute_wartet` | `"an"` | absente | POSER |
| — | u0ki | `verlauf.ein_lesen` | `"an"` | absente | POSER |
| — | u0ki | `fuhrpark:schaden_jedes_fahrzeug` | `"an"` | absente | RETIRÉE (retour des droits, ordre du propriétaire, prod 18:20:59Z, M6 n6g3) |
| — | 125n | `notify:id_stabil` | `"ein"` | absente | POSER |

### V5b — droits / connexion / écriture (M4 9g3q) : UNE clé à la fois, err24 +2 entre chaque, dans cet ordre

Ordre : du moins risqué au plus large. Chaque pas a son md5 (tableau des md5).

### V5b.1

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V5b.1 | INV | `anschlaege:nur_besetzte_rollen` | `"an"` | absente | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés) |

Rôles touchés : Schwarzes Brett : les RÔLES sans titulaire sont écartés des destinataires (SchwarzesBrett.jsx, anschlaege/logic.js besetzteRollen). Personne ne perd un droit ; ceux qui publient voient moins de rôles cibles.

### V5b.2

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V5b.2 | INV | `rechte:verdienst_eigen_leer` | `"an"` | absente | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés) |

Rôles touchés : Le standard du droit `sonder.verdienst_eigen` (Mitarbeiter-App) devient vide dans l'éditeur. Aucun écran ni garde ne le lit (fiche, banc ⑤) → 0 effet visible ; change ce que l'éditeur propose.

### V5b.3

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V5b.3 | INV | `koordination:loeschen_nur_poseur` | `"an"` | absente | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés) |

Rôles touchés : Tâches (Koordination) : SEUL le profil qui a donné la tâche peut la supprimer (hooks.js todoLoeschen). PERDENT : tous les autres profils qui voient la corbeille (aujourd'hui ils pouvaient supprimer la tâche d'un autre).

### V5b.4

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V5b.4 | INV | `auth:passwort_zehn` | `"an"` | absente | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés) |

Rôles touchés : Changement de mot de passe (2 chemins de App.jsx) : minimum 10 caractères au lieu de 6. TOUS les comptes, au moment où ils changent leur mot de passe ; les mots de passe existants et la connexion ne changent pas.

### V5b.5

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V5b.5 | INV | `material:bestand_streng` | `"an"` | absente | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés) |

Rôles touchés : Material, inventaire (fiche ✎ et champ bestand de la table) : un Gesamtbestand incohérent est REFUSÉ à l'écriture (bestandStreng.js). PERDENT : les profils qui écrivent l'inventaire (écriture refusée si incohérente). Rend aussi la Bestandskorrektur du n°47 observable.

### V5b.6

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V5b.6 | INV | `unterkunft:schreibrechte` | `"an"` | absente | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés) |

Rôles touchés : Unterkunft : la surcharge des droits d'écriture des Stammdaten (ukSchreibRechte) est passée aux écrans UK (Übersicht, Häuser, Entscheidung). Profils Verwaltung / Unterkunft : l'écriture suit la surcharge au lieu du défaut.

### V5b.7

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V5b.7 | INV | `rechte:modul_kein_gemeinsam` | `"an"` | absente | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés) |

Rôles touchés : Éditeur « Module je Profil » : quand l'administration met TOUS les modules d'un Bereich partagé sur Kein/Lesen, l'écriture est VRAIMENT retirée (avant : elle revenait sur « Schreiben » à l'enregistrement). PERDENT : les profils visés par ce réglage.

### V5b.8

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V5b.8 | INV | `rechte.je_konto` | `"ein"` | absente | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés) |

Rôles touchés : Droits PAR COMPTE (lib/rechte.js jeKontoGilt + onglet RechteJeKonto ; serveur 20261113432720) : la ligne du compte connecté s'AJOUTE aux droits du rôle. GAGNENT : les comptes qui ont une ligne propre. Valeur "ein" (pas "an").

### V5b.9

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V5b.9 | jcvr | `rechte:menue_erst_nach_tabelle` | `"an"` | absente | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés) |

Rôles touchés : TOUS les rôles (rechteSpeicher.js:142, MENUE_LESER = `schalterAn(d) === true`) : le menu ne s'affiche qu'après lecture de la table des droits. PERDENT : rien d'autorisé ; risque = menu vide si la table ne se lit pas → err24 +2 et visuel NAV37 sur 2 rôles.

### V5b.10

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V5b.10 | u0ki | `ma:schutz_kontoart` | `"an"` | absente | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés) |

Rôles touchés (fiche docs/schalter/ma-schutz-kontoart.md « Qui perd quoi à AN ») : comptes Mitarbeiter → rien, ils restent protégés même si une ligne `mitarbeiter` existe ; comptes Dispo → inchangés ; qui a « Rechte ändern » → PERD le droit de cocher dans la colonne Mitarbeiter un droit non prévu pour le Mitarbeiter (42501) ; anon → rien. Valeur : client rechteMaSpalte.js:18 schalterAn, serveur 433010:65/92 `= 'an'`. Lecture seule avant : `select count(*) from role_permissions where rolle='mitarbeiter'`. Retour : § Basculer / retour.

### V5b.11

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V5b.11 | lohn-04 (8tl3) | `rollen:loehne_nur_saetze_lesen` | `"ein"` | absente | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés) |

Rôles touchés (fiche docs/schalter/rollen-loehne_nur_saetze_lesen.md, § Retour présent) : lecteur roles.js:570 loehneOhneRecht → rollenSchalterAn `=== "ein"`. PERDENT la vue « loehne » (Stammdaten › Stundenlöhne, même par lien) : QM et tout profil sans `lohn.saetze_lesen` à qui la matrice donne `ansicht.loehne`. INCHANGÉS : master, chefin, lohn (droit par défaut). « lohnauto » non touché. À lire avant : la matrice vivante donne-t-elle `ansicht.loehne` à QM ? Retour : `value - 'rollen:loehne_nur_saetze_lesen'` (relu en 5 min).

### V5b.12 — porte C15 e18_01 (M4 wj79, ex-V5b.11, reste DERNIER des droits) : PAS une clé read_from, la carte ne change pas

| n° | item | geste | valeur | prod (lu 09:53Z, M4/M6) | état |
|---|---|---|---|---|---|
| V5b.12 | D3/T1-R3 (A4, GF-16) | `update public.app_state_c15_schalter set scharf = true where tuer = 'e18_01'` | `scharf = true` | ligne présente, scharf = false ; 432920 posée | ANNULÉE (ordre du propriétaire 18:14Z, M6 qf71 : droits intouchés ; était « dernier des droits ») |

Rôles touchés (fiche docs/schalter/koordination-aufgaben-garde.md § Qui perd quoi ; mig 432920 l.70-87) : session Dispo seulement, part `todos`/`berichte` de state:koordination. Ne perdent RIEN : administrator, geschaeftsfuehrung (sonder.koordination_ueber) ; teamleiter garde `pruefung_aufheben`. PERDENT, sur les Aufgaben qu'ils n'ont PAS données, les 13 profils avec schreiben.koordination (einsatzleiter, fahrgemeinschaft, fuhrpark, kraftstoff, ln_manager, lohn, materialwirtschaft, projektmanager, qualitaetsmanagement, statistiker, teamleiter, unterkunft, verwaltung) : validation finale, storno, réouverture d'un état final, changement de donneur, effacement ; et l'effacement des rapports d'une autre Abteilung → 42501. Ils gardent tout sur leurs tâches et l'« erledigt » de ce qu'ils portent. L'écran fait déjà ces contrôles côté client. Service_role et sessions MA : inchangés.
Retour : `update public.app_state_c15_schalter set scharf = false where tuer = 'e18_01'` (fiche l.52) ; retour complet = ROLLBACK de l'en-tête de 432920. Contrôle : err24 +2 ; un essai Dispo (donneur ≠ porteur) au visuel NAV37 ; relire la ligne `select tuer, scharf from app_state_c15_schalter where tuer='e18_01'` avant/après.

### HORS V5 (19)

| clé | état | cause |
|---|---|---|
| `planung:kaskade_foto_h3` | HORS → 44 | M4 u0ki : V5 seulement avec fiche Zurück ; la fiche planung-kaskade-foto-h3.md n'a PAS de § Zurück/Retour (CTRL) |
| `ma:homonym_kein_namensrueckfall` | HORS → 44 | M4 u0ki : la fiche ma-homonym-kein-namensrueckfall.md n'a PAS de § Zurück (seulement « Allumage ») ; à AN, les nouvelles entrées s'écrivent « <tag>_<maId> » : le retour n'est pas neutre |
| `geld_sicht.doku`, `geld_sicht.vorschuss`, `geld_sicht.potenzial`, `archive_auf_abruf` | → 44 | M4 u0ki |
| `ln_ma_digital` | HORS (rien à poser) | frein INVERSÉ : 20261111306100:24 `is distinct from 'aus'` = actif par absence ; « ein » n'ajoute rien (Fable 8tl3, relu CTRL) |
| `ln:sakra_aendern` | HORS → 44 | M4 125n : ordre de la migration 433490:25-26 (ma:schutz_kontoart, puis le droit à l'écran, puis la clé) ; écran P94 absent |
| `kaskade_journal` | HORS | domaine de STOCKAGE (kaskadeZeileAn → schreib_zeile.kaskade_journal) → bloc APRÈS-43 |
| `notifv2` | HORS | domaine de STOCKAGE (notifZeileAn → schreib_zeile.notifv2) → bloc APRÈS-43 |
| `plan_index` | HORS | domaine de STOCKAGE (zeileSchreibenAn → schreib_zeile.plan_index) → bloc APRÈS-43 |
| `planung:arbzg_nacht` | EXCLU | ArbZG : clé de nuit P42, « restent AUS » ordre du propriétaire (PLAN-3 l.148 P121) |
| `potenzial` | HORS | pas une clé : la clé est `geld_sicht.potenzial` (geldSichtAn, === "ein", clé CONSTRUITE) ; famille geld_sicht.* voisine de UK-14 (abandon) → à instruire |
| `vorschuss` | HORS | pas une clé : la clé est `geld_sicht.vorschuss` (geldSichtAn, === "ein", clé CONSTRUITE) ; famille geld_sicht.* → à instruire |
| `akten` | HORS | valeur non prouvée (lecteur : ) |
| `bestaetigung:erinnerung_ep_server` | HORS (rien à poser) | frein actif par absence (Fable 8tl3) ; valeur d'allumage non prouvée |
| `dokumente:fristen_server` | HORS (rien à poser) | frein actif par absence (Fable 8tl3) ; valeur d'allumage non prouvée |
| `dossiers` | HORS | valeur non prouvée (lecteur : ) |
| `fuhrpark:schaden_nur_eigenes_fahrzeug` | HORS | serveur 20261113432330:182 'an' ; LIÉE à FZ-16 (type G, schaden_jedes_fahrzeug) → avec son geste, pas en vague |
| `kv.spiegel_fehler_alarm` | HORS → 44 | valeur PROUVÉE "ein" (433230:105 `<> 'ein'`), mais aucune fiche docs/schalter (ETAT-CIBLE fiche: null), donc pas de § Retour ; elle envoie une cloche + push à dispo:chefin par pg_cron (M4 125n, tranché CTRL) |
| `ln:unterschrift_server` | HORS (rien à poser) | frein actif par absence (Fable 8tl3) ; valeur d'allumage non prouvée |
| `plan_week` | HORS | valeur non prouvée (lecteur : ) |
| `planung:archivierte_woche_gesperrt` | HORS → 44 | valeur PROUVÉE "an" (432890:35 `= 'an'`), mais la fiche citée par la migration n'existe pas (ETAT-CIBLE fiche: null) ; sans effet tant que planung:woche_archivieren = "aus" en prod (carte l.374) (M4 125n, tranché CTRL) |
| `push:abo_erinnerung` | HORS (rien à poser) | frein actif par absence (Fable 8tl3) ; valeur d'allumage non prouvée |
| `unterkunft:fristen_server` | HORS (rien à poser) | frein actif par absence (Fable 8tl3) ; valeur d'allumage non prouvée |
| `unterweisung:fristen_server` | HORS (rien à poser) | frein actif par absence (Fable 8tl3) ; valeur d'allumage non prouvée |
| `verwaltung_dokumente` | HORS | valeur non prouvée (lecteur : ) |

### V6 — paie (M5 ECARTS-PAIE-V6, relu paiea39-r ; M4 9g3q) — 13 clés, DANS CET ORDRE (bulletin_bis_heute en dernier : seul montant)

Valeurs vérifiées par CTRL sur 3 (aussendienst `=== "ein"` AussendienstKnopf.jsx:28 ; erzwungen_mit_notiz schalterAn@backendFlag repository.js:450 ; buero_freigabe_tueren schalterAn buero.js:1446) ; les 8 autres = L1 (schalterAn) selon M5. Mois témoin : le mois en cours, pour bulletin_bis_heute (PDF avant / après).

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| V6.1 | INV | `abschluss.erzwungen_mit_notiz` | `"an"` | absente | POSER |
| V6.2 | INV | `abschluss.durchfuehrung_pflicht` | `"an"` | absente | POSER |
| V6.3 | INV | `lohn:freigabe_sperre_lesefehler` | `"an"` | absente | POSER |
| V6.4 | INV | `lohn:buero_freigabe_tueren` | `"an"` | absente | POSER |
| V6.5 | INV | `lohn:vma_regel_geschlossen` | `"an"` | absente | POSER |
| V6.6 | INV | `lohn.aussendienst_monatssperre` | `"ein"` | absente | POSER |
| V6.7 | INV | `lohn:azk_lesefehler_sperre` | `"an"` | absente | POSER |
| V6.8 | INV | `lohn:azk_vormonat_grund_folgemonat` | `"an"` | absente | POSER |
| V6.9 | INV | `lohn:pruef_vertrag_volumen` | `"an"` | absente | POSER |
| V6.10 | INV | `abschluss:lohnkosten_beim_abschluss` | `"an"` | absente | POSER |
| V6.11 | buom | `fuhrpark:bussgeld_abzug` | `"an"` | absente | POSER |
| V6.12 | buom | `abwesenheit:krank_df_zuruecknehmen` | `"an"` | absente | POSER |
| V6.13 | INV | `lohn:bulletin_bis_heute` | `"an"` | absente | POSER |

HORS V6 : `lohn_nachweis_festsatz_zeile` → 44 (M4 9g3q ; M5 : déplace de l'argent entre deux lignes du document remis au salarié, décision du propriétaire non tracée, limite connue).

## Ordre INTERNE de V3/V4 (M5, ECARTS-PAIE-43 § (c)) — à suivre clé par clé dans la vague
1. `lohn:abrechnung_nur_lohn` (V3) avant `zeitbefund:abrechnung_ohne_sid` (V4) — tenu par l'ordre des vagues.
2. `lohn:bestaetigt_ein_richter` (V3) avant D14 (V4) — tenu.
3. `lohn:feiertag_stundengenau` avant `lohn:einstellungen` (V3).
4. `lohn:minuten_seit_basis_berlin` (⑦) avant `lohn:entscheide_1111_uhrzeit` (C) (V4).
5. `lohn:algo_okt_1114` (V3) × C et ⑦ (V4) : lire le témoin V4 en le sachant (nuit du 25.10, Büro).
6. `lohn:nachweis_eigene_zeilen_1114` (V3) puis `lohn:grundlohn_je_satz` (V4).
7. `zeit:zf_mineurs` est HORS (44) ; `lohn:algo_okt_1114` seule dans `jeTag`.
8. `lohn:urlaub_kuerzung_ausblenden` puis `lohn:urlaub_kuerzung_entscheidung` ; Entscheidung : HORS → 44 (M4 c0z9).
9. `lohn:sperre_failclosed` et `lohn:buero_ueberlappung_server` avant `buero:monat_uebernehmen_sammel`.
10. `stunden_ohne_plan_write` → `eigen_eintrag` → **`eigen_zeile` EN DERNIER de la V3** (M4 ax4s), seulement avec son écart nommé dans les deux mois témoins ; (433300 et 433120 posées avant : déjà en prod).
11. `kv_spiegel` (geste) → `schreib_zeile.azkeinstellungen` → `lies_zeile.azkeinstellungen` : HORS des vagues.
12. `lohn:teamleiter_lesen` : HORS → 44 (M4 c0z9). Au 44 : UN seul geste, les 3 droits par l'écran des droits, **SANS rejouer 433690** (M5 f3o4, M4 ax4s). ~~poser la clé PUIS rejouer 433690~~ ; la vue `loehne` dépend aussi de `rollen:loehne_nur_saetze_lesen` (hors dossier).
13. Contrat : `lohn:vertragwechsel_rueckwirkend`, `lohn:vertrag_verlauf_nachtrag` avant les lecteurs « vertrag_am » (voir M5 § (c) 13).
Mois témoins (M5) : **octobre 2026 rouvert ET décembre 2026**, calcul par l'app, jamais par SQL.
