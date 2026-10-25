# Nachtrag de la Zeiterfassung (la case Abrechnung), redessin de la clause 311

Composant : `AbrechnungZelle` dans `src/modules/zeitbefund/components/Zeiterfassung.jsx`, la case « Abrechnung (Lohn-Manager) » et son formulaire de décompte et de Nachtrag SEULEMENT. Le reste de la Zeiterfassung est redessiné par la fenêtre 6 et n'est pas touché. Bloc `REDESIGN-311 · NACHTRAG DER ZEITERFASSUNG` en fin de `src/styles.js` ; le bloc `ANKER-E4-ABRECHNUNG` n'est pas réécrit.

## Comment l'écran a été atteint

Le Nachtrag ne s'offre que sur un mois CLOS et qu'à la Geschäftsführung (décision 40, `NACHTRAG_ROLLEN = ["chefin"]`). La recette, dans la démonstration (mémoire seule, rien n'est écrit vers Supabase) : Lohn (automatisch) › Lohn-Monat, le mois précédent, « Trotzdem schließen » avec le mot tapé `SCHLIESSEN` (septembre 2026 clos), puis « Profil wechseln » › Geschäftsführung, puis Durchführung › Zeiterfassung, et « Nachtrag » sur la première case d'un jour de septembre. Mesuré au moteur (puppeteer) à 1440 et 375 px, page rechargée et recette rejouée à chaque largeur, deux mesures concordantes. Masque de la maison et de la fenêtre avant chaque cliché (34 noms et un prénom remplacés, les initiales d'avatar vidées).

## Ce que les chiffres disent

| Mesure | Avant | Après | Largeur |
| --- | --- | --- | --- |
| Largeur de la case | 195 px | 199 px | 1440 |
| Hauteur de la case ouverte | 596 px | 756 px | 1440 |
| Champs portant une étiquette visible | 0 sur 5 | 5 sur 5 | 1440 et 375 |
| Largeur de la case | 485 px | 344 px | 375 |
| Largeur de la table au téléphone (cadre de 329 px) | 511 px | 370 px | 375 |
| Bouton « Nachtrag eintragen » | 467 px | 316 px | 375 |
| Cibles sous 44 px, pastilles fendues, mots coupés | 0 | 0 | 1440 et 375 |
| Ancres `data-anker` | 13 | 13 | 1440 et 375 |

La hauteur augmente de 160 px au bureau : c'est le prix de cinq étiquettes, payé exprès. Le placeholder ne servait plus de nom (« Minuten », « Was war vor Ort? (Pflicht) ») dès qu'on commençait à taper.

## Les changements

**Des étiquettes au-dessus des champs.** Chaque champ porte son nom (Minuten, Kategorie, Was war vor Ort?, Warum nach dem Monatsabschluss?, Beleg), avec les clés déjà traduites dans les cinq langues ; aucune phrase neuve.

**La phrase du Nachtrag.** Elle était glissée entre deux champs, en 10 px gris. Elle passe en tête du formulaire, dans la couleur de statut d'avertissement, et le formulaire du Nachtrag porte un liseré de la même couleur : on voit qu'on écrit après la clôture avant d'avoir lu un mot.

**Une carte claire.** Le formulaire était teinté sur une ligne teintée ; il devient une carte sur `--flaeche`, filet doux, ombre `--sh-1`.

**Ce que la mesure a corrigé dans ma première version.** Les deux boutons posés côte à côte sans retour à la ligne imposaient leur somme (146 + 85 + 8 px) comme largeur minimale : la colonne passait de 195 à 267 px et rognait Präsenz et Durchführung. Ils passent maintenant à la ligne. Au téléphone, la table de la Zeiterfassung prend la largeur max-content de ses cases (`min-width:max-content`) : la phrase du Nachtrag sur une seule ligne la poussait à 580 px. Les champs, la phrase et le choix de la catégorie ne pèsent plus sur cette largeur (largeur nulle, plancher à 100 %), mesuré : la case passe de 485 à 344 px.

## Ce qui reste, et n'est pas de cette case

Au téléphone la table mesure encore 370 px dans un cadre de 329 : les deux cases les plus larges sont « Mehr » (344 px max-content) et « Ist » (341 px), mesurées une par une. C'est le reste de la Zeiterfassung, chez la fenêtre 6 ; la ligne « racine rognée » vaut 1 avant et après pour cette raison.

Captures : `avant/` et `apres/`, `nachtrag_<largeur>_<thème>.png`, 1440 et 375, clair et sombre.
