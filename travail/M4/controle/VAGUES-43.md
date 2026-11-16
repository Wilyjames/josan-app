# VAGUES DU 43 — liste exacte des clés (CTRL, 2026-11-16T08:18:26Z)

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
- Toutes les clés à POSER sont **absentes** de la carte prod : aucune valeur existante n'est remplacée (540 + 98 = 638).

## md5 des cartes cibles (même mise en forme que le fichier prod ; la re-sérialisation de la carte prod redonne bien 5aa5ab24732f)

| après | clés posées | total | md5 |
|---|---|---|---|
| V1 | 23 | 563 | db2b7dcd073d |
| V2 | 5 | 568 | 333deceb9903 |
| V3 | 37 | 605 | 8c95664de608 |
| V4 | 33 | 638 | 4b529a3e6357 |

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
| 22 | P113 | `arbeitsunfall:foto_nur_verbandbuch` | `"an"` | absente | POSER |
| 20 | P111 | `komm:nur_eigene_nachrichten` | `"an"` | absente | POSER |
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
| 23 | P114 | `dokumente:ma_beteiligt_schluessel` | `"ein"` | absente | POSER |
| 24 | P115 | `kvs:dokumente` | `"tables"` | absente | POSER |
| 19 | P110 | `mae:client` | `"an"` | absente | POSER |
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
| 40 | PN-17 | `chantier:spiegel_lesen_wie_kv` | `"an"` | absente | POSER |
| 7 | A10 | `fuhrpark:fuehrerschein_tl_el` | `"an"` | absente | POSER |

### V2

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| 32 | SM-05 | `smart.auftragsbuch_server` | `"ein"` | absente | POSER |
| 33 | SM-06 | `josan.gedaechtnis` | `"ein"` | absente | POSER |
| 36 | SM-10 | `smart.kein_modell` | `"ein"` | absente | HORS-44 (M4 c0z9) |
| 18 | P109 | `plan.sperre_serveur` | `"ein"` | absente | POSER |
| 18 | P109 | `plansperre.je_funktion` | `"ein"` | absente | POSER |
| 18 | P109 | `funktion.code_normalisieren` | `"ein"` | absente | POSER |


### V3

| n° | item | clé | valeur qui allume | prod 07:20Z | état |
|---|---|---|---|---|---|
| 1 | P62 | `lohn:abrechnung_nur_lohn` | `"an"` | absente | POSER |
| 1 | P62 | `buero:alter_monat_sperre` | `"an"` | absente | POSER |
| 1 | P62 | `lohn.abzug_folgemonat` | `"ein"` | "ein" | DÉJÀ |
| 2 | P63 | `lohn:feiertag_stundengenau` | `"an"` | absente | POSER |
| 2 | P63 | `lohn:minijob_baustelle_mindest` | `"an"` | absente | POSER |
| 2 | P63 | `lohn_grundlage_ausgleich` | `"ein"` | absente | POSER |
| 2 | P63 | `lohn:bestaetigt_ein_richter` | `"an"` | absente | POSER |
| 2 | P63 | `lohn:urlaub_ohne_vertrag_unbezahlt` | `"an"` | absente | POSER |
| 4 | P65 | `lohn.abschluss_journal_nur_anfuegen` | `"ein"` | absente | POSER |
| 4 | P65 | `stunden_ohne_plan_write` | `"ein"` | absente | POSER |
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
| 3 | P64 D14 | `lohn:glocken_nur_lohn` | `"an"` | absente | POSER |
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
