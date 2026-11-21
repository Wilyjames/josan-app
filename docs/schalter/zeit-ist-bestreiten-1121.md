# zeit:ist_bestreiten_1121

- **Clé** : `app_config.read_from["zeit:ist_bestreiten_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `istBestreitenAn` dans zeitMeldung/logic.js, `antragGlockeAuch` dans antraege/logic.js). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteurs** : `src/modules/zeitMeldung/logic.js` (`istBestreitenAn`, `fremdFuerZeile`), appelé par `maDesign2/stunden/Stunden.jsx` ; `src/modules/antraege/logic.js` (`antragGlockeAuch`), appelé par `src/legacy/App.jsx` (`submit`, bloc des cloches : `glockeAuch`).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-r10-t05-nachmeldung-1121`, R10 = réécriture du n°6 `m1/ba-13-t05-1112@edf999fc08`, OUI M3 de réécriture ji33). Aucune migration.
- **Suppose** : `zeit:nachmeldung_reklamation` = `"an"` (T05 : sans elle, ni « Reklamieren » ni la feuille n'existent).

## AUS (défaut)
La prod d'aujourd'hui : Stunden ne lit pas l'auteur de l'Ist ; « Reklamieren » seulement sur un mois clos ou une ligne corrigée par le Lohn ; une reklamation sonne chez le Lohn seul.

## AN
- Sur un jour dont l'Ist a été saisie par un AUTRE (Sakra : `quelle`, ou une `meldung` d'un autre ; Zeitbefund `istFuer`) : la feuille du jour dit « Erfasst von … » et offre « Zeiten bestreiten », même mois ouvert. Jamais pour une Schicht à venir, ni sous la vue empruntée.
- La feuille dit à qui part la contestation ; elle envoie UNE `reklamation` avec `art: "ist_bestreiten"`, `erfasstVon`, `glockeAuch` (`ma:<id du Sakra>`, ou `dispo:einsatzleiter` si la Dispo a saisi ou si le compte du Sakra est inconnu).
- App.jsx fait sonner en plus ces adresses : seulement `ma:<id>` ou `dispo:einsatzleiter`, au plus deux, seulement pour une `reklamation`.
- « Meine Meldungen » nomme la demande « Zeiten bestritten ».

## Ce qui ne change pas
Une demande n'est jamais une heure : rien n'écrit d'Ist, de Lohn ni de journal en dehors de la porte d'Antrag existante. La décision reste au Lohn (`darfZeitMeldungEntscheiden`), la correction par l'app.

## Preuve
`src/modules/zeitMeldung/__tests__/r10-ist-bestreiten.test.js` (bloc « ajout M1 » de l'ancienne tête mot pour mot, témoin des cartes, `fremdFuerZeile` AUS/AN, rejeu des cloches d'App.jsx AUS/AN). Bancs de la prod inchangés et verts (t05, p005-02, s37, p39).

## Retour arrière
Retirer la valeur.
