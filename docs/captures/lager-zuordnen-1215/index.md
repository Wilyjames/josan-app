# hotfix:lager_zuordnen_1215 — captures (données inventées, « (erfunden) »)

Material → Lager-Abgleich, thème clair, 1440 et 390 de large, Chromium (Playwright), police Inter, serveur Vite local
127.0.0.1 seulement (harnais temporaire, effacé) : `LagerAbgleich` rendu avec un Lager et un plan inventés.
Chaque capture existe en page entière et en `-ausschnitt` (la seule section « NICHT IM LAGERBESTAND »).

| Fichier | Clé | Ce qu'on voit |
|---|---|---|
| `abgleich-<w>-clair-aus` | AUS | l'écran d'aujourd'hui |
| `abgleich-<w>-clair-aus-mit-zuordnung-gespeichert` | AUS | des noms déjà gardés sur les articles : inertes, l'écran d'aujourd'hui |
| `abgleich-<w>-clair-an` | AN | « Zuordnen » sur chaque ligne, phrase d'aide |
| `abgleich-<w>-clair-an-liste-offen` | AN | la petite liste, le plus proche en tête (« am ähnlichsten ») |
| `abgleich-<w>-clair-an-suche` | AN | la recherche « fa » filtre la liste |
| `abgleich-<w>-clair-an-bestaetigen` | AN | la confirmation « Namen zuordnen? GMS-R → … » (boîte de dialogue existante de l'app) |
| `abgleich-<w>-clair-an-zugeordnet` | AN | « GMS-R → Funkgerät GSM-R (erfunden) » et « FA → FA Magnet », « Zuordnung lösen » ; l'article compte (« fehlt 2 Stück ») |

Note : dans `-bestaetigen` en page entière, le voile de la boîte ne couvre que la hauteur de la fenêtre (capture pleine
page d'un élément fixe) ; l'écran réel est voilé en entier.
