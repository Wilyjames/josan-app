# `josan:nur_mann_1225` — Wily est un homme, toujours

**Clé** : `read_from["josan:nur_mann_1225"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée. Va avec `josan:wily_stimme_1224`.

**Pourquoi** : le Chef, 25.12., 17:06 : « Willy c'est un homme, c'est pas une femme. Parfois il y a la voix de femme. » Le secours était la première voix de l'appareil, souvent une femme.

**AN** : la voix de Wily ; sinon une voix **de l'appareil** reconnue homme par son nom ; sinon **aucun son** : la réponse reste écrite et la voix de Wily arrive en arrière-plan. Une conversation garde la même voix du début à la fin (3 minutes sans parole : une nouvelle conversation). Si la voix de Wily s'arrête en route, aucune autre ne prend sa place. Une voix qui enverrait le texte ailleurs (« Google Deutsch », voix « Online » d'Edge) n'est jamais prise.

Un téléphone Android nomme ses voix « Deutsch Deutschland », sans dire homme ou femme : là, silence jusqu'à ce que la voix de Wily soit arrivée. Vaut aussi pour les autres langues.

Pas prouvé : la liste des noms est vérifiée au banc (48 noms d'Apple, Windows, Edge, Google, Samsung), pas sur chaque appareil réel.

**Rückweg** : `update public.app_config set value = value - 'josan:nur_mann_1225' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/mann-fluss-1225.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
