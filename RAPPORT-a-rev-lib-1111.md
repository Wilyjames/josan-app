# RAPPORT — a/rev-lib-1111 (Revue 50 « lib »), passation du 11.11.2026

Tête de ce rapport : voir `git log -1` (le commit qui pose ce fichier, sur 892281e1f8). Audit fusionné : a/mod-lib-1111 @00b80abd40.
Base fusionnée : claude/coord-trains-27-28-pamhni @3bd1989c8f. Aucune PR, aucune migration (aucun numéro utilisé), aucun déploiement.

## ÉTAT : INACHEVÉ — pas encore « TÊTE VERTE »
Manquent pour la déclarer verte : fusion `git merge --no-ff origin/a/train-30-assemblage-1111`, `npm run build`, et le rejeu des bancs qui lisent
src/lib/dates.js (F34). Dernière série complète verte (hors 2 rouges de la base) : sur c5a22d9efd (bancs verlauf, 860 fichiers).

## FINI (hash)
| id | fichier | hash |
|---|---|---|
| P001-4 .ics UID stables + annulations | lib/woche.js | 94ab11a2e2 (+f9414b99f9) |
| gemeinsam H1 Yıldız/Łukasz | lib/maSuche.js | ec3cc886fa |
| P006-F1 Unterweisungen « Noch keine » | lib/eigene-unterweisungen.js | df49ba8ff9 |
| F12e splitUhrzeit « 07:00 » | lib/format.js | e0148ce982, 7b2707d143 |
| initiales emoji (doublon de l'audit K1, sa version gardée) | lib/format.js | ade6744356 |
| fusion audit (conflits format/maSuche) | — | fba68b5b4a |
| P010-1 = P020-F4 = P100-07 hors ligne pas de déconnexion | lib/startWache.js | 50c7f2a8f7, 892281e1f8 |
| P020-F5 lecture hors ligne → miroir tout de suite | lib/storage.js | 67129d720c |
| P016-F1 Sperre au radar TL/EL (TRANCHÉ) | lib/entscheidungen.js | f57c0fb21a |
| P031-F2 minute impossible, interrupteur `lohn_minute_streng` AUS (corrige l'audit G5) | lib/lohn.js, docs/schalter/lohn-minute-streng.md | 0506a4de31 |
| P061-2 banc repris (correction audit M4) | — | 6333100ecd |
| P027-7/8 = P097-3 cloche titre + « heute fällig » | lib/aktionen.js | b8291863dc |
| P001-5 journal hors ligne S1 | lib/verlauf.js, lib/verlaufTabelle.js | bc952d43e0 |
| P072-2 libellé « Qualitätsmanagement » | data/repositories/planung.js | 4a06a6cdc1 |
| F28 export zeileNachLoeschung | lib/schichtSpeicher.js | e6efc23d29 |
| F16 pas d'e-mail dans versionen[].von | data/repositories/auditMappe.js | b9adfed97a |
| ketten : vorbereiten sur chaîne interrompue refusé | lib/ketten/repository.js | fe102c0298 |
| ketten H-5 Antrag refusé ≠ absence | lib/ketten/repository.js | 7ad2b7beff |
| F12f DATEV injection de formule | lib/export/datev.js | 106b97db78 |
| P081-2 31.02 rejeté | lib/assistent/lesehilfe.js | 0cefa93b36 |
| P083-F5 Ausfallschicht hors « heute » | lib/assistent/faktenraum.js | ef5e78af49 |
| P084-05 hors ligne pas d'erreur S1 interne | lib/verlauf.js | c5a22d9efd |
| F34 berlinDatum JJ.MM.AAAA | lib/dates.js | 3e41e2b487 |

Audit a/mod-lib-1111 : 12 commits relus, tous BONS sauf G5 (bced4c0ab6) CORRIGÉ en 0506a4de31 (paie sans interrupteur).

## RESTE À FAIRE (dans l'ordre)
1. `git merge --no-ff origin/a/train-30-assemblage-1111`, build, bancs de dates.js → « TÊTE VERTE ».
2. P100-06 lib/hartNeuLaden.js:26-38 (hors ligne, ne pas vider les caches) — vérifier d'abord a/fix-lib-2-1111.
3. P091-2 lib/storage.js:255 `versionVergessen` (effacer le spiegelstand, relire la version en fond ; TRANCHÉ).
4. P100-02 = F-080-3 lib/kontenFehler.js:116/137 — vérifier a/fix-lib-2-1111.
5. P094-01 lib/kollisionsText.js:213-219 (cause H2 garée ≠ « Jemand anderes ») — voir d'abord la Revue 34 (P091-3, l.218).
6. P099-04 lib/funktionen.js:136/164 (doublon de code de fonction).
7. 046-7c src/supabase.js:60 (hors ligne : refus immédiat) + P062-4 src/supabase.js:229/282/571/905 (`.retry(navigator.onLine !== false)`).
8. **046-1 src/supabase.js:288/353/1054-1064 + lib/kvEigen.js : NON FAITE** (rejeu CAS après 42501 d'une clé « lue en part »).
9. P100-08 lib/profil-laden.js:143-147 ; banc frage-doppeltipp (parcours 009, lib/frage.js) ; P-19 revue projekte (a/rev-projekte-1111 @03801bf5ff).
10. 050-F4/F4b lib/verlauf.js:1019/1030 + lib/verlaufNutzung.js:74-91 ; VL-R1 `verlaufListeGezielt` ; F23 data/repositories/planung.js:193-196 ; F27 lib/storage.js:487 + lib/files.js:195 ; ketten H-4 lib/ketten/repository.js:366/650 ; G1 à remettre derrière un interrupteur AUS (règle de paie inchangée).

## REFUSÉES / HORS PÉRIMÈTRE (détail : docs/revue-1111/lib-hors-perimetre.md)
- P004-02 lib/storage.js:2347/2366 — voie juste côté material (`uebergabeBestaetigen` en CAS strict, src/modules/material/repository.js:1228-1243 ; puis RPC neuve derrière AUS).
- lib/rechteKatalog.js:105 (P069-02, `["master","fuhrpark","chefin"]`) — à livrer AVEC la migration 20261111318000 sur a/rev-fuhrpark-1111 (sinon w4-rechte-einheit-pglite rouge).
- lib/backup.js F12a/b/c (:797/:807/:819/:1652/:1811-1821) et lib/files.js:190 (P002-5) — tenus par a/lot-c-sid-1111.
- F12d einsatzsteuerung/strecke-holen.js:71-74 → `geocodeMitGrund`.
- planMerge.js, globalSuche.js, konsequenzen.js : au coordinateur (a/fix-planmerge-1111, a/fix-lib-1111) — non touchés.
- lib/assistent : P083-F1/F2, F12g → « Correctifs lib-sous-dossiers ».
- dokument/ablage.js, audit/quellen.js:56-57 : non faits.

## DÉCISIONS TRANCHÉES (délégation)
- .ics : anciens UID de position annulés (gardé).
- geld.js:506 regAnrs : inchangé (banc existant l'épingle).
- P016-F1 : SPERRE_ZIEL TL/EL → plan.
- P031-F2 : interrupteur `lohn_minute_streng` AUS (bascule : VITE_LOHN_MINUTE_STRENG=an ; runbook docs/schalter/lohn-minute-streng.md).
- D1–D6 de l'audit : introuvables dans la branche de l'audit.
- G1 : règle de paie actuelle à rétablir derrière AUS (pas fait).

## Question notation (repository.js:483)
La relecture rend la COPIE LOCALE tant que l'écriture attend en file (lib/storage.js:483, `ausstandWert`), sinon la valeur serveur (ou la valeur gardée à version inchangée, storage.js:464). Correction côté notation : relire sans la file, ou après l'envoi.

## BANCS (codes nus)
- storage.js, 1611 fichiers @67129d720c : EXIT 1 (rouges : buecher, w2-datenschicht — tous deux rouges sur la base).
- verlauf + verlaufTabelle + planung, 939 fichiers @4a06a6cdc1 : EXIT 1 (mêmes deux rouges).
- verlauf.js, 860 fichiers @c5a22d9efd : EXIT 1 (buecher seul).
- lohn 292 : 0 · entscheidungen 83 : 0 · aktionen 102 : 0 · ketten 18 : 0 · faktenraum 24 : 0 · datev 13 : 0 · auditMappe 13 : 0 · startWache 6 : 0 · berlinDatum 17 : 0.
- Rouges de la base : src/modules/dokumentation/__tests__/buecher.test.js:636 (Kosten 175.885,22 € ≠ 130.830,00 €) ; src/__tests__/w2-datenschicht.test.js (artefact src/lib/echtzeitKarte.js à régénérer au train).
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901 ; nombre de lignes de chaque source touchée inchangé.
- eslint : 0 erreur ajoutée (préexistantes : lib/storage.js:437, lib/verlaufTabelle.js:48).
