# RAPPORT M1.ba-12 — T11 Chat d'une Baustelle terminée : écrire encore 30 jours (12.11.2026)

Concept : `coord/bus-1111:travail/concepts/T11.md` (validé par le propriétaire). Base : prod 33b @ed6b4c7ad0.
Branche : `m1/ba-12-t11-1112`. Elle se fusionne par git merge, sans rebase.

## Tableau
| livrable du concept | où | état |
|---|---|---|
| Écriture permise N jours après la fin (30, réglable), puis lecture seule | `src/modules/chat/nachAbschluss.js` ; porte `fassadeSenden` (`chat/repository.js`) ; `maTeamB1/TeamFil.jsx` ; serveur : migration T11 | client FAIT ; migration écrite et prouvée, **numéro attendu de A** (DEMANDE 08:11Z) |
| Bandeau « Baustelle abgeschlossen – noch X Tage » | `TeamFil.jsx` (`nachAbschlussText`) | FAIT |
| Interrupteur `read_from["chat:nach_abschluss"]`, AUS | client et serveur ; délai `read_from["chat:nach_abschluss_tage"]` ; fiche `docs/schalter/chat-nach-abschluss.md` | FAIT |

## Ce que j'ai tranché, et pourquoi
- **J se lit dans l'id du fil**, comme `konvArchiviert`, et le serveur fait la même lecture : le jour de la Schicht pour `s_…`, le dimanche de la semaine pour `b_…`. Le client et le serveur comptent donc les mêmes jours. Le fil de Baustelle peut ainsi gagner jusqu'à 6 jours sur sa dernière journée réelle : l'id ne porte pas cette journée.
- **« Réglable »** = `read_from["chat:nach_abschluss_tage"]`, un entier de 0 à 365, sinon 30. C'est la même carte que l'interrupteur, sans table neuve.
- **Le serveur ne jugeait pas la date en KV** : la règle MA de `chat:konv:*` ne juge que l'auteur. Le banc « J+31 refusé côté serveur » demande donc une garde neuve, sous l'interrupteur. AUS, elle ne fait rien. Elle juge les sessions Mitarbeiter et les messages NEUFS seulement : pas les quittances de lecture, pas la Disposition.

## Bancs (rouges sans le correctif → verts avec)
| banc | sans le correctif | avec |
|---|---|---|
| `src/modules/chat/__tests__/t11-nach-abschluss.test.jsx` (7) | ROUGE (module absent) | 7/7 VERT |
| `src/__tests__/t11-1112/t11-chat-nach-abschluss-pglite.test.js` (6, serveur) | ① sans la migration, J+31 PASSE au serveur (la faute, mesurée) | 6/6 VERT avec la migration provisoire (locale, non commitée) |
| voisins : `src/modules/chat`, `src/modules/maTeamB1`, 41 fichiers qui lisent TeamFil ou le dépôt chat | — | 171 fichiers et 1588 tests VERTS (5 ignorés : déjà ignorés sur la prod) |
| sondes et déclencheurs : lotb-wachen-probe, lotb-nachzug, werkstatt-termin, wache-sonden-t26, dat-dokumente-tueren, s-index-03, migrationen-versionen, 429305 | — | VERTS avec la migration |
| `hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js` ⑤ (registre des déclencheurs, A.chef-train) | — | ROUGE avec la migration : +1 déclencheur. Acte de registre COMBINÉ (T11, T08, T02), demandé à A.chef-train par M1. À poser à l'entrée du wagon |

## Migration
Fichier NEUF `<numéro>_t11_chat_nach_abschluss.sql`. Il pose `chat_nach_abschluss_garde()` et `trg_15c_chat_nach_abschluss`, puis réaligne la sonde. Il est rejouable et a un ROLLBACK (déclencheur, puis sonde, puis fonction). Aucun DELETE, aucune donnée. Le texte attend dans le scratchpad de la session.

## POINT D'ARRÊT (12.11 ~08:20Z)
- Poussé : `m1/ba-12-t11-1112` (client, banc client et écran, fiche, ce rapport).
- En local seulement : la migration et le banc PGlite (`attente/`), qui attendent le numéro de A.
- Suite : le numéro → poser le fichier, committer le banc, le rejouer, demander la relecture à A.mig → RENDU WAGON avec « +1 déclencheur » (acte de registre combiné).
- Le RENDU T04 passe avant : ordre de M1.
