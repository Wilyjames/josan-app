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

**Un mot entendu sûrement ne se remplace jamais** (sauf par un nom de la maison qui sonne pareil) : « mein Helm » reste « mein Helm ». Et un mot hésitant n'est remplacé que si le nouveau se lit ainsi, trois mots de suite, dans une phrase de la maison.

Sur 120 phrases jamais vues (examen de Z0, écrites par d'autres ; dites deux fois, propre et avec bruit ; texte seul) : mots faux 572 → 511 sur 2 112, phrases abîmées 2 sur 240. Sur les 120 phrases courantes de S5 : textes exacts 130 → 197 sur 240 (certaines ont servi ensuite au réglage).

**Deux ordres dans une phrase** (« Plane … ein und schreib ihm, dass … ») : la liste connaît aussi le début du second ordre. 60 phrases longues, dites deux fois (propre et avec bruit ; texte seul) : exactes 40 → 55 sur 120, mots faux 193 → 133 ; 60 autres : 43 → 47, mots faux 176 → 152 (neuves, sauf pour la dernière ligne de réglage, « sagt mir » → « sag mir »). « frei haben » ne devient plus « feierabend ».

**Mots du métier que le moteur ignore** (Krankmeldung, Sperrpause, Schutzausrüstung, Bahnübergangsposten, Tankgeld, Kilometerstand, Zeiterfassung, Mietmaterial…) : entendus en morceaux, écrits entiers. 20 phrases neuves dites deux fois : exactes 0 → 16 sur 40, mots faux 106 → 46.

Dans l'app, 60 phrases longues : même réponse ou même carte que la phrase écrite, Mitarbeiter 24 sur 30, bureau 21 sur 30 (avant « sagt mir » → « sag mir »). Les ordres longs restent le point faible, surtout avec du bruit.

Le micro passe par le fil audio du navigateur (`public/stimme/mikro-1.js`) : un écran qui se fige un instant ne perd plus de son. L'écoute s'ouvre dès que le micro est permis, avant même la vérification des fichiers. Une phrase que le moteur ne ferme jamais part au bout de 7 s sans nouveau mot (aussi sans cette clé) ; avant, « Ich höre zu … » pouvait rester affiché.

Mesuré le 24.12. DANS L'APP (phrases dites au micro de la page, voix de synthèse, une partie avec bruit de chantier). « Bien compris » : Wily donne la même réponse ou la même carte, par le sens, que pour la phrase écrite juste.

| | sans la clé | avec la clé |
|---|---|---|
| Bureau, 60 phrases | 41 sur 60 (3 des 19 autres perdus par le banc, au tout premier essai) | 55 sur 60 avec trois écoutes en même temps sur la même machine ; 4 des 5 autres redites seules sont bonnes, la 5e n'est pas comprise même écrite |
| Mitarbeiter, 390 de large, 30 phrases dites deux fois | 55 sur 60 | 58 sur 60 |
| la question part après la fin de la voix | 1,5 s | 2,1 s |

50 phrases NEUVES, non vues pendant le réglage, voix de synthèse plus difficiles, texte seul, 100 écoutes : 23 → 52. Avec 123 personnes et 36 lieux au lieu de 13 et 6 : 71 textes exacts sur 80, pareil. Texte libre (24 phrases de voix humaines et 10 messages dits deux fois) : mots faux inchangés, noms des messages rendus.

Téléphone ralenti (largeur 390, moteur au QUART d'un cœur, écran figé 0,3 s toutes les 0,9 s) : 10 ordres sur 10, 2,1 à 5,0 s après la fin de la voix. Pas prouvé : une vraie voix, un vrai micro, un vrai téléphone.

Fichiers : `src/lib/stimme/hausSprache.js`, `src/lib/stimme/geraet.js` (`vokabeln`, `saetze`), `src/modules/assistent/stimmeGeraet.js`, `src/modules/assistent/namenDavor.js`.

**Rückweg** : `update public.app_config set value = value - 'josan:stimme_haus_1224' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/haus-sprache.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
