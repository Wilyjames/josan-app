# Tagesbericht · C — le câblage du Wochenvorrat (C1-c, clé `tagesbericht:vorrat` ; patch à poser par le porteur du jeton)

**Concept v7 §4 « C · Réserve de la KW »**, axe T2 §4.2 : « la coque passe `entscheidungenFuer(drole, menueWelt)` et `todos`
à la vue (une prop sur une ligne existante, A10). Aucune requête de plus. » **Pourquoi un patch :** `src/legacy/App.jsx` se prend
par jeton ; M3 (fenêtre M3-1) n'en a pas. App.jsx n'est PAS édité sur `m3/tb-c-vorrat`.

**UNE ligne remplacée, aucune insertion** (le fichier garde ses 22520 lignes). Elle se pose APRÈS A10 et A12 : son « avant » est
l'« après » d'A12 pour la ligne 6127, mot pour mot (la tête de9a8fbc38, jeton 38c00245e8 posé). `enteteModell.js`, `AuthGate.jsx`,
`roles.js`, `styles.js` : aucun changement (aucune vue neuve, aucun menu, aucun droit, aucune bande).

Ce que la ligne passe à « Mein Tagesbericht » (trois props, lues SEULEMENT quand `tagesberichtVorratAn()` est vrai — clé
`tagesbericht:modul` ET `tagesbericht:vorrat` ; clé AUS : rien n'est lu, l'écran d'hier aux mêmes octets, banc
`wochen-vorrat.test.jsx` ①) :
- `vorratWelt={menueWelt}` — le monde que la coque bâtit DÉJÀ pour la file des décisions et les pastilles (l. 4575) ; la vue en tire
  `entscheidungenFuer(drole, vorratWelt)`, sans requête ni calcul de plus ;
- `drole={drole}` — le profil de la session (le profil principal : « Mein Tagesbericht » n'existe que pour lui, A3/A10) ;
- `planMontag={week&&week.monday?isoDay(revDate(week.monday)):null}` — le lundi de la semaine OUVERTE du Wochenplan (même
  expression que `dossierWoche`, l. 4885) : la réserve ne s'affiche que si c'est la KW en cours (T2 §2.2-9).
Les tâches (« Aufgabe läuft », « Als Aufgabe ») ne passent PAS par la coque : la vue lit `useKoordination` (même porte
`todoSpeichern` que l'Entscheidungsfeld).

À la pose : `src/modules/tagesbericht/__tests__/_patchStand.js` (A10e) admet « offen » ou « A10 puis A12 » ; le porteur du jeton y
ajoute C (`GENANNT.C = { app: [6127], entete: [], gate: [] }`, A12 puis C pour la ligne 6127), comme A12 l'a fait pour A10.
Contrôle : `TZ=Europe/Berlin npx vitest run src/modules/tagesbericht/__tests__/wochen-vorrat.test.jsx` (⑤ : l'« avant » est la
ligne vivante, l'« après » ne change que l'élément MeinTagesbericht).

## Ligne 6127

La vue « tagesbericht » reçoit le monde de la file, le profil et la semaine ouverte du plan. Le reste de la ligne d'A12 est mot pour mot.

#### avant

~~~~text
          week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitarbeiter}/>}{view==="tagesbericht"&&<MeinTagesbericht profil={null} nurLesen={false}/>}{view==="tagesberichte_team"&&<TagesberichteTeam/>}{view==="tagesbericht_stand"&&<TagesberichtStand konto={props.account}/>}
~~~~

#### après

~~~~text
          week={week} lnState={props.lnState} mitarbeiter={data.stammdaten.mitarbeiter}/>}{view==="tagesbericht"&&<MeinTagesbericht profil={null} nurLesen={false} vorratWelt={menueWelt} drole={drole} planMontag={week&&week.monday?isoDay(revDate(week.monday)):null}/>}{view==="tagesberichte_team"&&<TagesberichteTeam/>}{view==="tagesbericht_stand"&&<TagesberichtStand konto={props.account}/>}
~~~~
