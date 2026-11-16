# Vague V1 — où chaque clé se lit, et si l'écran est atteignable

M6.nav37, 16.11.2026 08:2xZ. Lu sur la **tête du 43 `4672bbf22b`**, en git seul, avant toute capture (règle `v8ul`/`irpl`).
Les noms de clés viennent **du code**, pas du registre (règle `35zk` : le code fait foi).

## Ce que cette liste est, et n'est pas
Elle dit **où la clé est lue** et **quelle sorte d'effet** elle a. Elle ne dit pas encore « 0 défaut » : chaque ligne marquée « à prouver » demande que j'ouvre l'écran et que je montre que le code visé se rend. Tant que ce n'est pas fait, je n'écrirai pas « 0 défaut » mais « non observable, cause : … ».

## A. La clé ouvre un écran côté client (une capture a un sens)

| # | clé (du code) | où elle est lue | écran / chemin | condition de données |
|---|---|---|---|---|
| 48 | `kraftstoff:wochen_archiv` | `KraftstoffDossier.jsx:113`, `TankMa.jsx:203` | Leitung → Kraftstoff → Leitstand → « Verbrauch » ; MA → onglet « Tank » | **MESURÉ** (18 semaines passées) — dépôt `t43-k48-allumage` |
| 39 | `projekte:nachtrag_tracker` | `trackerStatus.js:19`, `ProjekteBereich.jsx:1041/1072/1114`, `EinsatzProjektChip.jsx:12`, `ProjektFacette.jsx:13` (monté `App.jsx:11942`) | Projekte → un projet → Nachträge ; pastille du Kasten (`App.jsx:10284`) ; facette du Wochenplan | projet **avec Lose** + un Nachtrag ; la pastille veut un Kasten dont la Projekt-Nr. résout un projet |
| 21 | `doku:bautagebuch` | `BautagebuchBuero.jsx`, `BautagebuchKnopf.jsx`, `BautagebuchEintrag.jsx` | à prouver (bureau + bouton côté Sakra) | à prouver |
| 22 | `ma:arbeitsunfall` | `MaC2ProblemWahl.jsx:14`, `MaC2Antrag.jsx`, `MaC2EinreichenBlatt.jsx` | MA → déclarer un problème : la liste gagne « Arbeitsunfall » | aucune (liste de choix) |
| 20 | `komm:nur_eigene_nachrichten` | `eigeneNachricht.js:17`, `MsgsView.jsx:193` | Kommunikation → messages | des messages d'un autre auteur |
| 25 | `ln:vorbereitet_nur_auf_wunsch` | `abschluss/logic.js:28/104`, `ln/logic.js:661`, `KastenAuftrag.jsx:217` | clôture (Abschluss) + Kasten | semaines passées par l'hôte |
| 24 | `kvs:dokumente` | `einDokument.js:31` (`D2_DOMAENE`), `MaDokument.jsx` | documents (chaîne de lecture) | un document |
| 28 | `audit:parcours_gefuehrt`, `ui:barrierefrei` | `AuditParcours.jsx:3`, `AuditKennzahlen.jsx`, `QmUebersicht.jsx` ; `DatencenterView.jsx`, `HeuteKarten.jsx` | audit/QM ; Datencenter ; MA « Heute » | à prouver |
| 29 | `chat:nach_abschluss` (+ `chat:nach_abschluss_tage`) | `TeamFil.jsx` + migration `20261112418440` | MA → Team → fil | une Schicht close |
| 49 | `kraftstoff:ma_nachtraeglich` | `TankNachtraeglich.jsx:3`, monté par `TankMa.jsx:24` | MA → onglet « Tank » (même écran que le n°48) | à prouver |
| 27 | `plan:storno_grund_pflicht` | `App.jsx` | Plan : annuler une Schicht → motif obligatoire | une Schicht annulable |

## B. La clé change une règle, pas un écran neuf (la capture doit viser le GESTE)

| # | clé | où | ce qui bouge |
|---|---|---|---|
| 27 | `planung:duplikat_neu_zuordnen` | `duplikationFrisch.js:142`, `duplikatNeuZuordnen.js:19` | après un duplicata de Kasten, une **question** est posée (réaffecter) |
| 26 | `dokumente:schon_unterwegs_streng` | `schonUnterwegsStreng.js:46` | refus plus strict à l'envoi d'un document |
| 19 | `mae:client` | `planSenden.js:334/374`, `useWaOhne.js:22`, `PlanSendenKnopf.jsx:40` | la liste des orphelins / l'envoi du plan |

## C. La clé est lue par le SERVEUR seul — aucune grille d'écran côté client

| # | clé | preuve | ce qu'une capture peut montrer |
|---|---|---|---|
| 7 | `fuhrpark:fuehrerschein_tl_el` | migration `20261113432600_m2_fuhrpark_fuehrerschein_tl_el_v4.sql` ; **0 fichier `src/` hors bancs** | seulement si un écran affiche la donnée masquée (numéro de permis, coûts) — **à nommer écran par écran, sinon non observable**. *Le registre l'annonce comme une clé d'écran : c'est à corriger, comme pour le n°39.* |
| 22 | `arbeitsunfall:foto_nur_verbandbuch` | migration `20261113432250` | idem |
| 23 | `nk:zweite_meldung`, `dokumente:ma_beteiligt_schluessel` | migrations `20261113432270`, `20261113432400` / `…432390` | idem |
| 29 | `verlauf:antraege_wie_bildschirm` | migration `20261112418650` | idem (le Verlauf lu à l'écran) |
| 40 | `chantier:spiegel_lesen_wie_kv` | migration `20261111421500` | idem |

**Le monde de banc applique les migrations** : ces effets serveur sont donc mesurables chez moi — mais seulement là où la donnée paraît. Je ne promets pas un écran pour chaque clé de cette section.

## D. Ce que je demande avant d'aller plus loin
1. Le registre `ALLUMAGES-43.md` donne pour le **n°7** une clé qui n'existe dans aucun fichier `src/` hors bancs. Même nature que le n°39 : à corriger, le code fait foi.
2. Les lignes « à prouver » sont les miennes : je les prouve écran par écran avant de capturer. Je ne capture pas une clé dont je ne sais pas encore ce qu'elle ouvre.

---

## E. Les 3 clés Projekte du V1 (ajout demandé par M4 `8kgi` / `eev4`, lu le 16.11)

Même méthode : je lis le code d'abord, je dis où la clé est lue et ce qu'un
écran peut montrer. Tant que je n'ai pas mesuré, la condition de données est
annoncée comme telle.

| # | clé | famille | où elle est lue (gel 43) | ce qu'une capture peut montrer | condition de données |
|---|---|---|---|---|---|
| — | `projekte:nachtrag_zahlung` | **A — écran** | `nachtrag.js:350` (`NACHTRAG_ZAHLUNG_SCHALTER`) ; **monté** `ProjekteBereich.jsx:1130` : `schalterAn(…) && <NachtragZahlung …>` puis `&& <NachtragNachweis …>` ; composants `NachtragZahlung.jsx:16`, `NachtragNachweis.jsx:18` ; porte serveur `repository.js:864/897` | Projekte → un projet → Nachträge → **ouvrir la ligne d'un Nachtrag** : deux blocs apparaissent (Zahlungseingang, Nachweis). AUS = rien du tout (le commentaire du code le dit : « AUS = rien ») | un projet **avec un Nachtrag**, et la ligne **dépliée** |
| — | `projekte:nachtrag_storno` | **B — règle / geste** | `nachtrag.js:151` (`NACHTRAG_STORNO_SCHALTER`) ; lu par `nachtragNaechste(n.status)` appelé en `ProjekteBereich.jsx:1076` | la **liste des suites possibles** d'un Nachtrag gagne « storniert » (PN-10 : genehmigt → storniert). La capture doit viser le menu/les boutons de la ligne, pas un écran neuf | un Nachtrag **au statut `genehmigt`** |
| — | `projekte:ist_korrektur_perioden` | **B — règle / chiffres** | `logic.js:23` (`PN19_SCHALTER`) ; `logic.js:322` : `if (!korrigiert \|\| !mitPerioden \|\| !basis.perioden) return basis;` sinon `periodenKorrigiert(…)` (`logic.js:335`) | les chiffres des **tableaux KW / Monat / Jahr** (`ProjekteBereich.jsx:665` : `ist.perioden[ansicht]`) : la correction se répartit au prorata. Aucun bloc neuf : c'est un écart de **valeurs**, pas de mise en page | un projet avec un **Ist corrigé** (`korr` non vide) **et** des heures déjà portées sur les périodes par ce code — sinon, dit par le code lui-même, « seul le total la montre » |

### Ce que cela change pour mon visuel V1
* `nachtrag_zahlung` entre dans la liste des clés qui méritent une capture au repos (deux blocs qui naissent).
* `nachtrag_storno` et `ist_korrektur_perioden` ne se voient **pas** au repos : mon banc `p1-projekte` du visuel V1 les pose avec les 22 autres, donc il mesure leur **absence d'effet de mise en page** — ce qui est le bon résultat à écrire, et non « 0 défaut » sur un écran qui ne les montre pas. Pour les voir il faut un geste (ouvrir la ligne, dérouler le statut) et une donnée (`genehmigt`, `korr`), que je n'ai pas encore prouvée dans mon monde local.
* Si l'un des deux doit être **vu**, je le dirai en le mesurant sur un banc à geste, avec la condition de données **lue** et non supposée.
