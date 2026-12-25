# speicher:platz_1225 — un appareil plein garde de la place pour les saisies

**Clé** : aucune valeur à poser. Le comportement vaut dès la mise en ligne. **Rückweg** : `read_from["speicher:platz_1225"] = "aus"` rend l'ancien comportement.

**Pourquoi** (Chef, 24.12.2026) : le micro de Wily disait « Speicher voll ». 95 % de la mémoire de l'appareil étaient des copies de valeurs du serveur ; elles grandissaient chaque semaine et rien ne les retirait. Plus rien d'autre ne pouvait s'écrire : ni permission, ni brouillon, ni la file des saisies hors ligne.

**Ce que ça fait** : les grandes copies vont dans IndexedDB, les petites tiennent ensemble dans 1,5 million de caractères, et si une autre écriture ne passe pas, les plus vieilles copies cèdent la place. Une file, un brouillon ou un réglage n'est jamais touché. À la déconnexion, toutes les copies deviennent illisibles aussitôt.

**Banc** : `src/__tests__/speicher-voll-1225/platz-1225.test.js`.
