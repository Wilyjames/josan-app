# RAPPORT a/u-app3-1111 — 2e fenêtre App.jsx, wagon 7 (fautes M2 001–025, 019, P020-F10, P076)

Branche neuve tirée de la prod 3b3815f013 (32e), prod fusionnée ensuite (32f, 32g, 32h, 32i @c15b37dde7). Fichiers : `src/legacy/App.jsx`
(remplacements seuls, 22520 lignes), bancs copiés des parcours, `src/__tests__/u-app3-1111/`, ce rapport, et les transpositions de lecteurs ci-dessous.

## Fait (faute → correction)
| # | Faute | Correction (App.jsx) | Banc |
|---|---|---|---|
| 1 | P001-3 / P008-2 | MaPlan : `all` mémoïsé sur `[week,einsatzWeltStand()]` | parcours-001/plan-tor-memo, parcours-008/p008-plan-memo-ohne-bestaetigungstor |
| 2 | P008-1 | en-tête du Plan : une Schicht passée non confirmée ne compte plus (même juge que Stunden : `istGeleistet`) | parcours-008/p008-plan-zaehlt-vergangene-unbestaetigte |
| 3 | P002-7 | saveIst : la lecture de clôture est bornée à 0,8 s (au-delà = ignorance, la saisie passe ; le verrou du dépôt de paie reste) | parcours-002/ist-offline-wartet |
| 4 | P005-02 | cloches d'un Antrag = anciens destinataires ∪ `antragGlockenEmpfaenger(typ)` (sauf Vorschuss, qui a son chemin) ; clé `antragGlockenId` ; mot « Mitarbeitergespräch » | parcours-005/p005-02-antrag-glocken-empfaenger |
| 5 | P011-2 / 3 / 4 | Reihenfolge der Vorschläge `disabled={nurLesen}` ; Cockpit « Einsätze heute » sans Storniert ; Wochenplan « bestätigt » sur `best.bilanz.gesamt` | parcours-011/teamleiter-wochenplan-cockpit (① = P011-1, chez A.u-app1) |
| 6 | 021-F2 / F3 | Cockpit : heute filtré `geplanteSchicht && !abw` ; « Schichten / Netto-h Woche » = le même `computeWeek(…,{basis:"geplant",ausser})` que la Wochenbilanz | parcours-021/cockpit-zahlen |
| 7 | 025-F4 (rouvert) | `openA` et `openAEnt` comptent `sonstigeOffen` (Tausch/Vorschuss que ce profil décide) ; la pastille lit `openA` seul | parcours-025/p025-tausch-fehlt-im-antraege-zaehler |
| 8 | 015-F1..3 | REJOUÉ seulement : prod + d (d est déjà dans la prod) → toujours ROUGE (5/8 : F1, F2, F3, F5, F6) ; rien posé (faute d'A.u-app1) ; banc retiré de la branche | parcours-015/tl-antraege-schirm (relevé) |
| 9 | P010-3 (part App) — le banc du module (parcours-010/profil-telefon-falsch) est au wagon m2/zero-p010-3, retiré d'ici | onBlur hérité Telefon et Notfall-Telefon : saisie non vide hors 6–15 chiffres refusée avec avertissement | u-app3-1111/p010-3-app-telefon-onblur |
| 10 | 019-F1 / F2 | `personalaktenDarf=darfPersonalakte(drole)` sur Name, « × », `upd(name)` et `del()` — PART AVEC m2/zero-p019-personalakte-1111 | u-app3-1111/p019-f1-f2-app-personalakte, parcours-019/stamm-personalakte-recht |
| 11 | P020-F10 | « Passwort ändern » ferme le menu (repris de f05264767b) | lot-c-app-1111/p020-f10-passwort-schliesst-menue |
| ~~12~~ | P076-F1 / F3 / 086-1 | RETIRÉ sur ordre d'A (doublon de m2/zero-p076-086-1111, train 33) : revert 0e68683633, bancs retirés 09befa97b6 | — |

Interrupteurs : aucun. Pourquoi : P011-2 et 019-F1/F2 retirent un geste que le serveur refuse déjà
(P011-2 : `strategieWaehlen` sort sur le même `nurLesen` ; 019 : 403 `mitarbeiter_umbenennen`, porte `verwaltung` —
constat vert du banc parcours-019). Aucun calcul de paie touché (P002-7 garde le verrou du dépôt).

Transpositions (commits séparés, aucune borne montée, aucune assertion retirée) :
- 3168ed1abc : p008-plan-memo reçoit `einsatzWeltStand` dans sa portée ; ist-offline-wartet coupe saveIst au début de la ligne `all` et reçoit `istRueckfrage` (P062).
- eacc1facf0 : beiseite-verweigert-ui-angebot — Name, « × » et upd(name) attendus sur `personalaktenDarf` (019-F1/F2).
- w3-bestaetigung-plan-durchfuehrung ④ : la ligne `total` attendue est celle de P008-1.
Lecteurs satisfaits sans transposition (la ligne garde la forme lue) : agenten-bau7 (P002-7), agenten-konf2-s37 et agenten-szenario-s37 ⑨ (P005-02),
sim5-t6u-cascade-16 ⑧ (019-F2).

## POINT D'ARRÊT
voir le RENDU du bus (résultats des lecteurs et merge-tree).
