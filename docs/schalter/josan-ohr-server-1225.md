# `josan:ohr_server_1225` — Wily : avec le réseau, l'écoute se fait sur le serveur

**Clé** : `read_from["josan:ohr_server_1225"]` = `"an"`. Livrée AUS. Aucune migration. Demande la fonction serveur `wily-hoeren` et `josan:stimme_geraet_1224`.

**Pourquoi** : le Chef, 25.12. : « il entend pas bien les questions ». « Wer arbeitet morgen? » est arrivé « Am morgen arbeite ». Le petit modèle de l'appareil ne suffit pas pour un accent.

**Confirmé par le Chef, 25.12. 18:41** : « La voix peut sortir de la maison je n ai rien interdit ». Seule la voix sort (avec ce qui y est prononcé) ; la liste des noms de l'écran n'est pas transmise. Allumée test et production le 25.12.

| Avant | AN |
|---|---|
| l'appareil écoute seul | l'appareil réécoute d'abord avec les phrases et les noms de la maison ; sûr de lui, il répond tout de suite et la voix ne sort pas |
| — | sinon la voix (30 s au plus) va à notre serveur, puis à Cloudflare (`whisper-large-v3-turbo`), avec la langue « allemand » |
| — | les noms de personnes et de Baustellen sont corrigés **après**, sur l'appareil ; aucun nom n'est envoyé |
| — | l'appareil et le serveur ne sont pas d'accord : « Meinst du …? » avec deux boutons, ou « Ich habe dich nicht gut verstanden. Bitte sag es noch einmal. » Jamais une phrase absurde comme question |
| — | sans réseau, après 3 s ou en cas d'erreur : ce que l'appareil a compris, déjà prêt. Son modèle pas encore là : 6 s |
| la permission : un long texte | deux phrases, un appui ; elle n'est plus redemandée, même quand la mémoire du navigateur est pleine |

**Réseau faible.** Le son part sans les silences et en 4 bits par valeur (ADPCM), environ cinq fois plus léger. Mesuré au banc avec un réseau freiné et 0,9 s de calcul supposé, question de 2,4 s : 750 kbit/s 2,7 → 1,3 s ; 250 kbit/s 6,4 → 2,0 s ; 100 kbit/s 14,8 → 3,7 s. Une fonction pas encore reposée répond 400 : l'app renvoie alors l'ancien format.

**Quota.** 46,6 neurones par minute de son, soit environ 2,5 par question. 10 000 par jour, partagés avec assistent-ki (environ 6 par appel) et le TEST. 38 personnes et 40 questions envoyées chacune : environ 3 800 ; il reste alors environ 6 200, moins au plus 1 200 pour le TEST, soit environ 800 appels d'assistent-ki. Quota vide : Cloudflare refuse (429), l'appareil écoute seul, l'app réessaie dix minutes plus tard. 60 enregistrements par personne en 10 minutes.

Rien n'est gardé. Le journal du serveur ne porte que secondes, neurones et statut. Arrêt côté serveur sans déployer : secret `OHR_AUS` = `an`.

Pas prouvé : l'appel réel à Cloudflare, une vraie voix dans l'app, un vrai téléphone, le quota réel du compte.

Fichiers : `supabase/functions/wily-hoeren/index.ts`, `src/lib/stimme/fernSatz1225.js`, `src/modules/assistent/ohrServer.js`, `src/modules/assistent/stimmeGeraet.js`, `src/modules/assistent/components/AssistentFrage.jsx`.

**Rückweg** : `update public.app_config set value = value - 'josan:ohr_server_1225' where key = 'read_from';`

**Banc** : `src/__tests__/ohr-server-1225/`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an (Wort des Chefs, 25.12. 18:41)**

**26.12., même clé : bruit de chantier et téléphone neuf.** Tant que le modèle n'est pas encore sur le téléphone, le son seul dit quand la phrase est finie ; dans un bruit continu, cela ne marchait pas (Wily attendait la fin du bruit ou 30 s, ou coupait trop tôt). Maintenant, si rien n'est calme pendant 1,5 s, le serveur écoute en route à partir de 3 s ; s'il rend deux fois le même texte, la phrase est finie (6 envois au plus). Personne ne parle : « Ich habe nichts gehört » après 9 s environ. Le son envoyé en route est le même que celui qui partait déjà à la fin ; aucun nom ne sort.
**Texte à moitié compris** (`kernFern`) : s'il sonne presque comme une phrase courante des Mitarbeiter, deux boutons au lieu d'une carte « Nachricht an das Büro » avec un texte faux. Le montant ou les minutes viennent du serveur, jamais de la liste.

**26.12., deuxième lot, même clé : accent français dans le bruit, et jamais un texte faux au bureau.** (Fonction serveur à reposer ; aucune migration.)

- **L'aide envoyée au modèle** contient maintenant aussi 14 phrases courtes du chantier (« Ich bin krank », « Ich habe getankt », « Ich will den Tankbeleg hochladen »…). Aucun nom, comme avant.
- **La confiance du modèle** (`guete`) revient avec le texte. Sous −1, c'est deviné : le texte est jeté (sur 98 phrases justes, aucune perdue). La même phrase trois fois de suite est jetée aussi.
- **« Ich habe gehört: „…“ Stimmt das? »** (`stimmtDas1226.js`), App der Mitarbeiter : seulement si l'écoute est peu sûre ET que personne n'a compris la phrase, donc juste avant une carte « Nachricht » avec ce texte. « Ja, stimmt » ou « Nein, noch einmal » (le micro se rouvre). Krank, Urlaub, Tanken, Unfall : pas de question en plus.
- **Dans le bruit, l'appareil ne décide plus seul** quand il n'est que presque sûr : le serveur parle aussi.
- **La liste courte passe de 86 à 231 phrases**, App der Mitarbeiter seulement (`kernSatz1226.js`). Les nouvelles ne servent que si rien d'autre ne va, et seulement comme phrase entière.

Mesuré dans l'app construite, voix artificielles, serveur simulé avec le même modèle :

| | avant | maintenant |
|---|---|---|
| 24 phrases du chantier, bruit, accents français et polonais, téléphone prêt (48) | 30 justes | 38 justes |
| les mêmes, téléphone neuf, serveur seul (48) | 18 justes, 9 fausses | 31 justes, 1 fausse |
| 24 phrases neuves, 7 voix avec accent (168) | 89 justes, 8 fausses | 86 justes, 4 fausses |
| dont cartes « Nachricht » avec un texte faux | 3 | 0 |
| 60 questions du bureau, texte du serveur | 40 justes | 39 justes |

Les phrases neuves ne sont donc pas mieux comprises, seulement moins mal transmises. Accent arabe fort (voix « w ») : 3 sur 24, encore faible. Pas prouvé : une vraie voix, le vrai Cloudflare.

**26.12. au soir, même clé : le bruit et les phrases vides.** Aucune migration.

- **Fin de phrase dans le bruit** (app) : le serveur écrit la même phrase un peu autrement à chaque écoute. Avant, il fallait deux textes identiques ; presque pareils suffisent, ou un texte qui ne s'allonge plus. 48 phrases, deux voix : allemand dans un bruit aussi fort que la voix 2,7 → 2,1 demandes ; accent polonais 4,0 → 2,9 et 3,9 → 3,1, attente après la phrase 5,5 → 3,9 s et 5,6 → 4,2 s. Phrases sans fin nette : 3 → 1.
- **Phrases vides** (fonction `wily-hoeren`, version « 2026-12-26.2 », **à reposer**) : sur 140 phrases avec accent et un nom, 32 revenaient vides. Ni la durée, ni le niveau, ni un début coupé : le modèle recopiait une phrase de l'aide (« Ich bin heute Morgen »). Il réécoute alors une fois sans l'aide : 17 des 32 ont un texte, et avec `josan:ohr_leser_1226` 12 donnent la bonne réponse ou le bon bouton, 3 une mauvaise lecture. Le texte reste marqué peu sûr. Bruit seul : 18 sons, aucun ne devient une phrase. Coût : une écoute de plus, seulement pour ces phrases, seulement si la première a pris moins de 3,5 s.
- **Nettoyer le son avant l'envoi** (filtre des graves, réduction de bruit) : essayé sur 74 sons, aucun gain, pas construit.

Mesuré hors serveur avec le même modèle et des voix fabriquées. Pas prouvé : le vrai serveur, une vraie voix.

**Vrai serveur du TEST, 26.12., 20:00, version « 2026-12-26.2 », 20 sons : le gain sur les phrases vides n'est pas confirmé.** 12 sons vides en local : 9 rendent un texte dès la première écoute (aucun juste mot à mot), 1 reste vide, 2 dépassent 8 s (504). La deuxième écoute n'a servi qu'une fois, sans résultat. 8 phrases claires : 7 justes, une seule écoute, de 1,0 à 4,3 s ; 1 en 504. Pas posée en production.
