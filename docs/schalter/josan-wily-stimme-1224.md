# `josan:wily_stimme_1224` — Wily lit avec une voix d'homme

**Clé** : `read_from["josan:wily_stimme_1224"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus.

**Pourquoi** : ordre du Chef, 24.12., 16:21 : « Il doiz avoir la voix d un homme ». Jusqu'ici la lecture prenait la première voix allemande de l'appareil, quelle qu'elle soit : le plus souvent une femme, et dans Chrome au bureau « Google Deutsch », qui envoie le texte à Google.

| Avant | AN |
|---|---|
| La première voix de la langue | d'abord une voix qui parle SUR l'appareil (jamais une voix qui envoie le texte dehors s'il y en a une locale), puis un homme avant une voix inconnue, avant une femme |
| Une voix de femme sans rien dire | si l'appareil n'a que des voix de femme : « Auf diesem Gerät gibt es keine Männerstimme. Wily liest mit der Stimme des Geräts. » |

Le navigateur ne dit pas si une voix est un homme : c'est lu dans son nom (Markus, Yannick, Viktor, Martin, Stefan, Conrad, Killian, Florian … ; Anna, Petra, Helena, Hedda, Katja, « Google Deutsch » …). Android nomme souvent ses voix « Deutsch » : elles comptent comme inconnues, et rien n'est annoncé.

**La voix à nous (24.12., soir)** : en allemand, Wily lit avec SA voix d'homme, la même sur tous les appareils (Piper « Thorsten », données CC0). Elle est calculée sur l'appareil : aucun texte ne sort de la maison. Au premier « Vorlesen », l'appareil lit encore avec sa propre voix et la voix se charge une fois (33 Mo, morceaux de 4 Mo contrôlés, gardés par `src/lib/stimme/sprecher.js` de SRV2 dans son cache `josan-stimme-sprecher`) ; ensuite c'est Wily. Dès qu'une question part, la voix se prépare ; une longue phrase est coupée aux virgules, et le tout premier morceau est court : le premier mot vient vite. Si la voix à nous échoue, la voix de l'appareil reprend la même phrase. Sur un appareil de moins de 6 Go, l'écoute (Vosk) se ferme avant que Wily parle. Le nom s'écrit « Wily » et se dit « Willi ». Le programme qui change le texte en sons (espeak-ng, GPL-3, 18 Mo) reste un programme à part, non modifié, dans son propre Worker, avec sa licence et le lien vers sa source servis à côté (`/stimme/LIZENZEN.txt`). Les autres langues gardent la voix de l'appareil.

**Le chargement ne se fait jamais sans le dire** : en Wi-Fi ou au câble (et sur un ordinateur, qui ne dit pas son réseau), la voix se charge toute seule dès qu'une question part. Sur un réseau mobile, avec « Daten sparen », ou sur un téléphone qui ne dit pas son réseau (iPhone), rien ne se charge : au premier « Vorlesen », l'écran propose le bouton « Wilys Stimme laden, 34 MB, einmal », puis montre « Wilys Stimme wird geladen … N % ».

**Lizenzen** : tout en bas de « Mein Konto », un lien « Lizenzen » ouvre `public/lizenzen.html` (voix, calcul, espeak-ng avec son texte GPL-3 et l'adresse de sa source, Vosk).

Fichiers : `src/modules/assistent/stimmeWily.js`, `src/lib/stimme/laute.js`, `src/lib/stimme/sprecher.js` (SRV2), `public/stimme/thorsten-de-1/`, `public/stimme/espeak-ng-1.0.2/`.

Pas prouvé : un vrai téléphone (temps de calcul, mémoire), un iPhone installé. AUS : la lecture d'aujourd'hui, à l'octet.

**Rückweg** : `update public.app_config set value = value - 'josan:wily_stimme_1224' where key = 'read_from';`

**Banc** : `src/__tests__/wily-stimme-1224/wily-stimme.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
