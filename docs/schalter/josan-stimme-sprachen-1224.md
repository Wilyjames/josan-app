# `josan:stimme_sprachen_1224` — Wily : le Mitarbeiter lui parle dans sa langue

**Clé** : `read_from["josan:stimme_sprachen_1224"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus. N'a d'effet qu'avec `josan:stimme_geraet_1224`.

**Pourquoi** : ordre du Chef, 24.12. : « Wily comprend tout le vocabulaire et tous les ordres ». Wily lisait déjà le français, l'anglais, le turc, le polonais et le roumain ÉCRITS (MA-1) ; au micro, il n'entendait que l'allemand.

| Avant | AN |
|---|---|
| Le micro de Wily entend l'allemand seulement | chez le Mitarbeiter, une ligne sous le champ : « Ich spreche : Deutsch, Français, English, Türkçe, Polski, Română » ; le choix reste sur son appareil |
| — | la première fois, le petit modèle de cette langue se charge (36 à 52 Mo, une fois, servi par notre site) ; un seul modèle par appareil : changer de langue enlève l'autre |
| — | nombres, heures et jours dits deviennent des chiffres : « de sept heures à quinze heures trente » → « de 7h à 15:30 » |
| — | si Wily ne comprend pas la phrase entendue, le même son est réécouté avec les phrases du métier ; ce qu'il comprend déjà n'est jamais changé |
| — | le roumain n'a pas de petit modèle : le modèle italien l'écoute, avec les phrases roumaines du métier coupées en morceaux qu'il connaît. Une phrase hors du métier n'est pas entendue |

Le bureau et l'app restent en allemand. Rien ne sort de l'appareil. Rien ne s'exécute sans le « Ja ».

Mesuré le 24.12. DANS L'APP, largeur 390, voix de synthèse. « Bien compris » : même réponse ou même carte que pour la phrase écrite juste.

| | 60 phrases | phrases neuves, jamais vues avant | la question part après la fin de la voix |
|---|---|---|---|
| français | 56 | 31 sur 36 | 1,1 s |
| anglais | 58 | 24 sur 25 | 0,8 s |
| turc | 57 | 34 sur 38 | 0,8 s |
| polonais | 59 | 35 sur 35 | 0,8 s |
| roumain | 55 | 28 sur 37 | 0,6 s |

Après cette mesure : « EPI » et « off » en français, et une quarantaine de phrases roumaines de plus. Hors de l'app, 20 autres phrases roumaines neuves : 14 comprises avant ce dernier ajout. Il faut compter deux phrases roumaines sur trois à la première fois. Rien ne part sans le « Ja ».

Whisper « small » pour le roumain a été essayé et écarté : 19 sur 60, 4,7 s par phrase, trop lourd pour un téléphone.

Le site et le dépôt grossissent de 217 Mo ; un téléphone n'en prend qu'une langue, et l'allemand n'est pas rechargé tant qu'on ne change rien.

Pas prouvé : une vraie voix, un vrai micro, un vrai téléphone, un accent.

Fichiers : `src/lib/stimme/geraet-sprachen.js` et `public/stimme/vosk-{fr,en,tr,pl,ro}-1/` (faits par `scripts/stimme/vosk-sprachen.mjs`), `src/lib/stimme/hausSprachen.js`, `src/lib/stimme/zahlenSprachen.js`, `src/lib/stimme/rumaenisch.js`, `src/modules/assistent/stimmeGeraet.js`, `src/modules/assistent/ohrSprache.js`, `src/modules/assistent/components/OhrSprache.jsx`.

**Rückweg** : `update public.app_config set value = value - 'josan:stimme_sprachen_1224' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/sprachen.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
