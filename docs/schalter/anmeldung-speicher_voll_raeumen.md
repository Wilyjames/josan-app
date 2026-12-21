# Interrupteur `anmeldung:speicher_voll_raeumen` — magasin plein : la session tient, les miroirs cèdent la place

Fiche posée le 14.11.2026 par M4.SOCLE-RESEAU, item C5 (train 41), avec le code.
Clé CLIENT : aucune migration ne la lit, aucune donnée serveur (vérifié : `grep` sur `supabase/migrations/`
ne la trouve nulle part). Pas de ligne ETAT-CIBLE, donc.

- Part code : `src/lib/sitzungsmagazin.js` (`istSpeicherVoll`, l'adaptateur `sitzungsSpeicher`, l'interrupteur),
  `src/supabase.js` (l.10 import, l.60 `auth.storage`), `src/data/backendFlag.js` (la liste et le lecteur).
- Banc : `src/lib/__tests__/sitzung-speicher-voll.test.js` (6 verts, AUS et EIN tous deux pesés).

## Ce que fait l'interrupteur

- **AUS (défaut)** : l'adaptateur ne retire RIEN et laisse remonter le refus du navigateur — exactement
  comme s'il n'était pas là.
- **EIN (`"an"`)** : quand `setItem` de la session lève pour quota, l'adaptateur retire des miroirs hors
  ligne — les plus GROS d'abord, et seulement jusqu'à ce que la session tienne — puis réécrit. Un miroir
  est une COPIE de ce que le serveur détient : la prochaine lecture en ligne le reconstruit, et son
  `spiegelstand:` part avec lui, pour qu'aucune version ne garantisse un miroir disparu.

**Ce qui n'est JAMAIS touché** : la file hors ligne (`ausstand*`), qui contient des saisies pas encore
parties, les réglages, et les autres sessions. Doctrine de la maison : une ligne de la file est une
saisie que quelqu'un a tapée ; elle ne se jette pas.

## Ce qui n'a PAS d'interrupteur, et pourquoi

La PHRASE de l'écran de connexion (« Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem
Passwort. ») est une CORRECTION, pas un comportement neuf : elle n'a pas d'interrupteur. Mesuré en
production le 23.10 : un compte dont le mot de passe était juste lisait « Der Dienst ist vorübergehend
gesperrt » alors que les deux projets Supabase répondaient normalement. L'écran lisait le mot « quota »
dans le `QuotaExceededError` du NAVIGATEUR et prenait la branche du 402. Le 402 de Supabase
(`exceed_egress_quota`) garde sa phrase : il n'a aucune des formes du quota navigateur.

## La valeur est lue SUR L'APPAREIL

Par `schalterAnGemerkt` (localStorage `v2:schalter_gemerkt`), et c'est obligatoire ici : l'interrupteur
sert sur l'ÉCRAN DE CONNEXION, où la carte `read_from` du serveur n'est pas encore lue — et un appareil
hors ligne ne la lira pas du tout.

## Écran à capturer

Écran de connexion, après un échec sur magasin plein : la phrase « Der Speicher dieses Browsers ist voll… »
à la place de « Der Dienst ist vorübergehend gesperrt… ». 390 et 1440, clair et sombre.
