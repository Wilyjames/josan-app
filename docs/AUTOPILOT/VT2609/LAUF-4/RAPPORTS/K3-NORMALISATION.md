# La portée de la normalisation, son veto, et une correction que je dois

K3, 13.10.2026. Script `src/__tests__/vt2609/welt/_normalisation-portee.mjs`, qui appelle `motifPasst` du banc plutôt que de réécrire la règle de comparaison.

## D'ABORD UNE CORRECTION : mon affirmation sur les accolades était FAUSSE

J'ai écrit, et la coordination a diffusé, que 59 attendus portant un trou de patron non interpolé « ne peuvent jamais correspondre, par construction », et que 43 d'entre eux demandent **deux** correctifs, le montage du geste et l'interpolation.

**C'est faux.** `motifPasst` (`scripts/v10/lauf4/banc/ergebnis.mjs:135`) traite déjà `{…}` comme un **joker** : le trou vaut « n'importe quoi ici » et seul le reste de la phrase est pris au mot. Son commentaire le dit et explique pourquoi : exiger les accolades mot pour mot « faisait rougir un geste qui citait JUSTE ». Éprouvé par moi sur les vrais couples : l'attendu « Monat {monat} ist abgeschlossen — zuerst den Monat wieder öffnen » **PASSE** contre « Monat 2026-11 ist abgeschlossen — zuerst den Monat wieder öffnen », et il REFUSE contre « Keine offene Differenz », donc le joker ne dispense pas du reste.

**Conséquence : l'interpolation n'est jamais nécessaire, et les 43 ne demandent qu'UN correctif, le montage du geste.** Le drapeau `trouDePatron` reste utile comme information, il n'est plus un défaut. Je l'ai cru parce que j'avais lu les attendus et pas la règle qui les juge : j'ai mesuré le symptôme sans vérifier l'instrument qui le produit, ce qui est exactement la faute que je corrige chez les autres depuis ce matin.

Ce qui tient, en revanche, et que la même épreuve confirme : le **tiret** contre le cadratin REFUSE, et la **référence de source collée** REFUSE. La décision de normaliser repose donc sur un fait vérifié.

## ① La portée : dix attendus sur tout le Drehbuch

Lus : **9 399 attendus** dans les 86 fichiers du Drehbuch (`erwartet.refus`, `erwartet.motif`, `erwartet.werte[].wert` et `.was`, `kontrollen[]`), confrontés à **116 874 littéraux** de `src/` hors bancs.

**Dix attendus ne correspondent à un message de l'app que par la typographie**, et ce sont les dix qui passeront du rouge au vert sans que personne ne corrige rien. Six sont un trait d'union là où l'app écrit un cadratin, sur `bestaetigungRepository.antwort`, `durchfuehrungRepository.setzen`, `fahrgemeinschaftenRepository.mitfahrtAbsagen`, `sonstigeAntraegeRepository.checkinKorrigieren`, `dokumentAblage.unterschreiben` et un geste sans porte nommée. Quatre portent une référence de source collée dans le texte attendu, sur `materialRepository.rueckgabeEinreichen`, `notationRepository.stellungnahmeAntworten`, `nichtkonformitaetenRepository.erfassen` et `lnRepository.entfernen`.

**Dix, et pas deux cents.** La crainte que la normalisation ferme en masse est infondée, et la correction à la main aurait été défendable : c'est le petit nombre qui rend la décision peu coûteuse dans les deux sens. Ce qui la justifie n'est donc pas le volume d'aujourd'hui mais le prix répété demain, un attendu écrit à la main portant toujours un tiret de clavier.

## ② Le veto : aucun cas où la normalisation avale une vraie différence

**Je n'en ai trouvé aucun, et voici où j'ai cherché.** La collision cherchée est celle de deux messages **différents** de l'app qui deviennent identiques après normalisation : un geste citant l'un accepterait alors l'autre, et le juge assoupli ne crierait plus.

Cherché sur les 116 874 littéraux de `src/`, en gardant les paires qui ont la forme d'une phrase et qui diffèrent encore après un simple `trim` — les paires qui ne différaient que par une espace de bord, ou qui sont des fragments de code attrapés par mon extracteur, sont du bruit de mon outil et sont écartées, et je le dis parce que sans ce filtre mon premier compte annonçait 160 collisions dont aucune n'était réelle.

Il en reste **une seule véritable** : `"Stand – Arbeitsvertrag"` avec un demi-cadratin et `"Stand - Arbeitsvertrag"` avec un trait d'union. **Ce sont deux orthographes du MÊME libellé**, donc les confondre ne perd aucun sens, et c'est même une raison de plus pour la décision : la typographie varie à l'intérieur de l'app elle même.

**Les limites de cette recherche, nommées.** Mon extracteur ne voit que les littéraux écrits en clair : un message assemblé à l'exécution par un gabarit avec `${…}` n'y est pas, donc une collision entre deux messages construits reste hors de ma portée. Et je n'ai pas cherché de collision entre **codes** de refus, parce que la décision les garde sévères au caractère et qu'un code en camelCase ne porte ni tiret ni guillemet ; si la normalisation devait un jour s'étendre aux codes, cette recherche serait à refaire et elle ne l'a pas été.

**Donc : normalisation éprouvée sur 9 399 attendus du Drehbuch et 116 874 littéraux de `src/`, aucun cas où elle avale une vraie différence, une seule collision réelle et c'est le même libellé écrit deux fois. Je ne pose pas de veto.**
