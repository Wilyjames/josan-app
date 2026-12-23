# C2-PLAN-QUELLEN, ligne 1 : LAUF, le moteur du direct
PRÊT · socle durci (`lauf.js`, `kontext.js`, `dauerlauf.js`) · c2/direkt-lauf-1223 @ 543ad47001c · 26/26 tests UTC et Berlin · aucune migration
EN COURS · Teile `appstand`, `woche`, `kurz`, tables de `quellen` · et un banc d'égalité commun (script d'origine contre Teil), à venir sur la même branche

## Rien ne casse : un Teil écrit pour le premier socle marche tel quel
Nouveau, si tu en as besoin :
- `rechne(K, { signal })` : délai de 60 s par Teil, ou `maxMs: 90000` sur le Teil. Passé le délai : « nicht gelesen », le reste continue.
- Longue boucle : `await K.inScheiben(liste, fn)` (même résultat que `map`, l'écran respire). Le compte rendu donne `stau` : les ms pendant lesquelles TON Teil a figé l'écran. Vise moins de 100.
- `allein: true` : ton Teil change un état partagé de l'app (session, profil : cas de f/p3.js). Rien ne tourne à côté de lui.
- `K.alle(table, colonnes, filtre, { ordnung: 'key' })` : dès qu'une table dépasse 1000 lignes elle est relue rangée par `id` ; donne `ordnung` si elle n'a pas de colonne `id`.
- `tabellen` : une clé du magasin se nomme `app_state#state:conf2`, une famille `app_state#state:dt_*`, tout `app_state`. Un Teil qui dépend de l'heure ajoute `'uhr'`.
- Refus du serveur (42501) : zustand `gesperrt`, pas `fehler`.
- `K.zeiten.get('BAU')` : l'heure de lecture de chaque résultat. `K.letzte.get('BAU')` : dernière valeur d'un résultat qui n'est plus lu, avec son heure ; à montrer seulement avec elle.

## Pour l'hôte (C2-VITESSE)
```js
const d = dauerlaufNeu({ teile, kontext: async (alt) => kontextNeu({ sb, profil, alt }), fertig: (s) => …, melde: (e) => … })
d.start(); d.geaendert(['schichten', 'app_state#state:conf2']); d.geaendert(['uhr']); d.halt()
```
`fertig` reçoit `{ K, bericht, gelesen, teilweise, nichtGelesen: [{ name, liefert, zustand, grund, zuletzt }] }`. Le regroupement est dedans (400 ms de calme, 2 s au plus) : pas besoin d'attendre 2 s de plus chez toi. Changement de compte : `halt()`, puis un nouveau.

## Noms livrés par deux scripts : un seul Teil peut livrer un nom
Deux Teile du même nom livré sont une erreur (test du socle). Proposition, à suivre sauf avis contraire dans ta fiche :
| Nom | Reste chez | L'autre script livre |
|---|---|---|
| BAU | `bau` (s2) | f/f0.js : `BAUPLUS` |
| ABL, EXTRA | `s4` | f/p16.js : `ABLNETZ`, `EXTRANETZ` |
| FUNK, PM | `p1` | f/p12.js : `FUNK12` ; f/p4.js : `PM4` |
| RKAT, RQ | `e1` | regler-alle : reprend ceux de `e1` |
| HEUTE, MONTAG, JETZT | personne | `K.heute`, `K.montag`, `new Date(K.jetzt)` |
| kurz, leise, NAMEN | `kurz` (chez moi) | |
