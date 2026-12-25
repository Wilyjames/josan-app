# `chat:diktat_geraet_1225` — Chat : parler, et c'est écrit

**Clé** : `read_from["chat:diktat_geraet_1225"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus.

**Pourquoi** : ordre du Chef, 25.12. : dicter aussi dans le Chat, et rien ne sort de la maison.

| Avant | AN |
|---|---|
| dans le Chat on tape, ou on envoie un message vocal | un bouton « Diktieren » à côté du champ : on parle, le texte arrive dans le champ, on le relit et on l'envoie soi-même |
| — | les noms que le Wochenplan montre déjà, les Baustellen, les mots du métier, les chiffres et les heures sont reconnus |
| — | les mots peu sûrs sont soulignés au-dessus du champ ; un toucher marque le mot, on tape par-dessus |

Où : Team au bureau (fils, groupes, personnes, fil d'un Mitarbeiter, fils des Abteilungen et des Baustellen), les deux chats de l'app du Mitarbeiter, « Alle Mitarbeiter » et les groupes. Le message vocal (🎤) ne change pas.

Le moteur est celui de Wily et du Tagesbericht, sur l'appareil. Première fois : le modèle allemand se charge (52 Mo, une fois ; rien de plus si Wily a déjà écouté ici). Un Mitarbeiter qui a choisi une autre langue pour Wily dicte dans cette langue (français, polonais, turc, anglais). En roumain, le moteur ne connaît que des phrases fixes : pas de bouton. Appareil trop ancien : pas de bouton. Changer de fil jette la dictée en cours.

**Mesuré le 25.12. (voix de synthèse, message entier exact)**

| Essai | première écoute seule | avec la réécoute |
|---|---|---|
| hors de l'app, 30 messages dits par deux voix, qui ont servi au réglage | 38 / 60 | 51 / 60 |
| hors de l'app, 30 autres messages, deux voix | 40 / 60 | 52 / 60 |
| dans l'app, bureau, 1440 (30 autres messages, une voix) | — | 20 / 30 |
| dans l'app, Mitarbeiter, 390 (8 de ces messages) | — | 8 / 8 |

Aucune phrase juste n'a été abîmée hors de l'app. Dans l'app, « Ladekabel » était devenu un prénom : corrigé après cette mesure, avec un essai. Les autres erreurs sont surtout un mot faux (« Polier » → « Pulli », « online » → « ein line ») ; le soulignement n'en attrape qu'une petite partie : relire avant d'envoyer. Un gros mot mal compris (« regnet ») s'écrit « … ». Aucune reconnaissance du navigateur, aucune demande vers l'extérieur.

Pas prouvé : une vraie voix, un vrai micro, un vrai téléphone, un fort accent. L'onglet prend environ 1,1 Go pendant une dictée, comme avec Wily et le Tagesbericht.

Fichiers : `src/modules/chat/diktat/`, `src/lib/stimme/chatSprache.js`, `src/lib/stimme/hausSatz.js` (`nameGanz`), `src/lib/stimme/gross.js`, `src/modules/assistent/stimmeGeraet.js`, `src/modules/tagesbericht/diktatGeraet.js`.

**Rückweg** : `update public.app_config set value = value - 'chat:diktat_geraet_1225' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/diktat-chat.test.jsx`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
