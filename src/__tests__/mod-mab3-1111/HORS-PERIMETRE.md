# mod-mab3 — fautes vues HORS de `src/modules/maB3/` (non corrigées ici, à router)

| n° | fichier:ligne | cas | correction proposée |
|---|---|---|---|
| 15 | `src/modules/material/logic.js:2832` (`meinMaterial`, objet poussé dans `out`) | la position ne porte pas l'unité de l'article ; tout lecteur qui écrit `m.einheit \|\| "Stück"` dit « 50 Stück » pour 50 m (maB3 le contourne depuis `6c5bad7306` en lisant l'article) | ajouter `einheit: a ? a.einheit : undefined,` à l'objet (ligne `kategorie: …, baustelle, menge,`) |
| 16 | `src/modules/kraftstoff/tankHeld.js` (`zurAnfrageScrollen`) | en lecture seule (`nurLesen`), « Senden » / « Belege offen » de l'onglet Tank cherchent l'ancre `[data-anker="mitarbeiter-kraftstoff-beleg"]` de l'ancien écran MeineAnfragen, que la page palette n'a plus → aucun défilement vers la pièce | viser la carte de la liste palette : `#tk-liste [data-a="tkDet"][data-v="<id>"]` en repli quand l'ancre manque |
| P004-03 (reste) | `src/modules/material/components/MaterialMaBereich.jsx:455-456` | l'ancien écran (encore ouvert par la fiche d'un article) dit toujours « mitgenommen » + « zurückgebracht » pour une Übergabe refusée ; maB3 est corrigé | lire `verlaufEtikett` / `gegenbuchungAblehnung` de `src/modules/maB3/verlaufFenster.js` (ou les descendre dans material/logic.js) |
| P004-06 (reste) | `src/modules/material/components/MaterialMaBereich.jsx:100` | l'ancien écran compte « Noch bei mir » brut (4 · 11) quand maB3 retranche les remises en route (3 · 9) | un seul calcul dans material/logic.js, lu aux deux écrans (routé : Correctifs G3) |

# POUR LE PROPRIÉTAIRE (règle non changée)

| n° | fichier:ligne | cas | recommandation |
|---|---|---|---|
| 12 | `src/modules/maB3/TankBlattBeleg.jsx:85` (même règle : `src/modules/kraftstoff/components/MeineAnfragen.jsx:123`) | premier dépôt d'un Tankbeleg avec Betrag « 0 » : accepté ; tout le montant envoyé devient une Differenz à la charge du compte du Mitarbeiter | demander une confirmation nommée avant l'envoi d'un premier Beleg à 0 € (« Wirklich 0 € ? Der ganze Betrag wird deinem Konto belastet. ») ; ne rien changer au calcul ni aux Belege déjà enregistrés ; « 0 » reste permis pour « Nachreichen » |
