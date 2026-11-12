# Interrupteur `vertrag_komma` — la virgule allemande lue dans les volumes du contrat (audit lib K7)

**Position par défaut : AUS.** C'est une règle de PAIE (Soll mensuel, droit à congés, solde AZK) : la bascule revient à A
(délégation de le propriétaire du 11.11), après preuve.

## Ce qu'il change (src/lib/vertrag.js)
- AUS (aujourd'hui) : `urlaubsAnspruchStandard`, `vertragMitVolumen` et `azkMonat` lisent un TEXTE à virgule
  (« 12,5 », « 86,5 », « 167,5 ») par `Number()` : illisible → le défaut du contrat (congés, heures) ou 0 (AZK).
  Le calcul d'hier, au caractère près. Les NOMBRES et les textes à point (« 86.5 ») se lisent pareil dans les deux positions.
- AN : le même texte à virgule vaut 12,5 / 86,5 / 167,5.

Les écrans de la maison écrivent des NOMBRES (App.jsx:14022 `V[id]=+v`, App.jsx:19337 `zahlWert(v)`) : la bascule ne
bouge un chiffre que là où un texte à virgule est arrivé autrement (import, reprise de données). Aucune clôture ni
instantané déjà enregistré ne bouge ; seuls les calculs refaits après la bascule suivent.

## Bascule
Variable de build `VITE_VERTRAG_KOMMA=an` (Vercel → Environment Variables → redéployer). Retour : supprimer la variable
(ou `aus`) et redéployer. Dans un banc : `vertragKommaSetzen(true|false)` (src/lib/vertrag.js).

## Avant de basculer
Compter (lecture prod, en comptages) les `urlaubTage` de personnes et les `vertragStunden` des Stammdaten qui sont des
textes à virgule : chacun passerait du défaut du contrat à la valeur écrite. Zéro → bascule sans effet.

## Bancs
src/__tests__/mod-lib-1111/k7-k8-vertrag-unterweisung.test.js (AUS et AN).
