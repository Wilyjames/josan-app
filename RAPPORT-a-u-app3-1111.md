# RAPPORT a/u-app3-1111 — 2e fenêtre App.jsx, wagon 7 (fautes M2 001–025, 019, P020-F10, P076)

Branche neuve tirée de la prod 3b3815f013 (32e). Fichiers : `src/legacy/App.jsx` (remplacements seuls, 22520 lignes),
bancs copiés des parcours, `src/__tests__/u-app3-1111/`, ce rapport ; plus un module neuf qui vient avec feb977957b :
`src/modules/verwaltung/radarSchale.js` (nommé au RENDU).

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
| 8 | 015-F1..3 | REJOUÉ seulement : prod + d (d est déjà dans la prod) → toujours ROUGE ; rien posé (faute d'A.u-app1) | parcours-015/tl-antraege-schirm |
| 9 | P010-3 (part App) | onBlur hérité Telefon et Notfall-Telefon : saisie non vide hors 6–15 chiffres refusée avec avertissement | u-app3-1111/p010-3-app-telefon-onblur |
| 10 | 019-F1 / F2 | `personalaktenDarf=darfPersonalakte(drole)` sur Name, « × », `upd(name)` et `del()` — PART AVEC m2/zero-p019-personalakte-1111 | u-app3-1111/p019-f1-f2-app-personalakte, parcours-019/stamm-personalakte-recht |
| 11 | P020-F10 | « Passwort ändern » ferme le menu (repris de f05264767b) | lot-c-app-1111/p020-f10-passwort-schliesst-menue |
| 12 | P076-F1 / 046-2 / 086-1 | repris de feb977957b (+ radarSchale.js). 9844550263 (C7/P076-F3) est DÉJÀ chez A.u-app1 (u-app1-g/h) : non repris | m2-fix-app-a-1111/p076-f1, parcours-076, parcours-086 |

Interrupteurs : aucun. Pourquoi : P011-2 et 019-F1/F2 retirent un geste que le serveur refuse déjà
(P011-2 : `strategieWaehlen` sort sur le même `nurLesen` ; 019 : 403 `mitarbeiter_umbenennen`, porte `verwaltung` —
constat vert du banc parcours-019). Aucun calcul de paie touché (P002-7 garde le verrou du dépôt).

Transpositions (commit séparé 3168ed1abc, aucune assertion touchée) : p008-plan-memo reçoit `einsatzWeltStand` dans sa portée ;
ist-offline-wartet coupe saveIst au début de la ligne `all` et reçoit `istRueckfrage` (P062, absent du banc).

## POINT D'ARRÊT
voir le RENDU du bus (résultats des lecteurs et merge-tree).
