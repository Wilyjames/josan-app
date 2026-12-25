# `josan:wily_ohne_netz_1225` — Wily garde sa voix sans réseau

**Clé** : `read_from["josan:wily_ohne_netz_1225"]` = `"an"`. Livrée AUS. N'agit que si `josan:wily_stimme_1224` est allumée. Client seul : aucune migration, aucun droit, aucune donnée. Rien ne sort de l'appareil.

**Pourquoi** : demande du Chef, 25.12. : aucune fonction sans écran. `src/lib/stimme/lauteLager.js` (SRV2, 24.12.) n'était branché nulle part. Ce n'est pas une autre voix : c'est la garde, sur l'appareil, du programme qui change le texte en sons. Sans elle, la voix de Wily a besoin du réseau à chaque ouverture.

| Avant | AN |
|---|---|
| Sans réseau, la voix de Wily tombe ; la voix du téléphone reprend la phrase, ou rien s'il n'en a pas | Wily parle avec sa voix, sans un seul appel au réseau |
| « Wilys Stimme laden, 34 MB, einmal », puis 19 Mo de plus sans le dire au premier mot | « Wilys Stimme laden, 53 MB, einmal » : le vrai poids, une fois |
| — | la voix est déjà là : les 19 Mo manquants viennent en Wi-Fi ou sur ordinateur ; sur un réseau mobile, seulement si le navigateur les a encore (0,2 Mo chargés) |

**Écouté par la machine, le 25.12.** (20 phrases inventées, sans réseau, l'oreille de l'app écrit ce qu'elle entend) : Wily 12 mots faux sur 151 (8 %), l'ancienne voix d'Android (Pico) 5 sur 151 (3 %), espeak seul 59 sur 151 (39 %). Premier mot après 0,6 à 1,1 s sur l'ordinateur du banc. Hors réseau et en ligne, les sons sont les mêmes, phrase pour phrase : allumer ne change donc pas la voix, elle reste celle choisie le 24.12.

**Joué dans l'app montée** (390 et 1440, réseau coupé après le chargement, « Antwort vorlesen ») : AUS, Wily 0 son, la voix de l'appareil est appelée ; AN, Wily parle, 0 demande au réseau.

**Pas prouvé** : les voix d'aujourd'hui de Google et d'Apple (elles n'existent pas sur le banc) ; un vrai téléphone, un iPhone ; si la voix est belle, seule une oreille le dit.

**Écrans** : Josan, « Vorlesen » et la réponse parlée.

**Rückweg** : `update public.app_config set value = value - 'josan:wily_ohne_netz_1225' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet-1224/wily-ohne-netz-1225.test.js` (vrai Chromium, politique de sécurité de l'app), `src/__tests__/stimme-geraet-1224/laute-lager-browser.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
