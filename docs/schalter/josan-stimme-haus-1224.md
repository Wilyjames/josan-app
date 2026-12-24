# `josan:stimme_haus_1224` — Wily : réentendre la phrase avec les mots et les noms de la maison

**Clé** : `read_from["josan:stimme_haus_1224"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus, **aucun téléchargement**. N'a d'effet qu'avec `josan:stimme_geraet_1224` ; `josan:namen_1224` la complète.

**Pourquoi** : ordre du Chef, 24.12. : parler à Wily doit servir à quelque chose. Vosk ne connaît ni « Brachfeld » ni « Testdorf » : il écrit « brach fällt », « tester ». L'ordre était alors mal compris.

| Avant | AN |
|---|---|
| La phrase est écoutée une fois, avec tout le vocabulaire allemand | le même son est réécouté par le même moteur, avec les phrases de la maison (questions, ordres, jours, heures) et ses noms, coupés en morceaux que le moteur connaît (« brach feld ») |
| « Wer kann morgen für falsch demoskopie einspringen » | « Wer kann morgen für Falk Demowski einspringen » |
| « Schreibe Joris Fernbach dass er … » n'était pas lu comme un message | la virgule se pose seule : Wily prépare le message |
| — | deux noms qui sonnent pareil (« Meier », « Mayer ») : Wily demande lequel, avec un bouton par nom |
| — | un mot que la liste ne connaît pas (« Bagger », « Stellwerk ») reste comme il a été entendu ; un message ou un sujet étranger n'est pas transformé |

Les noms sont seulement ceux que l'écran de cette personne montre déjà ; un Mitarbeiter n'en a aucun. Rien ne sort de l'appareil. Si la réécoute échoue ou tarde, la première phrase part. Rien ne s'exécute sans le « Ja ». Avec `josan:stimme_zweit_1224`, le gros écouteur du bureau ne sert plus que pour les phrases longues d'un sujet étranger.

Le micro passe par le fil audio du navigateur (`public/stimme/mikro-1.js`) : un écran qui se fige un instant ne perd plus de son. Ce qui est dit pendant la toute première préparation est gardé.

Mesuré le 24.12. DANS L'APP (60 phrases dites au micro de la page, voix de synthèse, 40 propres et 20 avec bruit de chantier). « Bien compris » : Wily donne la même réponse ou la même carte que pour la phrase écrite juste.

| | sans la clé | avec la clé |
|---|---|---|
| ordres et questions bien compris | 41 sur 60 (3 des 19 autres perdus par le banc, au tout premier essai) | 56 sur 60 à la lettre ; 58 par le sens (« 5:30 Uhr » pour « halb sechs ») |
| la question part après la fin de la voix | 1,5 s | 2,1 s |

50 phrases NEUVES, non vues pendant le réglage, voix de synthèse plus difficiles, texte seul, 100 écoutes : 23 → 52. Avec 123 personnes et 36 lieux au lieu de 13 et 6 : 71 textes exacts sur 80, pareil. Texte libre (24 phrases de voix humaines et 10 messages dits deux fois) : mots faux inchangés, noms des messages rendus.

Téléphone ralenti (largeur 390, moteur au QUART d'un cœur, écran figé 0,3 s toutes les 0,9 s) : 10 ordres sur 10, 2,1 à 5,0 s après la fin de la voix. Pas prouvé : une vraie voix, un vrai micro, un vrai téléphone.

Fichiers : `src/lib/stimme/hausSprache.js`, `src/lib/stimme/geraet.js` (`vokabeln`, `saetze`), `src/modules/assistent/stimmeGeraet.js`, `src/modules/assistent/namenDavor.js`.

**Rückweg** : `update public.app_config set value = value - 'josan:stimme_haus_1224' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/haus-sprache.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
