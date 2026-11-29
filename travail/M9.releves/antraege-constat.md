# Constat : Anträge « liegengeblieben » (relevé #11) — STOP, pas de correctif

Base : 3cfd9a20df. Lecture seule. `src/modules/antraege/timeline.js` n'a PAS été modifié.

## Question
La timeline `liegengebliebene()` (`timeline.js:449-474`, coupes l.450 et l.457) couvre-t-elle des Anträge
d'Urlaub, d'Abwesenheit, de Krank, d'heures (Stundenzettel, Zeitbefund) ou de paie (Lohn), même seulement à l'affichage ?

## Réponse : OUI pour la paie (Vorschuss). NON pour Urlaub, Abwesenheit, Krank, Stundenzettel et Zeitbefund.

### Ce qui entre dans la fonction
- Seul appelant : `src/modules/antraege/components/SonstigeAntraegeBereich.jsx:518` `liegengebliebene(offen)`.
- `offen` = `nachTyp(true)` (l.512-515) = `meine.filter((a) => a.typ === typ && antragOffen(a.status) === true)`.
- `typ` parcourt `typen` (l.491) = `ANTRAG_TYP.filter((typ) => sichtbarTyp(drole, typ))`.
- `src/modules/antraege/logic.js:53` : `export const ANTRAG_TYP = ["tausch", "vorschuss"];`
- `meine` (l.485) = `antraegeFuer(sa.antraege, drole)`, et `sa` = `useSonstigeAntraege()` (`hooks.js:13-17`),
  qui lit `sonstigeAntraegeRepository.uebersicht()`. Ce repository lit le magasin `state:sonstige_antraege`
  (`repository.js:278-289`, `SONSTIGE_KEY`), sans les lignes `geloescht`.
- Le filtre `a.typ === typ` de l'appelant ne laisse donc passer QUE `tausch` et `vorschuss`, même si le magasin
  contenait un autre type. Les Anträge Urlaub/Krank anciens vivent dans `state:antraege` (`logic.js:330`
  `siehtAltAntrag` : tout ce qui n'est ni tausch ni vorschuss), et ils n'arrivent pas jusqu'à cette fonction.

### Pourquoi c'est de la paie
Le type `vorschuss` est une avance sur salaire, retenue sur la paie :
- `logic.js:55-56` : « le Vorschuss accordé se COUPE au salaire du 15 — le circuit gagne une étape finale, « abgezogen » ».
- `logic.js:108` : `"abgezogen",   // le Vorschuss est retenu sur le salaire` ; `logic.js:293` : libellé « vom Lohn abgezogen ».
- `logic.js:326-327` : `zustaendigFuer("vorschuss")` = `["chefin", "lohn"]` (la Lohnbuchhaltung décide).
- `logic.js:94-95` : un Vorschuss `genehmigt` reste OUVERT jusqu'au clic « am 15. abgezogen » (`vorschussAbziehen`).
- Il entre donc dans la liste « liegengeblieben », et la fonction elle-même le marque comme attendant la paie :
  `timeline.js:468` `a.status === "genehmigt" ? (a.typ === "tausch" ? "Einsatzleitung" : "Lohn")`.
- L'écran le présente comme tel : `SonstigeAntraegeBereich.jsx:521` (titre « VORSCHÜSSE »), l.527-529
  (« die Entscheidung treffen Geschäftsführung und Lohnbuchhaltung »), et le chip « ⏳ N liegen zu lange » (l.522-524),
  compté sur les Vorschüsse.
- Le module porte aussi le calcul de la retenue (`timeline.js:427` `abzugKappung`, « ce que CE mois de paie peut encore
  supporter » ; `timeline.js:204-205` « bereits im Lohn … abgezogen »).

### Conclusion
La liste « liegengeblieben » affiche des Vorschüsse (avances sur salaire), y compris ceux qui attendent leur retenue sur la
paie (« wartetAuf: Lohn »). L'objet touche la paie, au moins à l'affichage. Comme le prévoient la consigne et les règles
communes (« Si un objet touche la paie, STOP »), je n'ai pas corrigé `timeline.js:450/457`.

Le correctif proposé reste valable techniquement : `h = berlinTag(heute)` pour une Date, `seit = berlinTag(a.updatedAt || a.createdAt)`.
Il ne lit et n'écrit aucune table de paie : il ne change que le compte de jours d'une liste d'écran. C'est à la coordination
de décider si on l'autorise, par exemple en le limitant au type `tausch` ou en levant l'interdit pour cette fonction.

Fichiers ouverts : `timeline.js`, `logic.js`, `hooks.js`, `repository.js` (l.270-300), `SonstigeAntraegeBereich.jsx`.
Aucun fichier sous modules/{lohn,abwesenheit,zeitbefund,stammdaten} ni aucun chemin urlaub/stundenzettel/lohn/monatsabschluss.
