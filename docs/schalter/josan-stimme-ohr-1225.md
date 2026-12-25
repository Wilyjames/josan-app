# `josan:stimme_ohr_1225` — Wily comprend mieux ce qu'on lui dit

**Clé** : `read_from["josan:stimme_ohr_1225"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus. Va avec `josan:stimme_geraet_1224`, `josan:stimme_haus_1224`, `josan:stimme_akzent_1225`, `josan:stimme_bereit_1225`.

**Pourquoi** : le Chef, 25.12. : « Il ne comprend presque rien. » « Ce qui est écrit sur l'écran, c'est 1000 fois différent de ce que je dis. »

**AN**
- Une nouvelle oreille **sur l'appareil** (FastConformer de NVIDIA). Rien ne sort : ni le son, ni le texte.
- Elle connaît les phrases qu'on dit chez Josan et les noms que l'écran montre déjà. Elle écoute pendant qu'on parle : à la fin de la phrase, tout est déjà compris.
- **Elle doute ?** Elle demande d'abord à l'oreille d'avant (Vosk). D'accord : c'est décidé. Pas d'accord : « Ich bin nicht sicher. Meinst du …? » ou « Ich habe dich nicht gut verstanden. Meinst du …? », deux boutons.
- **Rien de compréhensible ?** « Ich habe dich nicht gut verstanden. Bitte sag es noch einmal. » Pendant qu'on parle, l'écran ne montre que ce qui est une phrase.
- Elle arrive toute seule en arrière-plan (149 Mo, une fois), à la place de l'« écoute précise » (279 Mo). Jusque-là, l'oreille d'avant écoute.

**Mesure** : 60 vraies phrases du bureau, dites dans l'app montée ; 59 comptent (« Zeig mir den Plan » ouvre un écran, on ne peut pas comparer la réponse). « Juste » = Wily répond comme si la phrase avait été tapée.

| | AUS : juste | AUS : bonne lecture sur un bouton | AUS : faux ou à côté | AN : juste | AN : bonne lecture sur un bouton | AN : faux ou à côté |
|---|---|---|---|---|---|---|
| voix claire | 55 | 0 | 4 | 59 | 0 | 0 |
| bruit de chantier | 52 | 2 | 5 | 53 | 3 | 3 |
| accent français fabriqué | 41 | 3 | 15 | 42 | 7 | 10 |

Fin de la voix → question posée (milieu) : 2,3 s avant, 0,9 à 1,4 s après. D'un passage à l'autre, ces nombres bougent de 2 à 4 phrases. 38 de ces 60 phrases sont mot pour mot dans la liste que l'oreille connaît. Voix humaines réelles, textes de lecture sans rapport avec Josan (33 phrases) : mots faux 21 % → 10 % au calme, 41 % → 16 % avec bruit (oreille d'avant seule, sans sa deuxième écoute).

**Pas pour tous les appareils** : jusqu'à 0,8 Go de mémoire en plus. Donc : ordinateur et Android avec 8 Go ou plus. iPhone et petits téléphones gardent l'oreille d'avant. Allemand seulement. Le Tagesbericht et les messages dictés gardent aussi celle d'avant.

Pas prouvé : la voix du Chef, un vrai téléphone, un vrai chantier. L'accent mesuré est une voix de synthèse.

**Licence** : modèle CC-BY-4.0, nommé dans `public/lizenzen.html`. Fabrication : `scripts/stimme/ohr-packen.mjs`.

**Rückweg** : `update public.app_config set value = value - 'josan:stimme_ohr_1225' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/ohr-1225.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
