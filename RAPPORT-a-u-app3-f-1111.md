# RAPPORT a/u-app3-f-1111 — 2e fenêtre App.jsx, wagon f

Base : la prod 33 (8ccb1e3112). La branche m1/ba-02-ersatz-1111 (@c7376e1bec, M1) est fusionnée en local,
parce que F-BA02-02 a besoin de son PlanungsPanel (prop `statusVon`). Le wagon part au train avec elle ou après elle.
Fichiers : `src/legacy/App.jsx` (remplacements seuls, 22520 lignes), `src/__tests__/u-app3-f-1111/` et ce rapport.

## Fait (faute → correction)
| # | Faute | Correction (App.jsx) | Banc |
|---|---|---|---|
| 1 | S2 client (M2 t1lt) : le verlaufAkteur d'un compte de bureau ne portait pas sa fiche | l.1351 : `maId:account?.mitarbeiter_id\|\|""` | u-app3-f-1111/verlauf-akteur-buero-maid (prod rouge → vert) |
| 2 | F-BA02-02 (M1.ba-02) : une Schicht refusée n'entrait pas dans « Zu tun » et rien ne proposait de remplaçant | l.11322 : `statusVon={best.statusVon}` sur la balise PlanungsPanel ; `best=useBestaetigung(week)` de PlanEdit (l.7237) | u-app3-f-1111/f-ba02-02-planungspanel-statusvon (2ede5eb58c rouge → 0dcabc49b1 vert) ; ba02-abgelehnt-ersatz-zutun (M1) vert |

Interrupteurs : aucun. Pourquoi : F-BA02-02 ajoute une ligne dans « Zu tun » et ne retire rien. S2 ajoute un champ sans rien réduire.
Transpositions : w3f-fichen (l.136) et r33-signatur (l.63), commit 0e4af47478.

## POINT D'ARRÊT
Sans navigateur ni suite entière (STOP du 12/11 06:07Z). Bancs ciblés lancés sans les variables VITE_SUPABASE_*.
