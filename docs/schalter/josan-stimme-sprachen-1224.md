# `josan:stimme_sprachen_1224` — Wily : le Mitarbeiter lui parle dans sa langue

**Clé** : `read_from["josan:stimme_sprachen_1224"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus. N'a d'effet qu'avec `josan:stimme_geraet_1224`.

**Pourquoi** : ordre du Chef, 24.12. : « Wily comprend tout le vocabulaire et tous les ordres ». Wily lisait déjà le français, l'anglais, le turc et le polonais ÉCRITS (MA-1) ; au micro, il n'entendait que l'allemand.

| Avant | AN |
|---|---|
| Le micro de Wily entend l'allemand seulement | chez le Mitarbeiter, une ligne sous le champ : « Ich spreche : Deutsch, Français, English, Türkçe, Polski » ; le choix reste sur son appareil |
| — | la première fois, le petit modèle de cette langue se charge (41 à 58 Mo, une fois, servi par notre site) ; un seul modèle par appareil : changer de langue enlève l'autre |
| — | nombres, heures et jours dits deviennent des chiffres : « de sept heures à quinze heures trente » → « de 7h à 15:30 » |
| — | si Wily ne comprend pas la phrase entendue, le même son est réécouté avec les phrases du métier ; ce qu'il comprend déjà n'est jamais changé |

Le bureau et l'app restent en allemand. Rien ne sort de l'appareil. Rien ne s'exécute sans le « Ja ».

Mesuré le 24.12. MESURES

Pas prouvé : une vraie voix, un vrai micro, un vrai téléphone, un accent.

Fichiers : `src/lib/stimme/geraet-sprachen.js` et `public/stimme/vosk-{fr,en,tr,pl}-1/` (faits par `scripts/stimme/vosk-sprachen.mjs`), `src/lib/stimme/hausSprachen.js`, `src/lib/stimme/zahlenSprachen.js`, `src/modules/assistent/stimmeGeraet.js`, `src/modules/assistent/components/OhrSprache.jsx`.

**Rückweg** : `update public.app_config set value = value - 'josan:stimme_sprachen_1224' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/sprachen.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
