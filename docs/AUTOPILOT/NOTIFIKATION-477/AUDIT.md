# Audit du système de notification (Wortlaut 477, 08.10.2026)

Ordre de le propriétaire : « tu dois aussi untersuchen le systeme de notification ... si tout es ok sinon tu les verbessern et les optimise ». Ce document est l'audit du lot « notifications ». Les migrations sont tenues par un autre agent.

Branche `w477-notifikationen`, partie de `origin/v2-socle` à `4c06e43cc`. Rien n'a été écrit en production. Les lignes citées sont celles de la branche après correction, sauf mention « avant ».

## 1. Méthode

L'inventaire est lu dans la source par un analyseur (Babel) : est une cloche tout littéral objet qui porte `an`, `typ` et un `titel` ou un `text`. Le même analyseur tient le banc `src/lib/__tests__/wortlaut-477-notifikationen.test.js`. Pour chaque type : l'émetteur (fichier et ligne), la cible (`an`), la clé (`id`), l'existence d'un retrait (un appel `zurueckziehen`, `zurueckziehenAlle`, `raeumeAuf`, une purge par type, ou le balayage `aufraeumen.js`) et les lecteurs (la règle de `passtZuWho`, `src/modules/notifications/logic.js`).

Puis une session Chrome sans tête sur Vite (port 5257, `?dev=dispo`, profil Administrator) a provoqué trois faits et mesuré la cloche, le compteur, le retrait, les délais et la hauteur de la file à 375 x 812.

## 2. L'inventaire en chiffres

| | avant (4c06e43cc) | après |
|---|---|---|
| émissions (littéraux de cloche) | 313 | 313 |
| types distincts (hors semis de démo) | 224 | 224 |
| émissions sans clé stable (hors semis) | 66 | 64 |
| types émis depuis plusieurs fichiers | 6 | 6 |
| adresses que la cloche ne sait pas lire | 2 (`bereich:dateien`, `person:<nom>`) | 0 |
| cibles fabriquées à partir d'un nom | 1 (`person:<gesetztVon>`) | 0 |
| types à adresse `konto:<id>` sans lecteur | 2 émetteurs (`recht_geaendert`, accès retiré) | 0 |
| faits éventaillés lus N fois par l'Administrator | 15 émetteurs, 14 types | lus une fois |

Le détecteur automatique de retrait trouve un retrait pour 53 types sur 224 ; les 171 autres sont, après lecture, en très grande majorité des événements ponctuels (accusés, refus, décisions, « wiederhergestellt ») qui se soldent par la lecture ou par la quittance `kritisch` (§5, `istOffen`), ce qui est la règle de la maison pour une information. Les cloches qui DEMANDENT un geste et qui restaient après la résolution sont nommées au point 3.

## 3. Ce que l'audit a trouvé, et ce qui est corrigé

### 3.1 Cloches muettes (émises, jamais montrées)

1. `konto:<id>` (Q21, depuis le 03.09). `rechtEntzogenNotif` (`src/modules/notifications/ereignisse.js`) et `meldeZugangEntzug` (`src/legacy/App.jsx`) adressent un compte. `passtZuWho` ne livre ce format qu'à un `who` qui porte `kontoId`, et AUCUNE cloche ne le passait (`<NotificationBell who={{art:"dispo",drole}}>`, avant l.5402). Corrigé : `glockeWer` (`src/legacy/App.jsx` l.4312) porte `kontoId: props.account.id`, la cloche (l.5407) et le relais de l'Assistant (`useSmartMeldungen(glockeWer)`) lisent la même clé de cache, donc une seule lecture.
2. `bereich:dateien` et `person:<nom>` (`src/modules/datencenter/registerRepository.js`, avant l.123 et l.144). Ni l'une ni l'autre n'est une adresse ; `pruefeEmpfaenger` le criait dans la console. Tranché selon ma recommandation (456) : la Verwaltung, qui tient déjà les documents (`DATEIEN_GLOCKE_AN`, l.133). Le nom du poseur reste dans le texte, jamais comme cible (clause 436).

### 3.2 Cloches sans retrait (restées après la résolution)

1. `schicht_zuweisung` « Neue Schicht zugewiesen, bitte bestätigen ». Seuls ses propres boutons la soldaient. Confirmer depuis la carte du plan, « Ganze Woche bestätigen », ou être retiré de la cellule AVANT d'avoir répondu la laissait dans « Zu erledigen », boutons actifs. Corrigé par une porte unique `schichtGlockenErledigen` / `schichtenGlockenErledigen` (`src/modules/notifications/repository.js` l.1371) qui relit le sidecar, garde les cloches de cette personne pour cette Schicht (semaine, bloc, jour) et les retire en lot, accusé compris (S73). Appelée par `bestaetigungRepository.antwort` et `wocheBestaetigen` (`src/modules/bestaetigung/repository.js` l.321 et l.339, `maId` voyageant depuis `befehle.js` et `hooks.js`), par `meldeEntfernt` avant la garde « jamais confirmé » (`src/legacy/App.jsx` l.9116) et par le retour de l'Assistant (`src/lib/assistent/planZurueck.js` l.96). `schicht_aenderung` est soldée par le même ciblage.
2. `assistent_relais`, la question passée par Josan à une autre Stelle. Elle n'avait ni clé ni retrait, et surtout pas de retour : `relaisAntworten` existait et aucun écran ne l'appelait. Corrigé : clé `assistent-relais:<de>:<à>:<empreinte>` (`src/lib/assistent/staffelstab.js` l.59 et l.157), priorité `wichtig` (une question attend), geste `antworten` dans le registre (`logic.js`), réponse écrite dans la cloche (`NotificationBell.jsx` l.131) qui part par `sende` et retire la question.

### 3.3 Clés libres là où un fait se rejoue

`schicht_zuweisung` (`ereignisse.js` l.341, clé `schicht-zuweisung:<maId>:<semaine>:<bloc>:<jour>`), `baustelle_geloescht` (l.297, clé personne + chantier + semaines effacées) et le relais avaient des identifiants tirés au sort : la même pose rejouée faisait deux cloches. Les 64 émissions encore sans clé sont des événements ponctuels ; le banc tient ce nombre comme un plafond qui ne peut que baisser.

### 3.4 Lecteurs

1. Administrator : la règle n°59 lui donne toute adresse de la Disposition. Quinze émetteurs « éventaillent » un fait vers plusieurs profils (`<base>:<profil>`) ; chez lui chaque copie comptait. `faecherZusammenfassen` (`repository.js` l.1411) les lit une fois, la copie encore à traiter passant devant. Règle de lecture, aucune émission ne change.
2. Relais : la matrice range l'Administrator en tête ; une question de Lohn partait chez lui. Il passe en dernier recours (`staffelstab.js` l.114). Reste que l'ordre suit la matrice : une question de Lohn va à la Geschäftsführung avant la Lohnbuchhaltung (mesuré). Laissé tel quel, nommé ici.

### 3.5 Compteur

`zaehleUngelesen` (`logic.js` l.401) compte les non lues et les `kritisch` sans quittance. La règle est juste ; ce qui faussait le chiffre était en amont : les cloches non retirées (3.2) et les copies éventaillées chez l'Administrator (3.4). Les deux sont corrigés. Mesuré : le compteur du Mitarbeiter passe de 13 à 14 à la pose et revient à 13 à la réponse.

### 3.6 La file (clause 442)

Le panneau était déjà borné en hauteur (`.nc-body`, défilement intérieur) et « Zu erledigen » se regroupe au-delà de six. Deux défauts :
1. la section « Infos » montait TOUT l'historique sous « Alle ». Elle se lit maintenant par pages de 20 (`NotificationCenter.jsx` l.32 et l.318) ; « Zu erledigen » n'est jamais tronqué ;
2. au téléphone, le panneau descendait sous la barre du bas : mesuré 755 px depuis 60 px pour un écran de 812, bas du panneau à 815 et barre du bas à 750, les dernières lignes ne pouvaient jamais être lues. Bloc « WORTLAUT 477 » en fin de `src/styles.js` : le panneau se borne à l'écran utile. Après : panneau 684 px, bas à 744, barre à 750.

Le tri : « Zu erledigen » par échéance, puis priorité, puis date ; « Infos » par date. « gelesen » vit par destinataire dans `state:notifstatus`. Rien à corriger.

### 3.7 Messages (clause 453)

`baustelleGeloeschtNotif` écrivait « vollstaendig », « zugehoerigen » et une phrase allemande avec le nom du chantier dedans, donc jamais traduite. Les umlauts reviennent et la phrase arrive en morceaux traduits chez le lecteur. Huit clés neuves dans les cinq langues (`src/i18n.auto.js`).

### 3.8 Performance

Une seule requête par destinataire (TanStack, clé `notifKey`) ; la cloche et l'Assistant partagent désormais exactement la même clé. Le lot de la semaine relit le sidecar une fois au lieu d'une fois par jour. Pendant toute la session de mesure : 22 appels `list()` pour trois faits, quatre ouvertures de cloche et les relectures de la sonde elle-même.

## 4. Mesures en direct (une session, 08.10.2026, 05 h)

| fait | apparition | compteur du destinataire | retrait |
|---|---|---|---|
| Schicht assignée (porte `sende`, constructeur du plan), puis rejouée | 2 ms | 13 → 14 | rejouée : 1 cloche ; réponse : retirée en 1 à 3 ms, compteur 14 → 13 |
| Baustelle effacée au clavier (Kasten, « × », question confirmée) | 1,4 à 12 s après le clic (la cascade d'environ 50 magasins passe avant) | 14 → 13 après la quittance | 4 cloches, une par homme, clé stable, texte en morceaux |
| Relais de l'Assistant, répondu dans la cloche de l'Administrator | 1 ms | badge 47 → 47 (question retirée, réponse reçue) | question retirée ; la réponse arrive chez l'Einsatzleiter en 0,4 à 0,5 s |

Téléphone (375 x 812, « Alle », 44 lignes montées, 24 à faire et 20 infos) : avant le correctif panneau 755 px et bas sous la barre ; après panneau 684 px, corps 449 px défilant à l'intérieur, pas de défilement horizontal. Aucune erreur de page ni avertissement d'adresse pendant la session.

## 5. La chaîne push de l'appareil

Client (`src/modules/notifications/push.js`, `PushOptIn.jsx`, `public/sw.js`) : abonnement par `PushManager` avec `VITE_VAPID_PUBLIC_KEY`, inscription par la porte serveur `push_geraet_eintragen`, état « aktiv » seulement si la clé est servie, le navigateur abonné, l'appareil connu du serveur et la chaîne du monde vivante (`push_kette_bereit`). Le miroir vers la table `notifications` ne part que pour `ma:` et `konto:` (les profils de la Disposition n'ont pas de carte d'abonnement) et seulement pour ce que le KV a réellement écrit.

Clause 460, pour la permission de notification :
1. Corrigé : le bouton « 🔕 Browser-Erinnerung » du plan du Mitarbeiter (`src/legacy/App.jsx` l.19925 et l.19939) était une SECONDE porte de permission. Il demandait la permission sans dire à quoi elle servait, puis affichait « Erinnerung aktiv, solange App offen » alors qu'aucun code ne montre de notification locale (`new Notification` : zéro occurrence). Il passe désormais par la chaîne réelle (`getPushStatus`, `subscribeToPush`), explique avant de demander, et lit trois états : actif, bloqué par le navigateur (avec le chemin pour le changer), à demander. Un état illisible reste « à demander », jamais un refus.
2. Reste : `PushOptIn` range une erreur de lecture sous « unsupported ». Mineur, nommé.
3. L'écran qui montre ce que l'appareil a accordé pour la caméra et le micro relève de la porte unique de la clause 460, hors de ce lot.

Serveur, lu le 08.10 par `node scripts/v10/balayage/push-uhr-stellen.mjs staging` (lecture seule) : staging complet et en marche. Sept fonctions sur sept, secret Vault présent, `notification_upsert` refermée, pg_cron et pg_net, tâche `push-uhr` chaque minute, `push-dispatch` v5 servie avec sa porte, trois secrets VAPID, interrupteur levé, dernier tic il y a 10 s, dernier tour réussi il y a 248 s. Zéro appareil inscrit ; 35 avis en 24 h « ohne_abo ». pg_net reste ouvert à PUBLIC, non réparable depuis le projet (`docs/AUTOPILOT/PG-NET-LE-TROU-QUI-NE-SE-REFERME-PAS.md`).

Production : la lecture a été refusée à l'agent par le classifieur. Dernier état connu (mémoire du 02.10) : clés VAPID posées, `push-dispatch` en v3 sans la porte `push_dispatch_tor`, interrupteur bas, aucun appareil.

Ce qui reste à le propriétaire, commande par commande, depuis `C:\Users\wilfr\josan-app` :

1. Lire l'état réel : `node scripts/v10/balayage/push-uhr-stellen.mjs production`
2. Si la ligne « fonction » ne dit pas « porte push_dispatch_tor servie » : `npx supabase functions deploy push-dispatch --project-ref uvtruhrykxkvjutbzkup --no-verify-jwt`
3. Si la fonction `notify` n'est pas à la version du dépôt (elle route `konto:`) : `npx supabase functions deploy notify --project-ref uvtruhrykxkvjutbzkup`
4. Relire (1) ; quand tout est vert sauf l'interrupteur : `node scripts/v10/balayage/push-uhr-stellen.mjs production --anwenden` (pose l'adresse, envoie une sonde, ne lève l'interrupteur que si le pouls revient en 45 s).
5. Sur un téléphone : Profil, BENACHRICHTIGUNGEN, « Benachrichtigungen aktivieren », puis « Testbenachrichtigung senden ». C'est la seule preuve de bout en bout, pour le navigateur comme pour l'application Android installée (TWA, même service worker), et elle n'a pas pu être jouée ici.

## 6. Rouges du socle rencontrés

Rejoués sur `4c06e43cc` seul (worktree détaché), donc antérieurs à ce lot : `n302` ⑨ et `n303` ⑫ cherchaient `<select className="lang-sel ma-lang"` alors que la langue passe par `<JosanWahl>` depuis le lot 459 ; `agenten-widerlegt-r08-kopie-und-kasten-tuer` (six cas) évaluait `copyWeek` sans ses aides du lot E. La coordination les a corrigés en même temps sur le socle (chaîne 7b, `2129b64be` et `0ce413661`) ; à la fusion, ses versions ont été prises, et seule l'ancre `glockeWer` du 477 a été reportée dans `n302`.

## 7. Ce qui reste, nommé

1. 64 émissions sans clé stable, des événements ponctuels soldés par lecture ou quittance ; plafond tenu par le banc.
2. `ln/hooks.js` `notifySakra(e, false)` : branche de refus jamais appelée (le refus passe par `managementRepository.js`, clé `ln-abgelehnt:<key>`). Code mort, sans doublon.
3. La réponse d'un relais va au PROFIL demandeur (`dispo:<profil>`), pas au compte ; deux personnes du même profil la voient toutes deux.
4. En mode `tables`, la liste ne relit pas les champs propres au relais (`von`, `fakten`) : le geste « Antworten » ne s'y offre pas. La maison lit en KV dans les deux mondes.
5. `PushOptIn` : l'erreur de lecture d'état affichée comme « unsupported ».
6. Instrument, trouvé en passant : `src/modules/notifications/repository.js` est rangé à l'index comme non-texte (CRLF mêlé de deux `\r\r\n`), et `nacktAlle` (`scripts/v10/gardes/g8-bildschirm-je-tuer.mjs`) n'ôte pas un commentaire `//` quand la ligne finit par `\r` (`$` sans drapeau `m`). Le vert NOTIFICATION de `notificationsRepository.erinnern` au Gate Sweep vient donc d'un commentaire (l.712). Les octets du fichier ont été gardés tels quels ; l'outil n'a pas été touché.
