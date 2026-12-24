# `josan:stimme_zweit_1224` — Wily : le second écouteur pour les phrases longues, au bureau

**Clé** : `read_from["josan:stimme_zweit_1224"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus. N'a d'effet qu'avec `josan:stimme_geraet_1224`.

**Pourquoi** : ordre du Chef, 24.12., 13:19 : « poser des questions vocalement est tjrs limité ». Vosk répond en une demi-seconde mais se trompe sur les ordres longs (« Plane … am Montag von sechs bis vierzehn Uhr in … ein »). Décision de COORD (17:27) : au bureau, Whisper « small » en second avis quand Vosk doute.

| Avant | AN |
|---|---|
| La phrase entendue par Vosk part telle quelle | quand Vosk doute (8 mots ou plus, ou des mots peu sûrs), la MÊME phrase est réécoutée par Whisper « small » sur l'appareil ; le texte de Vosk reste dans le champ pendant ce temps, avec la ligne « Wily hört bei diesem langen Satz genauer hin … » ; puis la phrase juste part |
| — | seulement sur un ordinateur (jamais sur un téléphone ou une tablette, jamais sous 8 Go de mémoire) |
| — | le chargement (280 Mo, une fois) ne se fait JAMAIS seul : après une phrase longue, l'écran propose « Genaues Hören für lange Sätze laden, 280 MB, einmal » |
| — | le son ne quitte pas l'appareil : le Worker refuse toute demande au réseau |

Si le second écouteur échoue ou ne répond pas en 45 s, la phrase de Vosk part. Une phrase courte et sûre ne l'attend jamais. AUS : la dictée d'aujourd'hui, à l'octet ; le Worker et le modèle ne sont jamais touchés.

Mesuré le 24.12. : 40 phrases de Josan, Whisper small 21/40 exactes et 15 % de mots faux (Vosk : 16/40, 25 %) ; dans le bruit 19/40 (Vosk 12/40). Dans le navigateur, sous les en-têtes de la production, sans fils parallèles : prêt en 4,5 s, puis environ 13 s par phrase. Pas prouvé : un vrai micro, un vrai bureau.

Fichiers : `src/lib/stimme/zweit.js`, `src/lib/stimme/zweit-liste.js` et `public/stimme/whisper-small-1/` (écrits par `scripts/stimme/zweit-packen.mjs`), `scripts/stimme/zweit-arbeiter.js`, `src/modules/assistent/stimmeGeraet.js`. Licences : Whisper (MIT), Transformers.js (Apache-2.0), onnxruntime-web (MIT) — `public/lizenzen.html`.

**Rückweg** : `update public.app_config set value = value - 'josan:stimme_zweit_1224' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/stimme-geraet.test.js` (« der zweite Hörer hört lange Sätze nach »).

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
