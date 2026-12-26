# `josan:ohr_leser_1226` — Wily : le lecteur de Wily aide l'oreille

**Clé** : `read_from["josan:ohr_leser_1226"]` = `"an"`. Livrée AUS. Aucune migration. Demande `josan:ohr_server_1225` et `josan:wily_trainiert_1225`. Rien ne part en plus vers le serveur.

**Pourquoi** : le Chef, 25.12. : « il entend pas bien les questions », « la conversation n'est pas fluide ».

| Avant | AN |
|---|---|
| « Wie viel haben wir im November getank? » : « Meinst du … ? » avec deux boutons | la réponse tout de suite, quand le lecteur de Wily est sûr à 0,9 ; la phrase entendue se lit d'abord dans le champ |
| « Von werde ich morgen abgeholt » devient un message au bureau | le premier mot est corrigé : « Wann werde ich morgen abgeholt » |

**La question reste** quand un nom de la maison est en jeu, quand il y a une négation, ou quand le téléphone a entendu autre chose.
**Le premier mot** n'est changé que si le son a été entendu sans certitude, si le téléphone connaît au moins la moitié des autres mots, et si le lecteur comprend le nouveau début à 0,7 ou plus. Un vrai début (« Von der Leiter … », « Wir haben … ») reste.

**Les noms** (bureau, ajouté le 26.12. au soir) : le serveur écrit « Eine Zandmark ist krank bis Freitag ». Avant, Wily proposait la phrase toute faite la plus proche et perdait la fin. AN, il garde la phrase et ne change que ce qui sonne comme un nom du plan : « Meinst du … Enno Sandmark ist krank bis Freitag ? ». Le nom n'est jamais mis en silence, toujours demandé. Deux noms qui sonnent pareil (Mario, Dario) : les deux sont proposés. Aucun nom ne quitte l'appareil.
Mesuré en essais, hors serveur, sans les sons « r », voix fabriquées, noms inventés, bonne réponse ou bon bouton : 60 sons qui ont servi à chercher : 27 → 33 ; 80 sons neufs avec des noms arabes, turcs et polonais : 38 → 44. Sans dictionnaire (vieux téléphone) : 26 → 28 et 38 → 42. 254 phrases claires sans nom : aucune question de trop. 32 des 140 sons restent vides : le serveur n'a rien compris, l'appareil ne peut rien y faire.

**Mesuré** le 26.12. dans l'app construite du Mitarbeiter à 390, téléphone à l'écoute, réponses du serveur préparées d'avance, voix fabriquées à fort accent. 30 sons, choisis parce que la clé devait y changer quelque chose (ce n'est donc pas le gain sur toutes les phrases) :
- « Meinst du … ? » remplacé par la bonne carte, qui attend « Ja » : 10 ;
- mauvaise réponse ou « Stimmt das? » de trop remplacés par la bonne réponse : 7 ;
- bonne réponse perdue : 0 ; pareil ou presque : 8 ;
- « Ich hatte einen kleinen Unfall » : 5. Avec la réparation de l'accident (e011abb450c), « Zuerst helfen … 112 » vient tout de suite (3 rejoués).
« Ich brauche eine neue Veste » pose toujours la question « Meinst du … ? ».

**À savoir** : « Ich komme sen Minuten zu spät » ouvre la carte sans le nombre de minutes ; la personne le voit avant son « Ja ».
**Pas prouvé** : une vraie voix, un vrai téléphone, le vrai serveur ; le bureau dans l'app (essais seulement). Le premier mot corrigé : la liste a été écrite d'après une partie de ces phrases.

Fichiers : `src/lib/stimme/anfangWort1226.js`, `src/lib/stimme/namenNah1226.js`, `src/modules/assistent/ohrServer.js`. **Banc** : `src/__tests__/ohr-server-1225/ohr-leser-1226.test.js`, `namen-nah-1226.test.js`.

**Rückweg** : `update public.app_config set value = value - 'josan:ohr_leser_1226' where key = 'read_from';`
