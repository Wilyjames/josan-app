# `josan:ohr_anfang_1226` — Wily : le premier mot de la question, mal entendu

**Clé** : `read_from["josan:ohr_anfang_1226"]` = `"an"`. Livrée AUS. Aucune migration. Demande `josan:ohr_server_1225` et `josan:wily_trainiert_1225`.

**Pourquoi** : avec un accent fort, « Wann kommt mein Lohn » arrive « Von kommt mein Lohn ». Le reste est juste, mais Wily en fait un message au bureau.

| Avant | AN |
|---|---|
| le texte reste « Von kommt mein Lohn » | « Wann kommt mein Lohn » se lit dans le champ, puis part |

Seulement si le son a été entendu sans certitude, si le téléphone connaît au moins la moitié des autres mots, et si le lecteur de Wily comprend le nouveau début avec une sûreté d'au moins 0,7. Un vrai début allemand (« Von der Leiter … », « Wir haben … ») reste. Rien ne part en plus vers le serveur.

Fichiers : `src/lib/stimme/anfangWort1226.js`, `src/modules/assistent/ohrServer.js`. **Banc** : `src/__tests__/ohr-server-1225/anfang-1226.test.js`.

**Rückweg** : `update public.app_config set value = value - 'josan:ohr_anfang_1226' where key = 'read_from';`
