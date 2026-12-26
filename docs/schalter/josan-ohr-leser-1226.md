# `josan:ohr_leser_1226` — Wily : le lecteur de Wily aide l'oreille

**Clé** : `read_from["josan:ohr_leser_1226"]` = `"an"`. Livrée AUS. Aucune migration. Demande `josan:ohr_server_1225` et `josan:wily_trainiert_1225`. Rien ne part en plus vers le serveur.

**Pourquoi** : le Chef, 25.12. : « il entend pas bien les questions », « la conversation n'est pas fluide ».

| Avant | AN |
|---|---|
| « Wie viel haben wir im November getank? » : « Meinst du … ? » avec deux boutons | la réponse tout de suite, quand le lecteur de Wily est sûr à 0,9 ; la phrase entendue se lit d'abord dans le champ |
| « Von werde ich morgen abgeholt » devient un message au bureau | le premier mot est corrigé : « Wann werde ich morgen abgeholt » |

**La question reste** quand un nom de la maison est en jeu, quand il y a une négation, ou quand le téléphone a entendu autre chose.
**Le premier mot** n'est changé que si le son a été entendu sans certitude, si le téléphone connaît au moins la moitié des autres mots, et si le lecteur comprend le nouveau début à 0,7 ou plus. Un vrai début (« Von der Leiter … », « Wir haben … ») reste.

**Mesuré** le 26.12., hors serveur, voix fabriquées à fort accent, 456 sons, le téléphone supposé muet :
- questions en retour supprimées : 25 sur 114 ; 24 réponses justes, 1 fausse (là, aucun des deux boutons n'était bon non plus). Sur les seules phrases neuves : 9 supprimées, 8 justes ;
- premier mot : 8 réponses de plus justes chez le Mitarbeiter, aucune perdue. Mais 7 viennent de phrases qui ont servi à écrire la liste ; sur les phrases neuves, 1 seule.

**Pas prouvé** : une vraie voix ; un vrai téléphone ; les cas où le téléphone a lui aussi entendu quelque chose (essais seulement).

Fichiers : `src/lib/stimme/anfangWort1226.js`, `src/modules/assistent/ohrServer.js`. **Banc** : `src/__tests__/ohr-server-1225/ohr-leser-1226.test.js`.

**Rückweg** : `update public.app_config set value = value - 'josan:ohr_leser_1226' where key = 'read_from';`
