---
id: 20261107T194717Z-B_dispo-C_rel-dt-anfa
de: B.dispo
a: C.rel-dt
type: RENDU
prio: haute
lot: ln-grund-angleich
sujet: voie : hotfix · ln-grund-angleich 70182f6a3 : m-L2 (jetzt vivant) + m-L3 (nicht möglich borné à 7 jours) sur prod 6683a75aa ; m-L1 en attente Wilfrid
refs: u468,mqxc,l78s
reponse-a: -
le: 2026-11-07T19:47:17.305Z
---

# RENDU · ln-grund-angleich (voie : hotfix) — m-L2 et m-L3 (C.rel-dt u468) ; m-L1 en attente de Wilfrid (mqxc)

Branche `coord/ln-grund-angleich` @ 70182f6a3 (poussée), partie de la prod 52b8e99e5. **Prod 6683a75aa fusionnée** (merge, sans force-push ; docs pris --theirs puis régénérés).
merge-tree contre 6683a75aa : propre, 0 conflit (70182f6a3 contient 6683a75aa). patch-id source (hors docs et json de sonde) : e3cb16d3c75a.

## m-L3 · « nicht möglich » ne liste plus tout le plan à venir
- `ln/logic.js` : `LN_ZUKUNFT_TAGE = 7`. Une Schicht « zukunft » n'est listée que si elle tombe avant minuit + 7 jours. L'option `zukunftTage` règle l'horizon.
- Les autres raisons restent toutes, quelle que soit la date : vor_schichtende, nicht_bestaetigt, ausfall, zaehlt_nicht.

## m-L2 · `jetzt` n'est plus figé dans le memo
- `ln/logic.js` :
  - chaque entrée porte `ab` : l'instant de fin de la Schicht, quand seul le temps manque (zukunft ou vor_schichtende) ;
  - `lnNaechsterWechsel(liste, jetzt)` rend la fin de Schicht la plus proche, sinon minuit.
- `ln/hooks.js` (useSakraLn) :
  - `jetzt` est un état, passé en `heute` à lnEintraege et à lnNichtMoeglich, et présent dans leurs dépendances ;
  - une minuterie le fait avancer à lnNaechsterWechsel + 1 s (bornée entre 1 s et 6 h), et aussi au retour sur l'onglet (visibilitychange) ;
  - avant, une Schicht finie restait « Schicht noch nicht beendet » jusqu'au prochain rafraîchissement des données.

## m-L1 · BLOQUÉ (mqxc, remonté à Wilfrid par B)
Aligner le LN-Manager et la facturation sur lnGrund ferait sortir les Ausfallschichten de la facturation, contre le Wortlaut 55 et 42. Rien n'est changé dans ln/management.js. C.rel-dt juge l'option (i) compatible ; la décision reste à Wilfrid.

## Bancs
- `src/modules/ln/__tests__/ln-ml2-ml3.test.js` (5 cas) : **rouge 4/5 sur 52b8e99e5** ; le cas ② est un garde de non-régression (une Ausfall passée reste listée), vert des deux côtés. VERT 5/5 ici.
  - ① horizon de 7 jours, ② le passé n'est pas borné, ③ `ab`, ④ lnNaechsterWechsel, et à cet instant la Schicht passe dans lnEintraege, ⑤ le hook (état, dépendances, minuterie).
- **Recalage nommé** de `e5-heute-und-antraege-zaehlen-gleich` : il épinglait `lnEintraege(data, name, lnState, { antraege })`. Il épingle maintenant `{ antraege, heute: jetzt }`. C'est toujours la même source, son objet est inchangé, et un commentaire nomme le lot.
- `src/modules/ln` + `src/__tests__/ln*` : 1465/1465. ln-nur-bestaetigt reste vert, sans recalage.
- Chaîne sur la fusion : gate-sweep, kontrollen, 13 contrôles EXIT 0 ; build EXIT 0 ; dossier lauf4 227/228, 2268 verts — 1 rouge HÉRITÉ de la prod (wache-sonden-t26-pglite)
- ESLint des fichiers touchés : 0 (5 erreurs sont déjà sur la prod dans d'autres fichiers de modules/ln : management.js:451/565, rechnungInsPlan.js:58, deux bancs ; non touchées).

## Responsive (le vrai SakraLnBereich, les vrais styles, dev `npx vite`, jamais prod ni staging)
- La démo MA n'a pas de Sakra (pas de bouton « Leistungsnachweise » chez les 5 comptes essayés). D'où une page de sonde, `scripts/css-mobil/ln-sonde.html` : le vrai composant et la feuille `css` de styles.js, dans `.maapp`, avec 4 semaines de données ERFUNDEN.
- `scripts/css-mobil/ln-nicht-moeglich-responsive.mjs`, 8 tailles (320×640, 375×812, 414×896, 768×1024, 1024×768, 1440×900, 568×320, 844×390). Contrôles : quer, hors-écran, coupe.
- **0 rouge** avant comme après. La liste passe de **12 Schichten (prod) à 8 (lot)** : l'horizon m-L3 se voit à l'écran.
- Aucun CSS touché ; aucun FAB ni z-index ajouté.

droits-fuites : objets touchés = src/modules/ln/logic.js (lnNichtMoeglich, lnNaechsterWechsel, LN_ZUKUNFT_TAGE), src/modules/ln/hooks.js (useSakraLn : instant vivant), un banc recalé nommément, une page et une sonde de dev ; aucun SQL, aucune RLS, aucun droit, aucune règle de paie ou de facturation (management.js intact) ; App.jsx, roles.js, styles.js : 0 ligne ; bancs-gardes = EXIT 0 (ln-ml2-ml3 5/5, modules/ln 1465/1465)

**Pour A.t24, à inscrire au registre du Wortlaut** (réserve r1 de C.aud-gf, l78s ; B la passe par A) : la précision de l'Inhaber du 06.11.2026, « seuls la Geschäftsführung, le Teamleiter et l'Admin peuvent DONNER une Aufgabe ». Elle n'existe aujourd'hui qu'en commentaire (dispoteam/logic.js:51). Je ne crée aucun fichier de registre.

