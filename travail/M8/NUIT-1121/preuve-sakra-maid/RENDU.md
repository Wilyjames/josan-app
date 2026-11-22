# sakra_maid (`ma:sakra_maid_1121`) — preuve LOCALE (d), M8, 22.11 03:46Z

Demandée par : ovd9 (M6), ap11 (M3), ec2q (CTRL) et 48kk (M3).

## Montage
- **Tête :** la prod v8h 563ba21285 (wt-563b, Vite :5194).
- **Ce qui est rendu :** le VRAI portail `MA` exporté par App.jsx, qui monte MaPlan → `<Plan>` et le Heute avec MaGrosseWarnung, avec le CSS complet.
- **Données :** le magasin DEMO d'App, en mémoire.
- **Clés :** posées en mémoire seulement (`_readFromFuerBank`), avec mae:client=an comme en prod.
- **Horloge :** lundi 23.11.2026 à 14:00, Europe/Berlin. La Schicht a lieu de 07:00 à 12:00.
- **Mondes inventés :**
  - homo : « Testa Gleich » ma-a, 150 SA, Sakra, et « Testa Gleich » ma-b, 100 SI ;
  - umben : la case porte « Testa Altname » maId ma-r, la fiche s'appelle « Testa Neuname » ;
  - umben-ohneMaId : la même case, sans maId.
- **fremd = 0 sur toutes les sondes.**
  - 0 erreur de page.
  - Une WebSocket est partie vers 127.0.0.1:9, en loopback. C'est l'adresse fictive du client de banc, et Chrome l'a refusée (ERR_UNSAFE_PORT).
  - 0 écriture, 0 commit applicatif. Le harnais n'est pas versé.

## 1. Clé seule (tableau.md, 50 captures)
- **Homonyme :**
  - sous AUS, B se voit Sakra : LN hochladen, « du bist Sakra », Team melden, mein Team, compteur 1 ;
  - sous AN, B n'a plus rien sur le Plan (« macht der Sakra Testa Gleich ») et son compteur est à 0 ;
  - A garde tout.
- **Renommée, case AVEC maId :** rien sous AUS, tout sous AN.
- **MaGrosseWarnung :** le compteur suit le maId sous AN. La note « reste au nom » de la fiche du Schalter est dépassée.
- **viewAs :** il ne peut pas viser B, parce que maByName rend le 1er homonyme (App.jsx ~19580).

## 2. CONSTAT : le Heute reste au nom (tableau-complements.md)
Avec sakra_maid ET homonym_rest_maid à AN, le Heute de B affiche encore :
- « du bist Sakra » ;
- 2 × « Präsenz deines Teams melden » ;
- la PSA « 8 Punkte · 150 SA » de la case de A ;
- « KW 48 · 2 Schichten » ;
- « Profil · Sakra » dans la navigation à 1280.

Avec maheute:homonym_maid_1121 à AN en plus (témoin à 3 clés) :
- la PSA de A et le second « Präsenz » disparaissent ;
- il RESTE « du bist Sakra », 1 « Präsenz » et « Profil · Sakra ».

Les lecteurs qui restent au nom quelle que soit la clé (relus par M8 sur 563b) :
- `src/modules/maHeute/logic.js:87` `binSakra: gleicherName(sak.name, name)`. Ce drapeau est lu par MaHeute.jsx:112 pour le libellé, et par aufgabenQuellen.js:131-133 pour la tâche « Präsenz ».
- `src/legacy/App.jsx:19917` `rolle={istSakra(data,name)…}` lit `src/modules/ln/logic.js:301-304` (`gleicherName(e.name, name) && traegtLn`). Ce n'est pas la variante istSakraPerson de homonymRestMaId.js:39.

→ **Allumer sakra_maid seule laisse le Heute de l'homonyme B incohérent avec son Plan.** Il faut un petit lot de complément (binSakra et istSakra jugés par sakraBinIch / maId sous la même clé) AVANT l'allumage, ou allumer en connaissant ce reste.

## 3. RENOMMÉE par les trous (a) et (b) (M3 48kk, CTRL ec2q)
- **La case à l'ancien nom GARDE le maId dans les deux trous :**
  - umbenennen.js:100-104 et :116 ne réécrivent que gemeldet et abgerechnet ;
  - dans (a), umbenennenPlanNachziehen.js:46 se contente du toast ;
  - dans (b), seules les plan.wochen chargées sont touchées.
- **Le maId est posé à l'affectation** par namensPatch (einsatzsteuerung/logic.js:203-211).
- **Rejeu en mémoire avec les vraies fonctions** (planNachServer, umbenennenPlan, wocheUmbenennen) et une réponse serveur SIMULÉE {nichts:false} :
  - (a) : « ohne_recht », le toast « Der Wochenplan trägt noch den alten Namen… », aucune semaine écrite, la case garde {Testa Altname, ma-r} ;
  - (b) : KW 47 (chargée) est renommée, KW 48 (non chargée) garde {Testa Altname, ma-r}.
  → Sous AN, (a) et (b) donnent le monde « umben », où la renommée est reconnue.
- **Le rejeu dans l'écran n'a PAS été fait.** planNachServer ne part qu'après une vraie réponse de la RPC. En DEMO, umbenennenServer.js:33 rend null et App joue imClient(), qui renomme tout. Il aurait fallu du réseau et une écriture : je ne l'ai pas forcé.
- **CASE SANS maId**, posée avant namensPatch ou importée :
  - sous AUS comme sous AN, la renommée NE VOIT PLUS SA SCHICHT : « KW 48 · keine Einsätze », aucune geste, compteur 0 ;
  - c'est pire que « pas reconnue Sakra », et la clé n'y change rien ;
  - le nombre de cases à l'ancien nom sans maId en prod n'est pas mesuré ici. C'est une question pour M6, CTRL ou M3, en lecture seule : le comptage de 02:40Z portait sur les Sakra orphelines.

## Fichiers
- **Captures :** {AUS,AN}-{homo-A,homo-B,umben-R,homo-viewAs,umben-viewAs}-{390,1280}-{plan,heute}.jpg et -390-blatt ; AN2-*, AN3-*, *-umben-ohneMaId-*.
- **Mesures :** *.jsonl, rejeu-ab.json.
- **Sondes :** *.cjs.
- **Harnais :** harnais-main.jsx, harnais-index.html.
