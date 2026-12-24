# `josan:stimme_zweit_1224` — Wily : le second écouteur pour les phrases longues, au bureau

**Clé** : `read_from["josan:stimme_zweit_1224"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus. N'a d'effet qu'avec `josan:stimme_geraet_1224`.

**Pourquoi** : ordre du Chef, 24.12., 13:19 : « poser des questions vocalement est tjrs limité ». Vosk répond en une demi-seconde mais se trompe sur les ordres longs (« Plane … am Montag von sechs bis vierzehn Uhr in … ein »). Décision de COORD (17:27) : au bureau, Whisper « small » en second avis quand Vosk doute.

| Avant | AN |
|---|---|
| La phrase entendue par Vosk part telle quelle | quand Vosk doute (8 mots ou plus, ou des mots peu sûrs), la MÊME phrase est réécoutée par Whisper « small » sur l'appareil ; le texte de Vosk reste dans le champ pendant ce temps, et « Wily hört genauer hin … » s'écrit à côté du micro ; puis la phrase juste part. « Fragen » ou Entrée : le texte affiché part tout de suite, la réécoute est abandonnée |
| — | seulement sur un ordinateur (jamais sur un téléphone ou une tablette, jamais sous 8 Go de mémoire) |
| — | le chargement (280 Mo, une fois) ne se fait JAMAIS seul : après une phrase longue, l'écran propose « Genaues Hören für lange Sätze laden, 280 MB, einmal » |
| — | le son ne quitte pas l'appareil : le Worker refuse toute demande au réseau |

Si le second écouteur échoue ou ne répond pas en 45 s, la phrase de Vosk part. Une phrase courte et sûre ne l'attend jamais. AUS : la dictée d'aujourd'hui, à l'octet ; le Worker et le modèle ne sont jamais touchés.

Si le second texte a perdu plus d'un tiers des mots, la phrase de Vosk reste. Aucune limite de durée : au-delà de 30 s, le son est écouté par tranches qui se recouvrent.

Mesuré le 24.12. DANS L'APP (60 phrases dites au micro de la page, voix de synthèse « Thorsten », 40 propres et 20 avec bruit de chantier, noms rapprochés par `josan:namen_1224`) :

| | Vosk seul | avec le second écouteur |
|---|---|---|
| les 60 phrases, justes | 24 | 26 |
| les 24 phrases réécoutées, justes | 6 | 10 |
| les 24 phrases réécoutées, mots faux | 25 % | 18 % |
| les 24 phrases réécoutées, noms justes | 27 sur 40 | 32 sur 40 |
| temps jusqu'à la question | 5 s | 18 s pour une phrase réécoutée |

3 des 24 phrases sont plus mauvaises après la réécoute. Dix ordres dictés d'une traite (36 s) : les dix arrivent, mais la question part 46 s après la première écoute. Pas prouvé : une vraie voix, un vrai micro, un vrai bureau.

Fichiers : `src/lib/stimme/zweit.js`, `src/lib/stimme/zweit-liste.js` et `public/stimme/whisper-small-1/` (écrits par `scripts/stimme/zweit-packen.mjs`), `scripts/stimme/zweit-arbeiter.js`, `src/modules/assistent/stimmeGeraet.js`. Licences : Whisper (MIT), Transformers.js (Apache-2.0), onnxruntime-web (MIT) — `public/lizenzen.html`.

**Rückweg** : `update public.app_config set value = value - 'josan:stimme_zweit_1224' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/stimme-geraet.test.js` (« der zweite Hörer hört lange Sätze nach »).

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
