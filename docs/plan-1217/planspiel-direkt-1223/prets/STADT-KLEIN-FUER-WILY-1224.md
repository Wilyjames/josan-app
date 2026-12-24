# Montrer la vraie ville en petit dans l'écran Wily (JUMEAU-1 pour MAQUETTE, 24.12.2026)

Demande de COORD : la façon la moins lourde de montrer la vraie ville en scène de nuit, vivante, sans charger une deuxième ville.

## Ce qu'il ne faut pas faire
Ne pas monter une deuxième fois la page de la ville (le cadre `/planspiel-fassung/…`) : elle relit tout (environ 70 lectures), lance son calcul dans un Worker et pèse plusieurs Mo. Deux villes ouvertes en même temps chargent le serveur et le téléphone ; je l'ai mesuré ce soir sur le banc (des lectures tombent quand plusieurs villes tournent).

## Ce qui existe déjà et ne coûte presque rien
1. **L'image de la ville, la vraie, de nuit** : `public/planspiel-fassung/stadt-69c4ca35.webp` (834 Ko, servie à `/planspiel-fassung/stadt-69c4ca35.webp`) et son décor `umland-61b01daa.webp` (437 Ko). C'est exactement le dessin que la ville affiche ; le navigateur l'a déjà en cache dès que la personne a ouvert la ville une fois. Le nom porte l'empreinte du contenu : il ne change que si le dessin change (`seite/bauen-app.py`, lignes 45 à 47).
2. **La dernière lecture de la ville**, gardée par compte : `src/modules/planspielFassung/host/letzte.js` (table `planspiel_fassung`, une ligne par compte du bureau, déjà filtrée par ses droits, sans la paie). Une seule petite lecture donne l'état de la ville tel que la personne l'a vu en dernier, avec son heure.

## La proposition : une « image vivante »
- Un simple `<img src="/planspiel-fassung/stadt-69c4ca35.webp" loading="lazy" decoding="async" alt="Unsere Stadt">` réduit en CSS (largeur 100 %, `aspect-ratio` de l'image), dans un cadre arrondi. Pas de cadre de page, pas de Worker, pas de lecture en plus.
- Par-dessus, en positions absolues (en % de l'image, donc justes à toute taille) : quelques points qui respirent doucement (CSS seul, `@media (prefers-reduced-motion: reduce)` : immobiles). Leur couleur vient du lecteur unique que Wily a déjà (le même que la Lage) : vert = en ordre, jaune = attend, rouge = bloqué. Aucun nombre inventé : sans lecture, pas de point, seulement l'image.
- Sous l'image, une ligne : « Stand 19:59 · Stadt öffnen » ; le toucher ouvre la vraie ville (une seule ville chargée, au moment où on la veut).
- Pour ne pas écrire le nom du fichier en dur : le lire une fois dans `/planspiel-fassung/stadt.html` (motif `stadt-[0-9a-f]{8}\.webp`) ou, mieux, le faire écrire dans `/planspiel-fassung/version.json` par qui bâtit la page (champ `bild`), que l'app lit déjà (`host/letzte.js#codeHolen`).

## Poids
Image déjà en cache pour qui a ouvert la ville ; sinon 834 Ko une fois. Zéro lecture en base de plus si les points viennent du lecteur que l'écran Wily utilise déjà. Les positions des maisons sur l'image : je peux les donner (liste « maison → x %, y % ») dès que MAQUETTE me dit quelles maisons il veut éclairer.
