# `josan:wily_stimme_1224` — Wily lit avec une voix d'homme

**Clé** : `read_from["josan:wily_stimme_1224"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus.

**Pourquoi** : ordre du Chef, 24.12., 16:21 : « Il doiz avoir la voix d un homme ». Jusqu'ici la lecture prenait la première voix allemande de l'appareil, quelle qu'elle soit : le plus souvent une femme, et dans Chrome au bureau « Google Deutsch », qui envoie le texte à Google.

| Avant | AN |
|---|---|
| La première voix de la langue | d'abord une voix qui parle SUR l'appareil (jamais une voix qui envoie le texte dehors s'il y en a une locale), puis un homme avant une voix inconnue, avant une femme |
| Une voix de femme sans rien dire | si l'appareil n'a que des voix de femme : « Auf diesem Gerät gibt es keine Männerstimme. Wily liest mit der Stimme des Geräts. » |

Le navigateur ne dit pas si une voix est un homme : c'est lu dans son nom (Markus, Yannick, Viktor, Martin, Stefan, Conrad, Killian, Florian … ; Anna, Petra, Helena, Hedda, Katja, « Google Deutsch » …). Android nomme souvent ses voix « Deutsch » : elles comptent comme inconnues, et rien n'est annoncé.

Pas encore : une voix d'homme à nous là où l'appareil n'en a pas (Piper « Thorsten », données CC0 ; à décider : son programme de sons est sous GPL-3). AUS : la lecture d'aujourd'hui, à l'octet.

**Rückweg** : `update public.app_config set value = value - 'josan:wily_stimme_1224' where key = 'read_from';`

**Banc** : `src/__tests__/wily-stimme-1224/wily-stimme.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
