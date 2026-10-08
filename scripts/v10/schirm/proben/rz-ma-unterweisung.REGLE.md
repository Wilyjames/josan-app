# Règle à ajouter dans `FAMILIEN` (scripts/v10/kampagne/spielen.mjs)

> **08.10.2026, audit du LAUF 3 (lot 6).** La section « Ce que la recette rend
> RÉELLEMENT » plus bas date du 12.09 et ne vaut plus en entier. Depuis le
> 13.09, le Profil du Mitarbeiter porte la section « 🛡 MEINE UNTERWEISUNGEN &
> SCHULUNGEN », lue dans la table `public.schulungen`. La recette lit
> désormais cette section : une ligne du jour du geste rend PASS, une section
> vide ou indisponible rend BLOCKED avec ce qu'elle dit. Constat d'app consigné
> dans `docs/AUTOPILOT/VT2609/BEFUNDE-AUDIT-6.jsonl` : aucun écran n'écrit
> cette table, la section reste donc vide aujourd'hui et le verdict reste
> BLOCKED tant que ce lien manque.

Recette : `scripts/v10/schirm/proben/rz-ma-unterweisung.schirm.mjs`
Famille : `ma-unterweisung`
Gestes concernés (actuellement classés « frei ») : M01, M02, M03, M06, M11, M12, M13, M14, M15
Texte du Drehbuch matché, forme exacte : `M02 : Sicherheitsunterweisung (UP) du 29.09.`

## Objet prêt à coller

À insérer dans le tableau `FAMILIEN` (spielen.mjs), juste après les deux entrées
`ma-antrag` (lignes 94-97 au 12.09.2026) et **avant** le commentaire du
11.09.2026 qui explique pourquoi ce texte restait « libre » (lignes 98-103) :

```js
  { profil: "mitarbeiter", re: /^(M\d\d) : Sicherheitsunterweisung \(UP\) du (\d\d\.\d\d\.)/, familie: "ma-unterweisung",
    pas: (g, m) => [{ profil: m[1].toLowerCase(), rezept: "rz-ma-unterweisung", params: { maId: m[1].toLowerCase(), datum: m[2] } }] },
```

Même style que les deux entrées `ma-antrag` voisines : `re` capture le `MNN` et
la date `JJ.MM.` ; `pas` route vers le profil du Mitarbeiter lui-même (comme
pour Krankmeldung/Urlaub), recette `rz-ma-unterweisung`, params `{ maId, datum }`
— exactement la signature lue par la recette.

## Le commentaire du 11.09 (lignes 98-103) devient FAUX sur un point, vrai sur un autre

Ce commentaire dit deux choses :

1. « L'écran Anträge n'ouvre aucune porte pour l'UP » — **toujours vrai**,
   reconfirmé le 12.09 (voir l'en-tête de la recette).
2. « Le classer ici fabriquait quinze blocages pour un geste qui n'existe
   pas ; il reste libre. » — **c'est ce qui change** : la recette
   `rz-ma-unterweisung` classe désormais ce texte et rend le blocage
   EXPLICITEMENT, avec son motif complet écrit à l'écran (boutons réels lus,
   Profil scanné), plutôt que de laisser le geste sans recette du tout
   (« frei », donc laissé à un agent qui le rejoue à la main sans ce motif).

**Recommandation** : remplacer la phrase « il reste libre » par quelque chose
comme « il est désormais classé sous ma-unterweisung : la recette confirme à
l'écran l'absence de porte et rend BLOCKED avec motif complet — ce n'est plus
un geste laissé à la main d'un agent, c'est un verdict mesuré. » Ne pas
supprimer le reste du commentaire (l'investigation ①/② qu'il documente reste
la preuve de fond, recopiée et re-vérifiée dans l'en-tête de la recette elle-même).

## Ce que la recette rend RÉELLEMENT

Après investigation complète du code (voir l'en-tête de
`rz-ma-unterweisung.schirm.mjs` pour les quatre preuves citées fichier:ligne),
**aucun élément d'écran côté Mitarbeiter ne porte la Sicherheitsunterweisung** —
ni l'Anträge (pas de porte de dépôt), ni le Profil (« Meine Nachweise » lit
`qualis`, jamais `vw.schulungen`). Le même fait est déjà posé et relu côté
Verwaltung par `rz-vw-schulung.schirm.mjs` (famille `vw-schulung`) : les deux
textes du Drehbuch (`mitarbeiter` et `verwaltung`, drehbuch.mjs l.166-169)
racontent le MÊME jour depuis deux profils, un seul des deux a une porte.

**En conséquence, la recette rend un verdict `BLOCKED` avec motif complet pour
les neuf gestes, pas `PASS`.** Ce n'est pas un échec de la recette : c'est la
doctrine même de la maison pour ce cas (`_vt2609-kampagne.mjs` l.12-15 : «
BLOCKED quand l'écran ne permet pas le geste »), et le précédent déjà en
production est `rz-frei-lnb.schirm.mjs` (plusieurs de ses gestes rendent
BLOCKED avec motif complet pour la même raison structurelle — un texte du
Drehbuch qui n'a de porte que sous un AUTRE profil).

Ce que la règle ci-dessus apporte malgré tout, et qui justifie de l'ajouter :
les neuf gestes cessent d'être « frei » (laissés à un agent qui les rejoue à
la main, sans preuve automatisée et sans motif écrit) et deviennent des
verdicts mesurés, horodatés, avec le détail exact lu à l'écran (boutons de
l'Anträge, absence de trace au Profil) consigné dans le registre
`BEWEIS-<date>.jsonl` à chaque lauf.

**Si l'intention derrière la mission était différente** (un vrai geste PASS
attendu, donc une porte Mitarbeiter qui existerait ailleurs et que cette
investigation aurait manquée), il faut le dire explicitement avant d'ajouter
la règle : la recette telle qu'écrite ne rendra jamais PASS pour ce texte,
par construction et par preuve de code.
