# RAPPORT M1.ba-13 — T08 « Protocole véhicule daté après coup » (12.11.2026)

Branche `m1/ba-13-t08-1112`, tirée de la prod @ed6b4c7ad0 (git merge, jamais de rebase).
Concept : `travail/concepts/T08.md` (bus). Interrupteur : `read_from["fuhrpark:protokoll_datum"]`, **AUS par défaut**.
(T05 est fini sur `m1/ba-13-t05-1112`, avec son propre rapport.)

## Tableau
| livrable du concept | où | état |
|---|---|---|
| Champ date et heure (défaut maintenant, passé permis avec motif, futur refusé) | FahrzeugProtokollSheet.jsx (EIN), `protokollZeit.js` | FAIT |
| Pas de chevauchement avec un autre détenteur | `protokollZeitFehler` (client) + migration (serveur, 42501) | FAIT |
| Le Verlauf garde l'heure de saisie ET l'heure déclarée | repository.js : `ts` + `zeitpunkt`/`zeitpunktGrund` ; Verlauf `zeitpunkt`, `erfasst` | FAIT |
| Migration NEUVE | `20261112990000_t08_fuhrpark_protokoll_datum.sql` — **nom provisoire**, numéro demandé à A (bus …-zpg3) | ATTENTE A / A.mig |
| Fiche | `docs/schalter/fuhrpark-protokoll-datum.md` | FAIT |

## Décisions (pourquoi)
- **Vide = maintenant, rien n'est envoyé** : le geste d'aujourd'hui reste exactement celui d'aujourd'hui, même sous EIN
  (R33 : la remise des clés ne bloque jamais ; aucune règle nouvelle ne juge un protocole sans `zeitpunkt`).
- **Motif dès 15 min** dans le passé (en dessous, c'est la même remise) ; futur refusé avec 5 min de marge d'horloge.
- **Chevauchement** lu dans les protocoles non révoqués du véhicule, chacun à son heure : Rückgabe refusée si un autre
  détenait la voiture à T, ou si une Rückgabe suit ; Übernahme refusée si la Rückgabe d'un autre suit. Une Übernahme
  sur un détenteur sans Rückgabe ensuite reste une remise de main en main, comme « maintenant » aujourd'hui.
- **Kilométrage** d'un PV antidaté : jugé contre les protocoles d'AVANT son heure (`protokolleVor`), et pas au-dessus
  de celui d'après.
- **Un PV antidaté qui n'est pas le dernier ne déplace pas la Zuordnung** (sinon un trou rempli dans le passé
  enlèverait la voiture à son conducteur actuel). S'il est le dernier, la Zuordnung suit comme aujourd'hui, datée du jour.
- Pour T07 (ba-14, conducteur à la date) : l'heure réelle d'un protocole = `zeitpunkt`, sinon `ts`
  (`protokollWann`, exporté).

## Bancs (vitest, sans navigateur, 4 VITE_SUPABASE_* retirées)
| banc | sur la prod (sans le correctif) | avec |
|---|---|---|
| `src/modules/fuhrpark/__tests__/t08-protokoll-datum.test.js` (11) | 8 rouges (seuls les cas de règle pure et AUS passent) | **11 verts** |
| `src/__tests__/t08/fuhrpark-protokoll-datum-pglite.test.js` (5) | 2 rouges (matrice EIN, fonction serveur) | **5 verts** |
| voisins : 485 fichiers qui nomment fuhrpark (7533 tests) | — | verts sauf 2 : `sceaux-morts-aucun-de-plus` (DÉJÀ rouge sur la prod @ed6b4c7ad0, BEWEIS : pas à moi) ; `r1-nachzug-szenen` (délai de 20 s sous charge, vert seul) |
| PGlite d'inventaire (sondes, déclencheurs app_state, fuhrpark, t08) : 177 fichiers, 3336 tests | — | verts sauf 1 ATTENDU : `c-eventlog-stand-ohne-transition` ⑤ compte les déclencheurs d'app_state — **+1 déclencheur** (trg_17_fuhrpark_protokoll_datum) ; acte de registre combiné demandé par M1 à A.chef-train (avec T11, trg_15c) ; borne NON touchée ici |

## POINT D'ARRÊT
- Tête poussée @df21e75c7e (+ ce rapport). Mes ajouts sont hors des lignes de ba-05 : 0 conflit (merge-tree) avec m1/ba-05-terrain-fuhrpark-1111, m1/t02-1112, m1/ba-14-t07-1112 et la prod.
- Attendu : numéro de migration par A → renommer le fichier (et MIG du banc PGlite), relecture A.mig, RENDU WAGON.
