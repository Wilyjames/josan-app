# INVENTAIRE EXHAUSTIF des clés read_from — v3 (CTRL, 2026-11-16T09:43:37Z) — gel 4672bbf22b + hotfix 8b2c35a640

Demande : M4 iule (09:12Z), phrase du propriétaire « Tu es sûr de n'avoir rien oublié d'allumer ? ».

## v3 (2026-11-16T09:43:37Z) : ce qui change (M4 jcvr, M6 yddn, DIAG 6wwl)
- **Scanner v3** : outils-ctrl/inventaire-cles.cjs, sur 8b2c35a640. 443 chaînes client. Il voit maintenant :
  - (1) les constantes importées sous un autre nom ;
  - (2) les constantes `*_SCHALTER` exportées et lues ailleurs (ln:*, dokument:*, ma:heute_karte, ma:startpunkt_meldung, perf:ma_heute_wartet, rechte:menue_erst_nach_tabelle, anmeldung:speicher_voll_raeumen) ;
  - (3) les listes `*SCHALTER*`/`*LESER*` (Object.freeze([...]), new Set) ;
  - (4) les accès par propriété `readFromKarte().x`, `read_from.x`, `konfig.x`, `value.x` ;
  - (5) les valeurs non-chaîne (`=== true`) ;
  - (6) les clés construites, `"préfixe." + param` ou `` `préfixe.${param}` ``, dans un lecteur, avec les arguments littéraux des appels.
- **Résultat contre l'inventaire v2, VAGUES-43, CLASSEMENT-53 et la carte prod** : 35 chaînes nouvelles. Une seule est une vraie clé.
  - `geld_sicht.doku` (geldSicht.js:35-36 `=== "ein"`, lue l.61) : **HORS**, famille geld_sicht (voir plus bas).
  - 20 noms de RPC (frische.js:100 TEAM_LESER), 7 domaines temps réel (echtzeitKarte.js:227 ECHTZEIT_OHNE_LESER), 2 droits Kraftstoff (KRAFTSTOFF_LESERECHTE) : **PAS UNE CLÉ**.
  - `muster`, `rundung` (objet konfig Lohn, pas read_from) et `size`, `slice`, `values` (méthodes de Map/Array) : **PAS UNE CLÉ**.
- **Clés lues par propriété (M6 yddn)** :
  - `archive_auf_abruf` (planung.js:133, `=== true`, booléen JSON) : V5 seulement avec une fiche, sinon 44 (M4 2bi8). Reco CTRL : **44**.
  - `verlauf_marke` (verlaufMarke.js:49) et `verlauf_nutzung` (verlaufNutzung.js:61) : coupe-circuits `=== "aus"`, **HORS**.
- **geld_sicht.<teil>** : les valeurs de teil sont GELD_SICHT_TEILE (geldSicht.js:32) = material, vorschuss, potenzial, doku. Les 4 clés `geld_sicht.*` s'allument avec `"ein"`. material = UK-14 ABANDON ; vorschuss, potenzial et doku = HORS, à instruire au 44.
- **Contre-liste M4 (53)** : classée dans contre-m4/CLASSEMENT-53.md (12 POSER, 16 HORS, 25 PAS UNE CLÉ). **0 chaîne non classée.**
- **Citations corrigées** : les 10 lignes à drapeau automatique ont été relues contre DECISIONS. 9 étaient fausses. Elles sont corrigées dans la table : l.33, 35, 63, 70, 75, 120, 123, 159, 211. Seule l.206 (UK-05, « après 43 », DECISIONS:221) était juste.
  - À signaler : `fuhrpark:schaden_jedes_fahrzeug` a une décision d'allumage (n°7, train 38). Elle est absente de prod, donc c'est un GESTE du propriétaire en attente.
- Limite qui reste : une clé construite hors d'un lecteur reconnu (préfixe + variable dans une fonction sans nom de lecteur) peut manquer.

## Méthode (reproductible)
- **Client** : `node travail/M4/controle/outils-ctrl/inventaire-cles.cjs <worktree au gel>` — analyse AST (espree) de src/ hors bancs : appels de lecteurs (schalterAn, luAn, lohnMineurAn, lohnEntscheidAn, smartSchalterAn, *SchalterAn, modusFuer, backendFuer, kvAus, schreibZeile, liesZeile…) avec argument littéral OU constante résolue ; accès `konfig[…]`/`karte[…]`/`readFrom…[…]` ; dictionnaires `*SCHALTER*`/`*MINEURS*`. Contrôle : il retrouve les 3 clés Projekte de M4, kvs:dokumente (modusFuer), material:stueck_familien, les clés via luAn / lohnSchalter1114.
- **Serveur** : migrations qui citent read_from : `value ->> '<clé>'`, `*_schalter_an('<clé>')`, comparaisons `= 'an'|'ein'|'tables'` (commentaires SQL retirés ; bruit retiré : art, id, jahr, nummer).
- **Résultat** : client 345 clés, serveur 184. Contre la carte prod 07:20Z (5aa5ab24732f) et VAGUES-43 : **218 clés ni allumées ni dans une vague** (176 client, 42 serveur seul).
- Limite : une clé lue par un chemin que le scanner ne connaît pas (nom de lecteur inédit, clé construite par concaténation, ex. `eigen_zeile.${…}`) peut manquer. Les familles construites sont traitées à part.

## Les 3 clés Projekte de M4
| clé | lecteur | valeur | fiche docs/schalter | proposition |
|---|---|---|---|---|
| `projekte:nachtrag_zahlung` | schalterAn (ProjekteBereich.jsx:1130, 6 lectures) | `"an"` | **aucune** | V1, après une fiche avec § Zurück |
| `projekte:nachtrag_storno` | karteSchalterAn = schalterAn de lib/schalterKarte.js (nachtrag.js:151) | `"an"` | **aucune** | idem |
| `projekte:ist_korrektur_perioden` | schalterAn(PN19_SCHALTER) (logic.js:289) | `"an"` | **aucune** | idem |
md5 PRÉ-CALCULÉS si elles entrent en V1 : V1 **801220a38c1e** · V2 c8ef21ace887 · V3 f8f24eef8ce6 · V4 d2b98aed4eaa (à la place de db2b7dcd073d / 333deceb9903 / 8c95664de608 / 4b529a3e6357).

## Recommandation CTRL (M4 tranche)
1. **Ne pas bloquer V1–V4** : leurs 98 clés sont vérifiées une à une ; l'inventaire ne les change pas (sauf les 3 Projekte si M4 les met en V1 → md5 ci-dessus).
2. Les clés **HORS** ci-dessous (34) : cause nommée (drapeau du plan : refus / ArbZG / 44 / APRÈS-43 ; bascule de stockage ; ni fiche ni plan).
3. Les **197 « À TRANCHER »** (185 écran, 12 paie) : fiche présente mais AUCUN item d'allumage dans VAGUES-43. Je ne les pose pas d'office : chacune demande la valeur prouvée dans le code (79 sans valeur lisible dans la fiche), le § Zurück, l'atteignabilité NAV37, et pour la paie (12) l'écart nommé M5. Proposition : une **V5 (écrans)** et une **V6 (paie)** APRÈS V4, bâties comme V1–V4, sur la liste que M4 retient ici.

## Contre-liste M6 (travail/M6/T43/CONTRE-LISTE-CLES-43.md, 70 chaînes) — croisée
- 49 → dans la table ci-dessous ; 7 → déjà dans VAGUES-43 (posées ou HORS-44) ; 5 → trouées par le scanner v1, maintenant dans la table ;
- **9 → PAS UNE CLÉ read_from** (preuve dans le code du gel) : `chat:schreiben` (verrou d'écriture sSeriell, chat/repository.js:1444), `fuhrpark:einstellungen` (ref d'une trace, fuhrpark/repository.js:592), `josan:ankunft` (clé sessionStorage, lib/ankunft.js:16), `josan:anzeige` (clé locale UI_LOKAL_KEY, geraete-schluessel.js:27), `josan:kundenmodus` (KUNDENMODUS_KEY, geraete-schluessel.js:53), `josan:navigation` (MERK_KEY, navigation/merkliste.js:20), `josan:unterwegs` (nom d'événement, unterwegs-mappe.js:164), `team:alle` (schlüssel d'une RPC de réactions, dispoteam/kommServer.js:175), `unterkunft:problem_fall` (commentaire seul, unterkunft/repository.js:2542 ; aucune lecture client ni migration).

## Table (231 lignes)
| clé | lecteur (1er) | lieu | fiche | Zurück | valeur (fiche, sinon code) | proposition | cause |
|---|---|---|---|---|---|---|---|
| `abschluss.durchfuehrung_pflicht` | appel:schalterAn | src/modules/lohn/components/LohnBereich.jsx:553 | abschluss-durchfuehrung-pflicht.md | non | `"an"` | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `abschluss.erzwungen_mit_notiz` | appel:schalterAn | src/modules/abschluss/repository.js:450 | abschluss-erzwungen-mit-notiz.md | non | `"an"` | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `abschluss.laufender_monat_zu` | appel:schalterAn | src/modules/abschluss/repository.js:462 | abschluss-laufender-monat-zu.md | non | `"an"` | **HORS** | v3 : citation corrigée. DECISIONS:293 dit « ST-04 COUVERT pour l'écran : la clôture du mois courant est déjà refusée au gel ». C'est le COMPORTEMENT, pas un refus de la clé. Reste HORS : le geste est déjà au gel (MonatsAbschluss.jsx:181). |
| `abschluss:lohnkosten_beim_abschluss` | appel:schalterAn | src/modules/statistik/lohnkosten.js:444 | abschluss-lohnkosten-beim-abschluss.md | oui | `"an"` | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `abwesenheit:krank_df_zuruecknehmen` | appel:schalterAn | src/modules/abwesenheit/krankDfSchalter.js:14 | abwesenheit-krank-df-zuruecknehmen.md | non | ? | **À TRANCHER (paie)** | v3 : citation corrigée. DECISIONS:160 dit « derrière une clé AUS, AUS = la prod d'aujourd'hui ». Ce n'est pas « après 43 ». |
| `abwesenheit:zurueck_ehrlich` | appel:luAn | src/modules/abwesenheit/repository.js:260 | abwesenheit-zurueck-ehrlich.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `anforderungen.antwort_vor_ort` | appel:schalterAn | src/modules/anforderungen/fuerDichAnsicht.js:67 | anforderungen-antwort-vor-ort.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `anforderungen.austritt_filter` | appel:schalterAn | src/modules/anforderungen/components/DispoAnforderungen.jsx:50 | anforderungen-austritt-filter.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `anschlaege:nur_besetzte_rollen` | appel:schalterAn | src/modules/anschlaege/components/SchwarzesBrett.jsx:32 | anschlaege-nur-besetzte-rollen.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-5-RATTRAPAGE.md:73 |
| `antraege:gespraech_teamleiter` | appel:schalterAn | src/modules/antraege/logic.js:1110 | antraege-gespraech-teamleiter.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:90 |
| `antraege:vorschuss_storno_gleicher_monat` | appel:schalterAn | src/modules/antraege/schalter.js:5 | antraege-vorschuss-storno-gleicher-monat.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `arbeitsunfall:unfall_ohne_fileindex` | appel:schalterAn | src/lib/files.js:112 | arbeitsunfall-unfall-ohne-fileindex.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `audit:kennzahlen_schirm` | appel:schalterAn | src/modules/kennzahlenSchirm/schalter.js:11 | audit-kennzahlen-schirm.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `audit:mappe_pdf` | appel:schalterAn | src/modules/audit/components/AuditMappe.jsx:520 | - | - | ? | **À TRANCHER** | SANS fiche ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:303 |
| `auth:passwort_zehn` | appel:authSchalterAn | src/legacy/App.jsx:129 | auth-passwort-zehn.md | oui | `"an"` | **À TRANCHER** | fiche + Zurück ; plan M4/controle/VERLAUF-CTRL.md:5259 |
| `chat:alle_entfernen_leitung` | appel:schalterAn | src/modules/chat/alleEntfernen.js:53 | ETAT-CIBLE.json | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:7270 |
| `cockpit:metier` | appel:schalterAn | src/modules/cockpitMetier/schalter.js:11 | cockpit-metier.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `datencenter:fakt_ohne_ids` | appel:schalterAn | src/modules/datencenter/zurueckstellung.js:77 | datencenter-fakt-ohne-ids.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `datencenter:nur_sichtbare_quellen` | appel:schalterAn | src/modules/datencenter/hooks.js:144 | datencenter-nur-sichtbare-quellen.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `datencenter:plan_erledigt_bleibt` | appel:schalterAn | src/modules/datencenter/components/DatencenterSituationen.jsx:62 | datencenter-plan-erledigt-bleibt.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `db:pflichten` | cmp:ein | src/modules/ln/rechnungLnPflicht.js:22 | ETAT-CIBLE.json | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-2-DROITS-SERVEUR.md:192 |
| `doku` | appel:geldSichtAn | src/lib/geldSicht.js:61 | ETAT-CIBLE.json | oui | ? | **HORS** | drapeau plan : abandon,après 43,refus (M4/plan/PLAN-3-PLAN-MA-LN.md:26) |
| `dokumente:koepfe` | cmp:aus | src/lib/dokument/listenLeser.js:43 | - | - | ? | **HORS** | ni fiche ni plan → à instruire (44) |
| `dokumente:korrektur_feld_recht` | appel:schalterAn | src/lib/dokument/korrekturFeldRecht.js:53 | dokumente-korrektur-feld-recht.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:19169 |
| `durchfuehrung.abschluss_pruefung` | appel:schalterAn | src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:724 | durchfuehrung-abschluss-pruefung.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `durchfuehrung.befehl_ueberschreibungen` | appel:schalterAn | src/lib/befehle.metier.js:375 | durchfuehrung-befehl-ueberschreibungen.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `durchfuehrung.haken_mit_grund` | appel:schalterAn | src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:670 | durchfuehrung-haken-mit-grund.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `durchfuehrung.kontrolle_cadenas` | appel:schalterAn | src/modules/durchfuehrung/repository.js:644 | durchfuehrung-kontrolle-cadenas.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `durchfuehrung.masse_gesehen` | appel:schalterAn | src/modules/durchfuehrung/repository.js:666 | durchfuehrung-masse-gesehen.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `durchfuehrung.wiederoeffnen_mit_grund` | appel:schalterAn | src/modules/durchfuehrung/kontrolle.js:243 | durchfuehrung-wiederoeffnen-mit-grund.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `ecrire:direkt_part` | cmp:ein | src/supabase.js:1204 | ecrire-direkt-part.md | non | `"ein"` | **HORS** | drapeau plan : refus (M4/plan/PLAN-5-RATTRAPAGE.md:87) |
| `entscheidungen:quelle_label` | appel:schalterAn | src/modules/koordination/components/Entscheidungsfeld.jsx:720 | entscheidungen-quelle-label.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:1405 |
| `eventlog` | appel:schreibZeile | src/lib/verlaufTabelle.js:249 | ETAT-CIBLE.json | oui | ? | **PAS UNE CLÉ ?** | v3 : citation corrigée. DECISIONS:87 parle du registre c-eventlog (trg_12), pas d'une exclusion. À revoir : eventlog est un domaine de stockage. |
| `fahrgemeinschaft:handfahrten_ma` | appel:schalterAn | src/legacy/App.jsx:20188 | fahrgemeinschaft-handfahrten-ma.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `fahrgemeinschaft:plaetze_deckel` | appel:fgSchalter | src/modules/fahrgemeinschaft/repository.js:122 | fahrgemeinschaft-plaetze-deckel.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `fahrgemeinschaft_register_recht` | appel:schalterAn | src/modules/fahrgemeinschaft/repository.js:108 | fahrgemeinschaft-register-recht.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `flotte:fuelwk_treffpunkt` | appel:fuelwkSchalterAn | src/lib/geld.js:626 | flotte-fuelwk-treffpunkt.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:177 |
| `fuhrpark.fiche_fassung` | cmp:ein | src/modules/fuhrpark/repository.js:2084 | fuhrpark-fiche-fassung.md | oui | `"ein"` | **À TRANCHER** | fiche + Zurück ; hors plan |
| `fuhrpark:bedarf_glocke` | appel:schalterAn | src/modules/fuhrpark/planBedarf.js:196 | - | - | ? | **HORS** | ni fiche ni plan → à instruire (44) |
| `fuhrpark:bussgeld_abzug` | appel:schalterAn | src/modules/fuhrpark/bussgeld.js:33 | fuhrpark-bussgeld-abzug.md | non | `"an"` | **À TRANCHER (paie)** | v3 : citation corrigée. DECISIONS:142 dit « derrière fuhrpark:bussgeld_abzug AUS, n'entre pas sans clé ». Ce n'est pas un refus. |
| `fuhrpark:fuehrerschein_nur_lesen` | appel:schalterAn | src/modules/fuhrpark/components/FuhrparkBereich.jsx:951 | fuhrpark-fuehrerschein-nur-lesen.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:20574 |
| `fuhrpark:fz02_fristen_glocken` | appel:schalterAn | src/modules/fuhrpark/fz02Schalter.js:12 | fuhrpark-fz02-fristen-glocken.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `fuhrpark:fz04_tuev_grenzen` | appel:schalterAn | src/modules/fuhrpark/tuevNeu.js:12 | fuhrpark-fz04-tuev-grenzen.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `fuhrpark:gf11_reparatur_freigabe` | appel:schalterAn | src/modules/fuhrpark/reparaturFreigabe.js:28 | fuhrpark-gf11-reparatur-freigabe.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `fuhrpark:schaden_jedes_fahrzeug` | appel:schalterAn | src/modules/fuhrpark/schadenMelden.js:45 | ETAT-CIBLE.json | non | `"an"` | **GESTE EN ATTENTE** | v3 : citation corrigée. DECISIONS:357 DÉCIDE l'allumage (n°7) : STAGING seul, puis preuve de la fiche par le PROPRIÉTAIRE, puis prod. La clé est absente de prod : le geste du propriétaire est en attente. |
| `fuhrpark:team_sicht` | appel:rollenSchalterAn | src/lib/roles.js:570 | ETAT-CIBLE.json | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:22 |
| `geraet:berechtigungen` | cmp:an | src/modules/geraet/berechtigungen.js:22 | geraet-berechtigungen.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `gf:cockpit_periode` | appel:schalterAn | src/modules/koordination/gfPeriode.js:25 | gf-cockpit-periode.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:229 |
| `gf:kachel_nicht_gemessen` | appel:schalterAn | src/modules/koordination/components/GfCockpit.jsx:1269 | antraege-gespraech-teamleiter.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `gf:profil_v2` | cmp:an | src/lib/roles.js:670 | antraege-gespraech-teamleiter.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:199 |
| `glocke:erinnerung_homonym_refus` | appel:schalterAn | src/modules/notifications/logic.js:804 | glocke-erinnerung-homonym-refus.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `glocke:stichtag_accuse_knopf` | appel:schalterAn | src/modules/notifications/stichtag.js:45 | glocke-stichtag-accuse-knopf.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `heute:fg_abgefahren_weg` | appel:schalterAn | src/modules/maHeute/fgAbgefahren.js:9 | heute-fg-abgefahren-weg.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `josan.dimensionen` | dict:JOSAN_SCHALTER | ../../../../../../home/user/josan-app/src/(dict):0 | josan-dimensionen.md | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `kaskade_journal` | appel:kaskadeZeileAn | src/lib/kaskade-journal.js:505 | umzug-u9.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `ketten.ja_an_ersatz` | appel:schalterAn | src/lib/ketten/repository.js:1248 | ketten-ja-an-ersatz.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `ketten.vorbereitet_nicht_laeuft` | appel:schalterAn | src/lib/ketten/ketteKompass.js:166 | ketten-vorbereitet-nicht-laeuft.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `komm:abwesenheit_maske` | appel:schalterAn | src/modules/dispoteam/komm/kommRubriken.js:118 | komm-abwesenheit-maske.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `komm:tl_ohne_dispo_faden` | appel:schalterAn | src/modules/chat/schalter.js:5 | komm-tl-ohne-dispo-faden.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-5-RATTRAPAGE.md:58 |
| `koordination:befund_wiederkehr` | appel:schalterAn | src/modules/koordination/logic.js:2390 | koordination-befund-wiederkehr.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:738 |
| `koordination:bericht_kennzahlen` | appel:schalterAn | src/modules/koordination/kachelKennzahlen.js:29 | koordination-bericht-kennzahlen.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `koordination:frist_pflicht_auftrag` | appel:schalterAn | src/modules/koordination/logic.js:2364 | koordination-frist-pflicht-auftrag.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `koordination:loeschen_nur_poseur` | appel:schalterAn | src/modules/koordination/hooks.js:105 | koordination-loeschen-nur-poseur.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:51 |
| `kraftstoff:anforderung_schliessen` | appel:schalterAn | src/modules/kraftstoff/anforderungSchliessen.js:39 | - | - | ? | **HORS** | ni fiche ni plan → à instruire (44) |
| `kraftstoff:anfrage_korrektur` | cmp:ein | src/modules/kraftstoff/anfrageKorrektur.js:39 | ETAT-CIBLE.json | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `kraftstoff:lohnabzug_recht_streng` | cmp:ein | src/modules/kraftstoff/repository.js:3694 | kraftstoff-lohnabzug-recht-streng.md | non | `"ein"` (code) | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `kraftstoff:offline_wartet_netz` | cmp:ein | src/modules/kraftstoff/offlineWartend.js:14 | kraftstoff-offline-wartet-netz.md | non | `"ein"` (code) | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `kraftstoff:pruefung_glocke_immer` | cmp:ein | src/modules/kraftstoff/repository.js:3691 | kraftstoff-pruefung-glocke-immer.md | non | `"ein"` (code) | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `kraftstoff:rueckzahlung_ausnahme` | cmp:ein | src/modules/kraftstoff/rueckzahlungAusnahme.js:62 | kraftstoff-rueckzahlung-ausnahme.md | non | `"ein"` (code) | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:689 |
| `kraftstoff:rueckzahlung_nur_genehmigt` | cmp:an | src/modules/kraftstoff/repository.js:3748 | kraftstoff-rueckzahlung-nur-genehmigt.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:15 |
| `leerstand:eine_regel` | appel:leerSchalterAn | src/modules/statistik/sammler.js:36 | leerstand-eine-regel-statistik.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:14473 |
| `lesen:fehler_gnade` | appel:schalterAn | src/lib/leseFehlerGnade.js:17 | lesen-fehler-gnade.md | oui | `"an"` | **À TRANCHER** | fiche + Zurück ; hors plan |
| `lesen:team_buendel` | appel:schalterAn | src/modules/dispoteam/teamBuendel.js:151 | - | - | ? | **HORS** | ni fiche ni plan → à instruire (44) |
| `ln:dossier_monatssperre` | cmp:ein | src/modules/ln/dossierRepository.js:131 | ln-dossier-monatssperre.md | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `ln:foto_pdf` | appel:schalterAn | src/lib/lnPapier.js:173 | ln-foto-pdf.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/REPRISE-M3-PAR-M5.md:71 |
| `ln:kompass_nur_gelesen` | appel:schalterAn | src/modules/ln/kompassWoche.js:33 | ln-kompass-nur-gelesen.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:228 |
| `ln:rechnung_rueckweg` | appel:schalterAn | src/modules/ln/rechnungRepository.js:449 | ln-rechnung-rueckweg.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:228 |
| `ln:zeitraum_baustelle` | appel:schalterAn | src/lib/lnZeitraumSchalter.js:24 | ln-zeitraum-baustelle.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `lohn.aussendienst_monatssperre` | cmp:ein | src/modules/lohn/components/nachweis/AussendienstKnopf.jsx:28 | lohn-aussendienst-monatssperre.md | non | `"ein"` | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `lohn:azk_lesefehler_sperre` | appel:schalterAn | src/modules/lohn/useAzkAuszahlung.js:30 | lohn-c-lohn1-1111.md | non | ? | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `lohn:azk_vormonat_grund_folgemonat` | appel:schalterAn | src/modules/lohn/azkVormonatGrund.js:54 | lohn-c-lohn1-1111.md | non | ? | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `lohn:buero_freigabe_tueren` | appel:schalterAn | src/modules/lohn/buero.js:1450 | lohn-c-lohn1-1111.md | non | ? | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `lohn:bulletin_bis_heute` | appel:stammSchalterAn | src/legacy/App.jsx:16143 | lohn-bulletin-bis-heute.md | non | `"an"` | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `lohn:freigabe_sperre_lesefehler` | appel:schalterIst | src/modules/lohn/repository.js:499 | lohn-c-lohn1-1111.md | non | ? | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `lohn:pruef_vertrag_volumen` | appel:paSchalter | src/modules/lohn/pruefassistent.js:159 | lohn-c-lohn1-1111.md | non | ? | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `lohn:vma_regel_geschlossen` | appel:schalterAn | src/modules/lohn/repository.js:469 | lohn-c-lohn1-1111.md | non | ? | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `lohn_nachweis_festsatz_zeile` | appel:schalterAn | src/modules/lohn/nachweisFestsatz.js:30 | lohn-nachweis-festsatz-zeile.md | non | `"an"` | **À TRANCHER (paie)** | M5 : écart nommé requis |
| `lohnsaetze` | appel:lohnZeileAn | src/lib/lohnsaetze.js:1174 | ETAT-CIBLE.json | non | ? | **HORS** | drapeau plan : arbzg,refus (M4/plan/CONSIGNE-PLAN.md:15) |
| `ma.psa_unterschrift_streng` | appel:schalterAn | src/modules/ma/MeineUnterschriften.jsx:16 | ma-psa-unterschrift-streng.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `ma:homonym_kein_namensrueckfall` | appel:schalterAn | src/modules/bestaetigung/homonymSchluessel.js:25 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | v3 : citation corrigée. DECISIONS:156 = OUI à 433735 sous cette clé (conditions : banc homonymes, quatre yeux). Rien ne dit « après ». |
| `ma:meine_meldungen` | appel:schalterAn | src/legacy/App.jsx:20188 | ma-meine-meldungen.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:362 |
| `ma:nur_ansicht_ohne_tuer` | appel:schalterAn | src/modules/audit/components/MaAbweichungMelden.jsx:177 | ma-nur-ansicht-ohne-tuer.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `ma:schutz_kontoart` | appel:schalterAn | src/lib/rechteMaSpalte.js:18 | ETAT-CIBLE.json | non | `"an"` | **À TRANCHER (droit)** | v3 : citation corrigée (DIAG 6wwl). DECISIONS:179 dit « 433010 et 433130 sont ACCEPTÉES ». Ce n'est pas un refus. Si elle est posée : V5b, une à la fois. |
| `material.ausgabe_lot` | cmp:ein | src/modules/material/baustellenQr.js:228 | material-ausgabe-lot.md | oui | `"ein"` | **À TRANCHER** | fiche + Zurück ; hors plan |
| `material.fiche_fassung` | cmp:ein | src/modules/material/repository.js:3726 | material-fiche-fassung.md | oui | `"ein"` | **À TRANCHER** | fiche + Zurück ; hors plan |
| `material.ma_verlust_melden` | cmp:ein | src/modules/material/verlustNachtraeglich.js:148 | material-ma-verlust-melden.md | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `material:bestand_streng` | appel:schalterAn | src/modules/material/bestandStreng.js:28 | material-bestand-streng.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:912 |
| `material:entwurf_veraltet_pruefen` | appel:schalterAn | src/modules/material/entwurfVeraltet.js:16 | material-entwurf-veraltet-pruefen.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `material:fehlschlag_wache_nur_schreiber` | appel:schalterAn | src/modules/material/fehlschlagWache.js:20 | material-fehlschlag-wache-nur-schreiber.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `material:miete_formular_zeigen` | appel:schalterAn | src/modules/material/mieteFormularZeigen.js:18 | material-miete-formular-zeigen.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `material:miete_menge_spalte` | appel:schalterAn | src/modules/material/mieteMengeSpalte.js:15 | material-miete-menge-spalte.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `material:transfer_grau_mit_grund` | appel:schalterAn | src/modules/material/transferGrau.js:18 | material-transfer-grau-mit-grund.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `material:uebergabe_nur_empfaenger` | appel:schalterAn | src/modules/material/repository.js:1268 | material-uebergabe-nur-empfaenger.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `material_inventarfeld_recht` | appel:schalterAn | src/modules/material/repository.js:3741 | material-inventarfeld-recht.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:154 |
| `material_teilannahme_fehlt` | appel:schalterAn | src/modules/material/repository.js:3749 | material-teilannahme-fehlt.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `nk:keine_doppel_massnahme` | appel:schalterAn | src/lib/audit/nichtkonformitaeten.js:59 | nk-keine-doppel-massnahme.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `notation:abzug_nach_grund` | appel:schalterAn | src/modules/durchfuehrung/repository.js:44 | notation-abzug-nach-grund.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `notation:bewertet_schliesst` | appel:schalterAn | src/modules/notation/repository.js:1226 | notation-bewertet-schliesst.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `notation:bitte_zur_karte` | appel:schalterAn | src/modules/notation/repository.js:1217 | notation-bitte-zur-karte.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `notation:hilfe_objektiv` | appel:schalterAn | src/modules/notation/components/StellungnahmeBereich.jsx:901 | notation-hilfe-objektiv.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `notation:objektiv_mit_punkten` | appel:schalterAn | src/modules/notation/logic.js:597 | notation-objektiv-mit-punkten.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `notation:relecture_attendue` | appel:schalterAn | src/modules/notation/hooks.js:30 | notation-relecture-attendue.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `notifications:postfach_ohne_ziel_kein_plan` | appel:schalterAn | src/modules/notifications/logic.js:743 | notifications-postfach-ohne-ziel-kein-plan.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/REPRISE-CTRL.md:145 |
| `notifv2` | appel:notifZeileAn | src/modules/notifications/repository.js:2604 | T22-PLAN.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `offline:ausstand_verfall` | appel:schalterLesen | src/data/ausstandVerfall.js:34 | offline-ausstand_verfall.md | non | ? | **HORS** | drapeau plan : refus (M4/controle/VERLAUF-CTRL.md:2164) |
| `offline_leiste:halt_online` | appel:schalterAn | src/components/OfflineLeiste.jsx:46 | offline_leiste-halt_online.md | non | `"an"` | **HORS** | drapeau plan : refus (M4/plan/PLAN-2-DROITS-SERVEUR.md:124) |
| `perf:akte_nur_mit_recht` | appel:perfSchalterAn | src/modules/verwaltung/akteNoetig.js:37 | perf-akte-nur-mit-recht.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:8294 |
| `perf:profil_merken_5min` | appel:perfSchalterAn | src/lib/eigene-unterweisungen.js:82 | perf-profil-merken-5min.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:10113 |
| `perf:start_nach_laden` | appel:perfSchalterAn | src/lib/imLeerlauf.js:85 | perf-start-nach-laden.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:3225 |
| `plan:kandidat_lohn_nur_recht` | appel:stammSchalterAn | src/legacy/App.jsx:10454 | plan-kandidat_lohn_nur_recht.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `plan:treffpunkt_nur_uk_kraft` | appel:schalterAn | src/lib/treffpunktRecht.js:22 | plan-treffpunkt-nur-uk-kraft.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `plan:woche_jahr_garde` | cmp:ein | src/legacy/App.jsx:2601 | - | - | `"ein"` (code) | **HORS** | ni fiche ni plan → à instruire (44) |
| `plan_index` | appel:zeileSchreibenAn | src/lib/umzug/d6Anmelden.js:150 | ETAT-CIBLE.json | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:708 |
| `planung:arbzg_ausnahme_gf` | appel:schalter | src/lib/arbzgSchreiben.js:141 | - | - | ? | **HORS** | ni fiche ni plan → à instruire (44) |
| `planung:arbzg_nacht` | appel:schalterAn | src/lib/arbzgSchreiben.js:139 | planung-arbzg_nacht.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `planung:edit_monat_zu` | appel:stammSchalterAn | src/legacy/App.jsx:7917 | planung-edit-monat-zu.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `planung:globale_demo_kv` | appel:g13SchalterAn | src/data/repositories/planung.js:2056 | planung-globale-demo-kv.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-5-RATTRAPAGE.md:86 |
| `planung:globale_demo_sperre` | appel:g13SchalterAn | src/modules/demo/global.js:1090 | planung-globale-demo-kv.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:8472 |
| `planung:kaskade_foto_h3` | appel:schalterAn | src/lib/kaskadeFotoH3.js:36 | planung-kaskade-foto-h3.md | non | `"an"` | **À TRANCHER** | v3 : citation corrigée. DECISIONS:310 = F8 sous une clé AUS, « au 42 rien ne sort ». Ce n'est pas un refus. |
| `planung:lokaler_flag_nur_ohne_team` | cmp:ein | src/data/repositories/planung.js:2009 | planung-lokaler-flag-nur-ohne-team.md | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `postfach:lohn` | cmp:an | src/modules/lohn/lohnPostfach.js:23 | postfach-lohn.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `postfach:unterkunft` | cmp:an | src/modules/unterkunft/unterkunftPostfach.js:19 | postfach-unterkunft.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `potenzial` | appel:geldSichtAn | src/lib/geldSicht.js:49 | geld-sicht.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `praesenz` | appel:zeileSchreibenAn | src/data/repositories/planung.js:1682 | zeile-lesen.md | non | ? | **HORS** | drapeau plan : apres-43 (M4/plan/PLAN-3-PLAN-MA-LN.md:72) |
| `projekte:ist_korrektur_perioden` | appel:schalterAn | src/modules/projekte/logic.js:289 | - | - | ? | **À TRANCHER** | SANS fiche ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:990 |
| `projekte:nachtrag_storno` | appel:karteSchalterAn | src/modules/projekte/nachtrag.js:151 | - | - | ? | **À TRANCHER** | SANS fiche ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:989 |
| `projekte:nachtrag_zahlung` | appel:schalterAn | src/modules/projekte/components/ProjekteBereich.jsx:1130 | - | - | ? | **À TRANCHER** | SANS fiche ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:988 |
| `qm:kontrolle_je_besuch` | appel:schalterAn | src/modules/phasec/PhaseCSchirme.jsx:563 | qm-kontrolle-je-besuch.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `qm:nk_bewertung_offen` | appel:schalterAn | src/lib/audit/nichtkonformitaeten.js:59 | qm-nk-bewertung-offen.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `qm:nk_eigene_glocke` | appel:schalterAn | src/lib/audit/nichtkonformitaeten.js:59 | qm-nk-eigene-glocke.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `rechte.je_konto` | cmp:ein | src/lib/rechte.js:254 | ETAT-CIBLE.json | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `rechte:modul_kein_gemeinsam` | appel:schalterAn | src/modules/rechte/ModuleJeProfil.jsx:53 | rechte-modul-kein-gemeinsam.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-2-DROITS-SERVEUR.md:18 |
| `rechte:verdienst_eigen_leer` | appel:schalterAn | src/lib/rechteKatalog.js:292 | rechte-verdienst-eigen-leer.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `schreib_zeile.eventlog` | cmp:ein | src/lib/verlauf.js:483 | - | - | `"ein"` (code) | **HORS** | bascule de STOCKAGE (kv/tables/zeile), pas un allumage d'écran → bloc APRÈS-43 |
| `smart.band_sieben` | cmp:ein | src/modules/smart/bandSieben.js:45 | smart-band-sieben.md | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:74 |
| `smart.erfahrung_verbunden` | cmp:ein | src/modules/erfahrung/verbundenLehren.js:37 | smart-erfahrung-verbunden.md | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:74 |
| `smart.ki_knopf` | cmp:ein | src/modules/smart/kiSchalter.js:32 | smart-ki-knopf.md | oui | `"ein"` | **À TRANCHER** | fiche + Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:12 |
| `smart.verbunden_alle` | cmp:ein | src/modules/smart/verbundenSchalter.js:20 | josan-dimensionen.md | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:74 |
| `smart:bilanz_luecke` | appel:smartSchalterAn | src/modules/smart/components/BilanzWoche.jsx:56 | smart-bilanz-luecke.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:225 |
| `stammdaten:start_suche` | appel:schalterAn | src/modules/koordination/stammZiel.js:32 | stammdaten-start-suche.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `start_wache_netz_tot` | appel:schalterAnGemerkt | src/components/StartWache.jsx:17 | offline-ausstand_verfall.md | non | `"an"` | **HORS** | drapeau plan : refus (M4/plan/PLAN-2-DROITS-SERVEUR.md:124) |
| `statistik.aktion_wartet_relesen` | appel:schalterAn | src/modules/statistik/hooks.js:288 | statistik-aktion-wartet-relesen.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `statistik.befund_nach_abschluss` | appel:schalterAn | src/modules/statistik/befunde.js:84 | statistik-befund-nach-abschluss.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `statistik.entscheidung_frist_pflicht` | appel:wirtSchalterAn | src/modules/statistik/wirtschaft.js:366 | statistik-entscheidung-frist-pflicht.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `statistik.ergebnis_gemerkt` | appel:schalterAn | src/modules/statistik/useFirmenErgebnisse.js:65 | statistik-ergebnis-gemerkt.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `statistik.korrektur_nur_geaendert` | appel:schalterAn | src/modules/statistik/entscheidungen.js:449 | statistik-korrektur-nur-geaendert.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `statistik.lohn_unbekannt_export` | appel:statSchalterAn | src/modules/statistik/logic.js:1799 | statistik-lohn-unbekannt-export.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `statistik.perioden_berlin_tag` | appel:statSchalterAn | src/modules/statistik/logic.js:113 | statistik-perioden-berlin-tag.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `statistik:eingang_gedeckelt` | appel:eingSchalterAn | src/modules/statistik/wirtschaft.js:1418 | statistik-eingang-gedeckelt.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:15383 |
| `statistik:lohnkosten_server` | appel:schalterAn | src/modules/statistik/lohnkosten.js:381 | ETAT-CIBLE.json | oui | `"an"` | **À TRANCHER** | fiche + Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:214 |
| `suche:antraege_recht` | appel:schalterAn | src/lib/globalSuche.js:37 | suche-antraege-recht.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `suche:rechnungen_nur_recht` | appel:schalterAn | src/lib/globalSuche.js:384 | suche-rechnungen_nur_recht.md | oui | `"an"` | **À TRANCHER** | fiche + Zurück ; hors plan |
| `team:entwurf_je_person` | appel:schalterAn | src/modules/maTeamB1/entwurfPerson.js:8 | team-entwurf-je-person.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `todo:fremde_abteilung_sperre` | appel:schalterAn | src/modules/todo/aufgabe.js:622 | todo-fremde-abteilung-sperre.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `todo:frist_erinnerung` | appel:schalterAn | src/modules/todo/erinnerungsWaechter.js:51 | todo-frist-erinnerung.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:5102 |
| `todo:team_person_allein` | appel:schalterAn | src/modules/todo/logic.js:615 | todo-team-person-allein.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `tuer_nachtschicht_ende` | appel:schalterAn | src/modules/einsatzsteuerung/logic.js:441 | tuer-nachtschicht-ende.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `ui:bereich_pastille_ziel` | appel:schalterAn | src/modules/gemeinsam/modulBereiche.js:85 | ui-bereich-pastille-ziel.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:182 |
| `ui:fehlerzustand` | appel:schalterAn | src/modules/gemeinsam/FehlerZustand.jsx:24 | - | - | ? | **À TRANCHER** | SANS fiche ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:42 |
| `ui:plan_leer_neu_laden` | appel:schalterAn | src/components/planLeerTuer.js:29 | - | - | ? | **HORS** | ni fiche ni plan → à instruire (44) |
| `ui:responsive_gesamt` | appel:schalterAn | src/styles/responsiveGesamtSchalter.js:30 | ui-responsive-gesamt.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:766 |
| `ui:toast_rueckgaengig` | appel:schalterAn | src/modules/rueckgaengig/angebot.js:38 | todo-frist-erinnerung.md | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:37 |
| `unterkunft:austritt_monat_zu` | appel:schalterAn | src/modules/unterkunft/repository.js:69 | - | - | ? | **À TRANCHER** | SANS fiche ; plan M4/controle/VERLAUF-CTRL.md:4750 |
| `unterkunft:kaution_schluessel` | appel:schalterAn | src/modules/unterkunft/kautionSchluessel.js:36 | unterkunft-kaution-schluessel.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:18 |
| `unterkunft:meldung_status` | appel:schalterAn | src/modules/unterkunft/problemFall.js:10 | - | - | ? | **À TRANCHER** | SANS fiche ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:206 |
| `unterkunft:miete_anteilig` | appel:schalterAn | src/modules/unterkunft/logic.js:661 | - | - | ? | **HORS** | drapeau plan : après 43 (M4/plan/DECISIONS-PROPRIETAIRE.md:221) |
| `unterkunft:problem_keine_dublette` | appel:schalterAn | src/modules/unterkunft/repository.js:2562 | - | - | ? | **HORS** | ni fiche ni plan → à instruire (44) |
| `unterkunft:schreibrechte` | appel:schalterAn | src/modules/unterkunft/ukSchreibRechte.js:31 | - | - | ? | **À TRANCHER** | SANS fiche ; plan M4/controle/PORTEURS-PASSE3.md:72 |
| `unterkunft:zahlung_monat_fallback` | appel:schalterAn | src/modules/unterkunft/repository.js:120 | - | - | ? | **HORS** | ni fiche ni plan → à instruire (44) |
| `unterweisung:nur_eigene` | appel:schalterAn | src/lib/unterweisungSchalter.js:6 | unterweisung-nur-eigene.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `verlauf.ein_lesen` | appel:schalterAn | src/lib/verlaufTabelle.js:343 | verlauf-ein-lesen.md | non | `"an"` | **À TRANCHER** | v3 : citation corrigée (DIAG 6wwl). DECISIONS:184 = « fiche docs/schalter par VERLAUF » et 207 = « migration: null + fiche, OUI ». Ce n'est pas un abandon. |
| `verlauf:archiv_tabelle` | cmp:an | src/lib/verlaufArchivTabelle.js:25 | verlauf-archiv-tabelle.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-2-DROITS-SERVEUR.md:186 |
| `verwaltung:ablauf_j7_hoch` | appel:schalterAn | src/modules/verwaltung/ablaufPrioritaet.js:21 | verwaltung-ablauf-j7-hoch.md | oui | `"an"` | **À TRANCHER** | fiche + Zurück ; hors plan |
| `verwaltung:av02_bestandsschutz_erneuerung` | cmp:ein | src/modules/verwaltung/bestandsschutzErneuerung.js:30 | verwaltung-av02-bestandsschutz-erneuerung.md | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:20 |
| `verwaltung:av17_schulung_monat_zu` | cmp:ein | src/modules/verwaltung/schulungMonatZu.js:22 | verwaltung-av17-schulung-monat-zu.md | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:20 |
| `verwaltung:kosten_archiviert` | appel:schalterAn | src/modules/verwaltung/kostenArchiv.js:19 | verwaltung-kosten-archiviert.md | oui | `"an"` | **À TRANCHER** | fiche + Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:240 |
| `verwaltung:medizin_name_bewahren` | appel:schalterAn | src/modules/verwaltung/medizinOriginal.js:22 | verwaltung-medizin-name-bewahren.md | oui | `"an"` | **À TRANCHER** | fiche + Zurück ; hors plan |
| `verwaltung:papierkorb_spur` | appel:schalterAn | src/modules/verwaltung/papierkorbSpur.js:19 | verwaltung-papierkorb-spur.md | oui | `"an"` | **À TRANCHER** | fiche + Zurück ; hors plan |
| `verwaltung:pflicht_freigabe_glocke` | appel:schalterAn | src/modules/verwaltung/freigabeMelden.js:21 | verwaltung-pflicht-freigabe-glocke.md | oui | `"an"` | **À TRANCHER** | fiche + Zurück ; hors plan |
| `verwaltung:psa_zweite_lieferung` | appel:schalterAn | src/modules/verwaltung/psaZweiteLieferung.js:20 | verwaltung-psa-zweite-lieferung.md | oui | `"an"` | **À TRANCHER** | fiche + Zurück ; hors plan |
| `verwaltung:urlaub_saisie_fest` | cmp:ein | src/modules/verwaltung/urlaubSaisieFest.js:31 | verwaltung-urlaub-saisie-fest.md | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `vorschuss` | appel:geldSichtAn | src/modules/antraege/logic.js:404 | ETAT-CIBLE.json | oui | ? | **À TRANCHER** | fiche + Zurück ; hors plan |
| `zeiten:ist_offen_bis_antwort` | appel:schalterAn | src/modules/maDesign2/plan/istOffen.js:8 | zeiten-ist-offen-bis-antwort.md | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `akten` | serveur | 20261031171600:294 | ETAT-CIBLE.json | oui | ? | **À TRANCHER** | fiche + Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:390 |
| `app_state.datei_waise_eng` | serveur | 20261113432750:88 | ETAT-CIBLE.json | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:913 |
| `app_state.fileindex_dispo_eng` | serveur | 20261113432770:91 | ETAT-CIBLE.json | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:914 |
| `backfill:nur_leere` | serveur | 20261113433780:99 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `bestaetigung:erinnerung_ep_server` | serveur | 20261107180100:56 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-5-RATTRAPAGE.md:77 |
| `chat:archiv_verrou` | serveur | 20261113433710:120 | - | - | ? | **HORS** | ni fiche ni plan → à instruire (44) |
| `d8:arbzg_zeilen` | serveur | 20261113433110:44 | ETAT-CIBLE.json | non | `"an"` | **HORS** | drapeau plan : arbzg (M4/plan/TROUS.md:25) |
| `d8:buero_zeilen` | serveur | 20261113433100:32 | ETAT-CIBLE.json | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `d8:ohne_zuweisungen` | serveur | 20261113433070:42 | ETAT-CIBLE.json | non | `"an"` | **HORS** | drapeau plan : arbzg,reste aus (M4/plan/PLAN-2-DROITS-SERVEUR.md:82) |
| `d8:zuweisungen_zu` | serveur | 20261113433090:40 | ETAT-CIBLE.json | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `datei:eigene_mit_rolle` | serveur | 20261113433720:45 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `dokumente` | serveur | 20261031010100:56 | ETAT-CIBLE.json | oui | ? | **HORS** | drapeau plan : abandon,après 43,refus (M4/plan/PLAN-3-PLAN-MA-LN.md:40) |
| `dokumente:fristen_server` | serveur | 20261105040000:313 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `dossiers` | serveur | 20261031171600:422 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:247 |
| `fuhrpark:schaden_nur_eigenes_fahrzeug` | serveur | 20261113432330:182 | ETAT-CIBLE.json | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-4-GF-SMART-PROJEKT-METIER.md:201 |
| `konto.eine_fiche_ein_konto` | serveur | 20261113433220:61 | ETAT-CIBLE.json | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-2-DROITS-SERVEUR.md:66 |
| `kv.spiegel_fehler_alarm` | serveur | 20261113433230:105 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-2-DROITS-SERVEUR.md:86 |
| `kvs:lohnsaetze` | serveur | 20261103120200:107 | ETAT-CIBLE.json | non | ? | **HORS** | drapeau plan : arbzg,refus (M4/plan/CONSIGNE-PLAN.md:15) |
| `ln:sakra_aendern` | serveur | 20261113433490:165 | ETAT-CIBLE.json | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `ln:unterschrift_server` | serveur | 20261105040200:57 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-5-RATTRAPAGE.md:75 |
| `ln_ma_digital` | serveur | 20261111306000:47 | ETAT-CIBLE.json | non | `"ein"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `ma:meine_dokumente` | serveur | 20261113433050:57 | ETAT-CIBLE.json | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-2-DROITS-SERVEUR.md:272 |
| `ma:schichten_nur_versendet` | serveur | 20261113433655:50 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `ma:wa_ohne_verbergen` | serveur | 20261113433650:25 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `monatsabschluss` | serveur | 20261031091000:139 | ETAT-CIBLE.json | oui | ? | **HORS** | drapeau plan : exclu (M4/plan/PLAN-1-PAIE.md:30) |
| `notation:dispo_ohne_stellungnahme` | serveur | 20261113433620:113 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `notation:dispo_zusammenfassung` | serveur | 20261113432970:135 | ETAT-CIBLE.json | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-2-DROITS-SERVEUR.md:58 |
| `notation:note_korrigieren_server` | serveur | 20261113432980:41 | ETAT-CIBLE.json | non | `"an"` | **HORS** | drapeau plan : refus (M4/plan/PLAN-2-DROITS-SERVEUR.md:22) |
| `plan:sicht_pro_zelle` | serveur | 20261113433810:46 | ETAT-CIBLE.json | non | `"an"` | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `plan_week` | serveur | 20261031540300:153 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/DECISIONS-PROPRIETAIRE.md:708 |
| `planung:archivierte_woche_gesperrt` | serveur | 20261113432890:35 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-3-PLAN-MA-LN.md:66 |
| `planung:nur_schreiben_plan` | serveur | 20261113433610:58 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/controle/VERLAUF-CTRL.md:7998 |
| `push:abo_erinnerung` | serveur | 20261106150350:119 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; plan M4/plan/PLAN-5-RATTRAPAGE.md:76 |
| `unterkunft:fristen_server` | serveur | 20261105010200:299 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `unterweisung:fristen_server` | serveur | 20261105040100:116 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `verwaltung_dokumente` | serveur | 20261031500000:202 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
| `waechter:glocke_nur_mit_recht` | serveur | 20261113433298:61 | ETAT-CIBLE.json | oui | `"an"` | **À TRANCHER** | fiche + Zurück ; hors plan |
| `waechter:glocken_recht` | serveur | 20261113433630:65 | ETAT-CIBLE.json | non | ? | **À TRANCHER** | fiche SANS Zurück ; hors plan |
