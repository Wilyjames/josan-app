# S1 pour COORD2 : trois choses du Planspiel, en deux correctifs

Rien n'est posé, aucune clé. Je n'ai pas touché `seite/`, `host/` ni `dauerlauf.js`.

## 1. « In Gefahr » : la période à côté du nombre — `S1-IN-GEFAHR-seite.patch`
- **D'où venait l'écart 157,5 / 135 :** la ville compte le Wochenplan et les cas. Josan lisait seulement la phrase du Wochenplan. Il manquait la Schicht du lundi 28.12. (22,5 Std.), que seul un cas connaît.
- **Côté Josan, fait :** le même calcul que `klar.js#gefahr`. Dans l'app montée, même moment : 135 Std. et les six mêmes Schichten des deux côtés (une Schicht de 22,5 était finie entre-temps). Un test joue le `KLAR` de la page servie et compare les deux listes.
- **À poser chez toi :** la tuile dit « In Gefahr ab jetzt », la fenêtre dit « In Gefahr ab jetzt: … » et « Von jetzt bis … ».
- Si `klar.js#gefahr`, `#rang` ou `EINSATZ` change, `josan/gefahr.js` doit changer aussi : `josan/__tests__/gefahr.test.js` devient rouge dès que la page est construite.
- Essayé : le correctif s'applique et les deux fichiers se lisent (`node --check`). **Pas essayé :** la page construite et regardée avec ce texte plus long, surtout à 360.

## 2. Mindestbestand : le stock disponible — `S1-MINDESTBESTAND-RAEUME.patch`
- `modell1222/domaenen/material.js` comparait le stock total au minimum. Un appareil sorti ne protège de rien : Rottenwarngerät, 3 en stock, 2 sortis, 1 disponible, minimum 2 → il manquait dans la liste.
- Maintenant : le disponible, comme l'écran Material. 3 articles au lieu de 2 attendus dans le monde inventé. Je n'ai pas relu ce nombre dans la page.

## 3. « Abwesend » et « Bestätigung » : le nom dit ce qui est compté — même correctif
- `form/hausListe.js` : « Abwesend » → « Abwesend, ohne Schicht » (Mitarbeiter) ; « Bestätigung » → « Schichten ohne Zusage » (Einsatzleitung, Wochenplan, Baustelle).
- Les nombres ne changent pas : la pièce montre des Schichten entières, l'écran des personnes.
- Tests avec le correctif : 1473 verts (Planspiel-Fassung et modell1222, UTC). **Pas vu :** les noms plus longs dans les maisons, à 360.
