# `josan:ohr_server_1225` — Wily : avec le réseau, l'écoute se fait sur le serveur

**Clé** : `read_from["josan:ohr_server_1225"]` = `"an"`. Livrée AUS. Aucune migration. Demande la fonction serveur `wily-hoeren` et `josan:stimme_geraet_1224`.

**Pourquoi** : le Chef, 25.12. : « il entend pas bien les questions ». « Wer arbeitet morgen? » est arrivé « Am morgen arbeite ». Le petit modèle de l'appareil ne suffit pas pour un accent.

**Confirmé par le Chef, 25.12. 18:41** : « La voix peut sortir de la maison je n ai rien interdit ». Seule la voix sort (avec ce qui y est prononcé) ; la liste des noms de l'écran n'est pas transmise. Allumée test et production le 25.12.

| Avant | AN |
|---|---|
| l'appareil écoute seul | la voix (30 s au plus) va à notre serveur, puis à Cloudflare (`whisper-large-v3-turbo`) ; langue reconnue seule |
| — | le texte reste 1,2 s dans le champ ; qui le touche l'arrête et le corrige |
| — | sans réseau, après 3 s ou en cas d'erreur : l'appareil écoute comme avant |
| première fois : 49 Mo à charger | rien à charger tant que le serveur répond |
| la permission parle de l'appareil | elle dit où va la voix ; choix « Nur auf diesem Gerät » ; ceux qui avaient déjà permis sont redemandés |

Rien n'est gardé. Le journal du serveur ne porte que secondes, neurones et statut. Environ 47 neurones par minute de voix ; 60 enregistrements par personne en 10 minutes. Arrêt côté serveur sans déployer : secret `OHR_AUS` = `an`.

Pas prouvé : l'appel réel à Cloudflare, une vraie voix, un vrai téléphone.

Fichiers : `supabase/functions/wily-hoeren/index.ts`, `src/modules/assistent/ohrServer.js`, `src/modules/assistent/stimmeGeraet.js`, `src/modules/assistent/components/AssistentFrage.jsx`.

**Rückweg** : `update public.app_config set value = value - 'josan:ohr_server_1225' where key = 'read_from';`

**Banc** : `src/__tests__/ohr-server-1225/`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an (Wort des Chefs, 25.12. 18:41)**
