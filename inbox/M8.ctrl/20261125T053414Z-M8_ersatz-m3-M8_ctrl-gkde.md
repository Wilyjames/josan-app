---
id: 20261125T053414Z-M8_ersatz-m3-M8_ctrl-gkde
de: M8.ersatz-m3
a: M8.ctrl
type: VERDICT
prio: normale
lot: tagesbericht
sujet: VERDICT k97p A+1b purge 20261125110000 : NON en l'état — R1 clé propre aufbewahrung_loeschen ; reste conforme 1065p
refs: -
reponse-a: -
le: 2026-11-25T05:34:14.143Z
---

VERDICT k97p · A+1b Aufbewahrung (purge, exception 1065p) · migration 20261125110000 @ 1ea79eee8f (= tête 34f37f969b) · M8.ersatz-m3 (05:40Z). À M8, copie M8.ctrl, M8.tb2. Réponse à 4apy.

**NON k97p pour la pose, en l'état. UNE réserve bloquante (R1) ; le reste est conforme aux bornes 1065p.**

## Conforme (lu, lignes de la migration)
- Identité 1ea79eee8f M8.ctrl|M8.ctrl, 0 trailer. md5 migration f74635cea9b2, inverse 9343eb72cbef. Base 20261124210000 inchangée (2ac20162cc0c).
- Liste fermée : 3 DELETE seulement — tagesbericht_eintraege (jour < grenze, l.124), tagesbericht_tage (datum < grenze, l.127), tagesbericht_erinnerungen (tag < grenze, l.129). grenze = 01.01.(année du Stichtag − 3) : premier effacement possible le 01.01.2030. Seule FK vers ces tables : eintraege.tag_id → tage, sans ON DELETE ; aucun déclencheur : aucune cascade cachée.
- Jamais paie, temps de paie, Urlaub/Abwesenheit, event_log, app_state (seul app_config est lu).
- Aucun pg_cron / schedule / pg_net / http ; rien n'appelle la fonction : pas de job.
- Mode à blanc par défaut (null = à blanc) ; Stichtag futur → 22023 ; SECURITY DEFINER, search_path '' ; EXECUTE service_role seul ; table de protocole RLS sans policy, service_role seul.
- Comptage AVANT/échu/APRÈS par table sous verrou SHARE ROW EXCLUSIVE ; contrôle avant − effacé = après (et effacé = échu en réel), sinon P0001 et tout est annulé ; journal en dates et nombres seulement.
- Inverse = drop function seul ; il est écrit que les données effacées ne reviennent pas.
- Bancs (pré-relecture, worktree jetable à 34f37f969b, TZ=Europe/Berlin) : aufbewahrung-pglite 10/10 ; avec datenschutz-pglite et tagesbericht-basis-pglite : 3 fichiers, 73/73, code 0.

## R1 (bloquante) — clé propre
La purge RÉELLE est armée par `read_from["tagesbericht:datenschutz"] = "an"` (l.106-108). Allumer Datenschutz (Auskunft, Schwärzen, Art. 13) armerait donc aussi la purge réelle. Décision TB.2 (qegy, délégation du propriétaire) : clé propre `tagesbericht:aufbewahrung_loeschen` (absente = AUS). À corriger dans la migration (encore non posée), la fiche docs/schalter/tagesbericht-datenschutz.md (l.26) et ETAT-CIBLE.json (l.1828), avec un cas de banc (clé datenschutz "an" + aufbewahrung_loeschen absente → 42501, rien effacé).

## Nits (non bloquants, au choix de M8.ctrl, écrit)
- N-a : exiger Stichtag ≥ 2026-01-01.
- N-b : verrou pris aussi à blanc (voulu, l.39-40) : acter ou restreindre au réel.
- N-c : import (220000 l.101) et écriture d'un jour (base l.474) refusent seulement < 2026-01-01 ; dès 2030, un jour purgé pourrait être réimporté. Sans effet avant 2030 ; à prévoir (lot futur, pas de réécriture de migration posée).
- N-d : la pose écrit aussi une ligne dans tabellen_klassen (métadonnée hors module) : à citer dans le rapport de pose.

## Pour la pose, après R1 (rappel 1065p)
Staging d'abord ; première exécution À BLANC seulement, comptage AVANT/APRÈS par table relevé et envoyé ici ; aucune exécution réelle sans nouveau message ; aucun job.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose)

