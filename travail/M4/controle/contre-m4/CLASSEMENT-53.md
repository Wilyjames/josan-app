# CLASSEMENT des 53 chaînes NON-CLASSEES-8b2c (CTRL, 2026-11-16T09:38:08Z, ordre M4 jcvr)

Code : 8b2c35a640. Total : **12 POSER · 16 HORS · 25 PAS UNE CLÉ = 53** (09:38Z, heure du commit : verlauf_nutzung passe de PAS UNE CLÉ à HORS, après la 3e passe M6 yddn et M4 2bi8). Résultat : 0 chaîne non classée.

## POSER (12) — toutes absentes de la carte prod 07:20Z, aucune déjà dans VAGUES-43
| chaîne | valeur | preuve (lecteur exécuté) | vague |
|---|---|---|---|
| anmeldung:speicher_voll_raeumen | "an" | backendFlag.js:386 GEMERKTE_SCHALTER ; schalterAnGemerkt l.398-401 `konfig[domain] === "an"` | V5 |
| dokument:freigabe_je_fassung | "an" | lnL2Schalter.js:25 ; l.31 `schalterAn(key) === true` (schalterKarte → "an") | V5 |
| dokument:unterschrift_nach_freigabe | "an" | lnL2Schalter.js:26 ; l.31 | V5 |
| ln:annehmen_nach_zuordnung | "an" | lnL2Schalter.js:24 ; l.31 | V5 |
| ln:papier_pruefen | "an" | lnL2Schalter.js:23 ; l.31 | V5 |
| ln:postfach_tafel | "an" | lnL2Schalter.js:22 ; l.31 ; lu postfach.js:703 | V5 |
| ln:folge_ln | "an" | lnL1Schalter.js:14 ; l.20 `schalterAn(key) === true` | V5 |
| ln:digital_hinweis | "an" | lnL1Schalter.js:15 ; l.20 | V5 |
| ma:heute_karte | "an" | maHeuteKarte.js:84 HEUTE_KARTE_SCHALTER, App.jsx lit schalterAn(...) | V5 |
| ma:startpunkt_meldung | "an" | startpunktMeldung.js:45 STARTPUNKT_SCHALTER (schalterAn) | V5 |
| perf:ma_heute_wartet | "an" | maStartPlan.js:138 MA_HEUTE_SCHALTER → perfSchalterAn → schalterAn | V5 |
| rechte:menue_erst_nach_tabelle | "an" | rechteSpeicher.js:142 MENUE_LESER = `schalterAn(d) === true` | **V5b.9** (droit) |

## HORS (16)
| chaîne | cause |
|---|---|
| kvs:azkeinstellungen, kvs:baustellenfotos, kvs:baustellenfotos_papierkorb, kvs:dateien_archiv, kvs:dateien_status, kvs:datencenter, kvs:dokumentation_regeln, kvs:dokumentkatalog, kvs:fileindex, kvs:ln_postfach, kvs:monatsabschluss (11) | mode de STOCKAGE (kvLeseQuellen.js:11-23, modusFuer → kv/dual/tables), pas un allumage d'écran → bloc APRÈS-43 / 44 |
| dossiers:cas | mode d'écriture CAS (valeurs "eintrag"/"fiche", mig 20261031070100 ; 171200:8) → bloc stockage APRÈS-43 |
| chat:teamchat_drossel_max | réglage NUMÉRIQUE serveur (1…200, absent = 20 ; docs/schalter/chat-teamchat-id-drossel.md:21-33). Le défaut suffit : rien à poser (lié n°55) |
| geld_sicht.material | famille geld_sicht, UK-14 ABANDON → ne pas poser |
| verlauf_marke | COUPE-CIRCUIT inverse : verlaufMarke.js:49 `=== "aus"` coupe ; absent = actif. Rien à poser |
| verlauf_nutzung | COUPE-CIRCUIT inverse : verlaufNutzung.js:25 `= "aus"` coupe, standard AN. Rien à poser (aussi nom de RPC) |

## PAS UNE CLÉ (25)
| chaîne | preuve |
|---|---|
| <d>:blob, <d>:cas, <domaine>:cas, <domaine>:kv, kvs:<d>, kvs:<domaine>, eigen_eintrag.<schluessel>, eigen_zeile.<grundschluessel>, eigen_zeile.<grundschluessel der Spec>, feld_merge.<domaene>, geld_sicht.<partie>, lies_zeile.<cle>, lies_zeile.<d>, schreib_zeile.<cle>, schreib_zeile.<d>, schreib_zeile.<domaene> (16) | GABARITS de commentaire (chevrons) ; les clés réelles de ces familles sont déjà dans V1–V6 ou HORS |
| app:uk-bedarf:geo-extern | localStorage de l'appareil (ukBedarf.js:89-101 getItem/setItem), pas read_from |
| koordination:aufgaben_garde | clé RETIRÉE avant pose (mig 20261113432920 l.7-9, M4 ib1d) : remplacée par la porte C15 e18_01 |
| ma.heute, ma.kopf, ma.team | repli « alt » de CET appareil (diagnose/sammler.js:64, heuteSchalter.js) |
| dateiId | champ de données (diagnose/gate-sweep.json) |
| std | champ Stammdaten (stammdatenTabellen.js:269) |
| v2:outbox_idb | localStorage === "1" (outboxIdb.js:30) |
| v2:schreib_quittung | localStorage (storage.js:2690-2704) |

## Effet sur VAGUES-43
V1–V4 inchangés (801220a38c1e / c8ef21ace887 / f8f24eef8ce6 / d2b98aed4eaa). V5 = 166 clés → 7ec3889fc3cf ; V5b.1..8 → 7c053dfcee90 … 1e7f5a07a541 ; V5b.9 → 6f7b96fbe244 ; V6 → 693d251418a7 (827 clés).
Recommandation CTRL : V5 garde son verrou après visuel NAV37 sur la carte 7ec3889fc3cf ; les 7 clés ln:/dokument: touchent la LN-Tafel → visuel LN dans la série V5.
Scanner : v3 (constantes exportées + lecteurs MENUE_LESER/GEMERKTE_SCHALTER/ERZWUNGEN) = étape suivante → INVENTAIRE v3.

## Hors des 53 (3e passe M6 yddn)
- `archive_auf_abruf` (planung.js:133, BOOLÉEN true) : V5 seulement avec une fiche et `true` en JSON (M4 2bi8) ; sans fiche → 44. Reco CTRL : 44 (pas de fiche à cette heure).
- `geld_sicht.<teil>` : valeurs de teil à lister dans l'INVENTAIRE v3.
