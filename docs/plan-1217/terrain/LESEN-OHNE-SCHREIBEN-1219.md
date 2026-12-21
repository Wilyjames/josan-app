# O1 — écritures déclenchées par un simple affichage (TERRAIN, 19.12.2026)

Base : prod **b1eebe51f3**. Méthode : relevé STATIQUE (scripts du scratchpad, jamais committés) de tous les `useEffect` /
`useLayoutEffect` / `setInterval` de `src/` qui appellent un écrivain (direct, ou fonction locale qui écrit), puis
lecture des sentinelles montées dans la coque (`src/legacy/App.jsx` l.5554-5577) et du chemin de lecture du plan.
Paie : chaque chemin passé à la règle du surveillant (`PAIE_REGEL`) ET à `/(^|\/)lohn/i` AVANT lecture ; aucun fichier
de paie ouvert. Clés : `docs/plan-1217/CLES-AN-PROD.txt` (09:10Z).

Classes : **voulue** (décision nommée, ou geste de la personne) · **à supprimer** (écrit chez qui ne fait que regarder)
· **derrière une action** (n'écrit qu'après un geste).

| # | Où (fichier:ligne @b1eebe51f3) | Ce qui est écrit | Qui (profil) | Classe | Suite |
|---|---|---|---|---|---|
| 1 | `src/data/repositories/planung.js:905` et `:1319` → `tabellenAbgleichen` `:589` | `plan_woche_schreiben[_zeile]` + Verlauf `plan_tabellen_nachgezogen` — **seulement si** `abgleichBeimLesen("planung")` | — | déjà coupé (R3.4) | `quellenRegister.js:134` `aktiv: false` → `abgleichBeimLesen` rend `false` (`:448`) ; un écart se compte (`abweichend_ungeschrieben`), rien ne s'écrit. Rien à faire |
| 2 | `src/legacy/App.jsx:1562-1568` → `src/lib/laufendeWoche.js:90-97` | semaine courante manquante : `writeWeek` (`plan_woche_schreiben_zeile`), `writeIndex` (`plan:index`), Verlauf `woche_angelegt` | master, chefin, teamleiter, einsatzleiter (droit `plan`) ; les autres : refus local par `planRechtFehler` AVANT tout réseau | **voulue** (décision 25 du propriétaire, 05.09) — une fois par semaine | C'est l'écriture vue au contrôle staging (O1, 08:5x) : le lundi, la 1re ouverture par un profil `plan` crée la semaine. Non touché |
| 3 | `planung.js:1368` `rejeuInDieTabellen` (file `vormerkenWeek`) | la semaine déposée hors ligne rejoint les tables | la personne qui avait saisi | **voulue** (son geste, rejoué) | Non touché |
| 4 | `src/legacy/App.jsx:4609-4619` → `bilanzW.vormerken` | photo de la semaine `state:smart-bilanz` (Lage, 1re ouverture de la semaine) | les quatre profils de la Lage | **voulue** (exception nommée `wochenbild`, Koordinator 28.10 ; un essai par semaine et par page) | C'est le « veilleur /lage » du contrôle staging. Non touché |
| 5 | `App.jsx:5554` → `src/modules/material/components/MaterialWaechter.jsx:146-175` | cloches `material_rueckgabe_faellig`, `material_bestand_niedrig`, « Material geplant » ; retrait `material_ausgegeben` | **tout profil de bureau** (montée sans porte) | **à supprimer** chez qui n'a pas `schreiben.material` | **Corrigé** sous `fix:lesen_ohne_schreiben_1219` (AUS) |
| 6 | `App.jsx:5557` → `src/modules/fuhrpark/components/FuhrparkWaechter.jsx:94-102`, `bedarfGlocke.js:30-31`, `ohneUebergabeGlocke.js:31`, `FuehrerscheinWaechter.jsx:22-24` | cloches `fz_tuev`, `fz-bedarf`, Übergabe, `fz_fuehrerschein` (pose + retrait) | **tout profil de bureau** (montée sans porte) | **à supprimer** chez qui n'a pas `schreiben.fuhrpark` | **Corrigé** sous la même clé |
| 7 | `App.jsx:5564` `KraftstoffWaechter` | relances Tankbeleg | `kraftstoff.bearbeiten` | voulue (W1-k, porte de droit) | — |
| 8 | `App.jsx:5568` `AbwesenheitWaechter` (+ `FolgeWaechter`) | relances `au_fehlt`, suites Zeitmeldung | droit `abwesenheit` ET écran « abwesenheiten » (`abwesenheit:waechter_nicht_beim_lesen_1121` AN) | voulue (sur l'écran de traitement) | — |
| 9 | `App.jsx:5568` `UebertragVerfallWaechter` | marque `uebertragVerfallGebucht[jahr]` + Verlauf | porte `still` sans le droit (`urlaub:uebertrag_verfall_waechter` AN) | voulue (audit 18-K4 : la déchéance se booke sans écran) | une ligne par année |
| 10 | `App.jsx:5571` `UnterkunftWaechter` | candidats + cloches Unterkunft | droit `unterkunft` | voulue (W1-k) | — |
| 11 | `App.jsx:5577` `KoordinationWaechter` | escalade d'Aufgabe ; rappel d'échéance | escalade : **rien** côté écran (`koordination:eskalation_server_1130` AN, `eskalationServerFuehrt()` sort) ; rappel : `todo:frist_erinnerung` (absente de la liste AN) et seulement après le 1er geste | derrière une action / serveur | — ; `LvWaechter` (Projekte) hors champ |
| 12 | Fils de discussion : `DispoChatFaeden.jsx:351`, `MaChatSchichten.jsx:444`, `KommTeam.jsx:807`, `SakraKanal.jsx:43`, `maTeamB1/DispoFaden.jsx:41`, `maTeamB1/TeamFil.jsx:90`, `maTeamB2/MaTeamUnterSchirm.jsx:112` | « gelesen » du fil ouvert | la personne qui ouvre SON fil | voulue (l'accusé de lecture EST la lecture) | — |
| 13 | `tagesbericht/components/TagEditor.jsx:628`, `:669` | la frappe en attente part au changement de jour / à la sortie ; brouillons locaux d'autres profils retirés (`!nurLesen`) | l'auteur du Tagesbericht | voulue (sa saisie) | — |
| 14 | `App.jsx:1438` (démo locale), `:1498` (`window.__SEED__`, dev) | magasin local | démo / dev | hors prod | — |

Faux positifs du relevé : `App.jsx:896` (champ qui s'enregistre à la sortie : geste), `App.jsx:1345` (acteur en mémoire),
`lib/eingabePorten.js:51` (liste de noms), `datencenter/hooks.js:108` (écoute `aufSchreiben`, n'écrit pas).

**NON PROUVÉ** : les sentinelles et effets des fichiers de paie (non ouverts par règle) ; les écrivains atteints par plus
d'un saut d'appel hors du fichier de l'effet (le relevé statique suit l'appel direct et les fonctions locales) ; aucune
mesure réseau en navigateur (la boot-bank importe `woche.js`, refusée par le surveillant — voir klick-r2).
