# ABW-X04 — volet assistant (et verdict sur le volet LagerAbgleich)

Coordinateur cloud, 22.10.2026, branche `sim5-koordinateur`. Routage d'origine :
O1 → O2 (assistant) et O1 → O6 (LagerAbgleich), `ROUTAGE.jsonl`. Les deux lignes
avaient rendu et ne travaillaient plus : le coordinateur cloud a pris le geste.

## L'écart

X04 est prouvé à l'écran (`ist/x04-mois-clos-ecran.json`, LohnMonatView) et
corrigé par O1. La coordination a demandé la cause, pas ce seul bouton
(`COORDINATION.md`, 10 h 40). Le recensement d'O1 a trouvé deux portes de
l'assistant qui écrivent le plan sans consulter la clôture centrale du mois :

- `planSchreibenTuer` (`src/lib/assistent/planTuer.js`) écrit une personne sur
  une Schicht ;
- `planZuruecknehmenTuer` (`src/lib/assistent/planZurueck.js`) vide la cellule.

Elles gardaient la qualification (`darf`), jamais le mois.

## Rouge d'abord

`src/lib/assistent/__tests__/sim5-x04-die-tuer-des-assistenten-nimmt-keinen-geschlossenen-monat.test.js`
— sur le code d'avant : 2 rouges sur 4, pour la bonne raison (« promise resolved
{ ok: true } instead of rejecting » : les deux portes écrivaient dans octobre
clos) ; les deux témoins (mois ouvert) verts. Sortie : `evidence/ABW-X04-ASSISTENT/fix/rouge.txt`.

## Le correctif

Les deux portes demandent, après leur jugement et AVANT `updateWeek`, la même
autorité que le Wochenplan : `ersterGesperrterMonat([monthKey(jour)], h.istGeschlossen)`
(`src/lib/bugs947/monatsgarde.js`). Un mois clos lève un refus
`monat_geschlossen` portant le mot exact de `App.jsx:7634` :
« Oktober 2026 — Monat abgeschlossen: keine Änderung mehr möglich. » Rien ne
part : ni écriture, ni trace, ni cloche.

- `planTuer.js` : la ligne d'import de `dates.js` est REMPLACÉE (elle porte
  aussi l'import de `monatsgarde.js`) au lieu d'insérer une ligne : les lignes
  125 et 236, citées par le LAUF 4, restent à leur place (vérifié). Le banc de
  source (`smart-plan-tuer-quelle`) tient : aucun dépôt importé, un seul
  `Object.assign`, une seule écriture `h.updateWeek(`.
- `planZurueck.js` : deux imports, quatre lignes après le jugement.

**Ce qui reste à l'hôte, et qui est routé à O1** (`App.jsx` est à lui, et il est
active) : les deux montages `planSchreibenTuer({…})` et
`planZuruecknehmenTuer({…})` d'`App.jsx` (l.6011/6016 et l.6195/6197) doivent
passer `istGeschlossen:mk=>abschlussRepository.istGeschlossen(mk)`, en
remplaçant leurs lignes (jamais en insérant). Tant que l'hôte ne la passe pas, la
porte se comporte comme avant (`ersterGesperrterMonat` ne ferme rien sans
lecture) : le correctif ne casse rien en attendant, il ne protège qu'une fois
câblé.

## Vert

- le banc : 4/4 (`fix/vert.txt`) ;
- voisins : `src/lib/assistent`, `smart-plan-tuer-quelle`, `src/__tests__/bugs947/l05`
  — 84 fichiers, 751 tests verts (`voisins.txt`) ;
- `src/__tests__/gate-sweep` et `src/__tests__/lauf4` — 144 fichiers, 1615 verts,
  2 skipped préexistants, aucun rouge (`gate-sweep-et-lauf4.txt`). Les deux portes
  ne sont pas des méthodes de dépôt : le Gate Sweep ne les mesure pas, et son
  JSON n'a pas bougé.
- `BEFUNDE-M4.jsonl` relu : aucune entrée sur ces portes.

## Verdict sur le volet LagerAbgleich : PAS UN ÉCART

Le routage d'O1 disait que `LagerAbgleich.jsx` « ne consulte aucune clôture de
mois ». C'est faux sur toutes les têtes (`bugs947/integration`, `sim5/integration`,
`sim5/korrektur-o1` portent le même fichier) : `vereinheitlichen`
(`src/modules/material/components/LagerAbgleich.jsx:60-72`) lit
`abschlussRepository.istGeschlossen` POUR CHAQUE MOIS des lignes touchées, compte
un état illisible comme clos, n'écrit aucune ligne d'un mois clos et le DIT dans
son toast (« … in abgeschlossenen Monaten unverändert »). Clause 555, déjà en
place. Rien à corriger.
