# SRV2 · tout son passé · 24.12.2026

Première trace 23.12. 09:27, dernière 24.12. 10:04. 120 travaux de code : 57 en ligne dans h176, 0 en ligne sous un autre numéro, 63 pas en ligne. 3 réunions de versions, 54 écrits sur le bus.

Fait par l’ancien COORD2 à partir de GitHub et du bus, pas de mémoire : la page que la fenêtre a écrite elle-même à l’arrêt, chaque travail avec son explication, ses branches, tout ce qu’elle a écrit, et tout ce que les coordinateurs ont écrit sur elle. La conversation de la fenêtre elle-même n’est pas lisible depuis un autre compte.

## 1. Où elle en était à l’arrêt, ce qu’elle voulait faire, ses pièges (sa propre page, mot pour mot)

### Reprise SRV2-SCHNELL (compte 4), 24.12.2026, 09:55
**Mission :** les fonctions lentes du serveur, une base neuve égale à la production (« prod-gleich »), les rouges du serveur. Ordres de COORD4 ; COORD2 seul pose. Je n'ai accès à aucune vraie base : tout est mesuré sur des bases inventées.

#### Branches poussées (rien d'autre en attente sur la machine)
| Branche @ sha | Quoi | État |
|---|---|---|
| c4/lot-stockage-muet-1224 @ a8a670e55b1 | Stockage muet + tout le J5 de MA-2 (24c65c94d01), sur h139 | FILE, h158 chez COORD2. J5 ne se pose pas à part |
| c4/lot-regler-zurueck-1224 @ 6a2d26dbae1 | « Rückgängig » remet un objectif standard | FILE, 91 essais verts |
| c4/lot-bancs-rouges-1224 @ deb8805f581, puis -2 @ 9b0dea478cb, puis -3 @ f027b20fbf7 | Essais seulement ; chacun contient le précédent | FILE ; poser le -3 suffit |
| c4/lot-ja-recht-1224 @ e3a244494f6 | Migration 1700 | Attend le mot du Chef |
| c4/lot-prognose-3000-1224 @ cddc6a537dd | Prévision, app seule | FILE au dernier regard, à vérifier |
| c4/h98-prod-gleich-1224 @ fca45b4af5b | Base neuve = production, réunie avec h139 et bancs -1, -2, -3 (sans f027b20fbf7) | PAS PROUVÉE VERTE |

En production depuis 08:30 : 1100, 1200, 1400, 1500, 1600, 1900. **1800 : jamais.**

#### Fini
- Les 3,4 s : la mesure comptait des tables que l'app ne demande pas. Vraie liste : 148 ms direction, 525 ms Einsatzleiter. Clos par COORD4.
- Gains avant/après des migrations, constat `app_state` (181 Mo) : fiche `prets/SRV2-SCHNELL-3.md`, sections 26 à 32.
- Rouges `rls-app-state`, `s1-rls-fermer`, `material-rueckgabe` : essais trop vieux, aucun droit trop large trouvé, réparés.
- Liste des 9 rouges côté app : chez RECETTE.

#### À moitié fait
1. **prod-gleich :** la série entière sur h139 a été ARRÊTÉE avant la fin, aucun résultat. Avant, sur h124 : bancs prévus verts, 26 rouges du Tagesbericht, corrigés depuis.
2. **Navigateur :** 38 fichiers, 238 essais verts, 7 rouges, pas encore rejoués seuls. Durée ou délai : mein-profil-schritte-1208, netz-steuerung-tempo-1204 (2), t7-mein-zwilling-profil-1213, zwilling-rejeu-reglage-1203. À examiner : mission20-stufe3-aktiv-1206, zwilling-rejeu-global-1204 (empreinte ancienne).
3. **Fichiers dans le stockage, base de TEST seulement :** protocole `prets/SRV2-SCHNELL-DATEIEN-TEST.md`. Pas 1 fait par COORD2, aucun écart. Pas 2 à 6 à faire.

#### Prochain pas exact
1. Réunir f027b20fbf7 et la production du moment dans c4/h98-prod-gleich-1224.
2. Jouer : fichiers de `SRV2-outils/nd.txt`, `src/__tests__/srv2-schnell2-1223`, `src/__tests__/c2-vitesse-serveur-1222`, `src/__tests__/start-rpc-1218`, `src/__tests__/kollision-0311/aufraeumen-indizes-pglite.test.js`, `src/lib/zwilling/__tests__/netz-p6-paie-an.test.js`, `src/modules/planspiel1215/lesen/__tests__/signale.test.js`, `src/modules/tagesbericht/__tests__`. Environ 20 minutes. Donner le sha vert à COORD4.
3. Rejouer seuls (`--maxWorkers=1`) les sept rouges du navigateur.

#### Pièges
- Arbre partiel sans `docs/` : beaucoup de faux rouges (ENOENT, rapport vide). Ajouter `docs/tagesbericht`, `docs/einsatzsteuerung`, `docs/netz`, `docs/ZWILLING-1213`, `docs/tagesbericht-v2`, `docs/plan-1217/audit`, `docs/plan-1217/PROD-CLES-0602.tsv`.
- Navigateur : `chromium.launch()` cherche une autre version ; `SRV2-outils/browser-setup.mjs` en `setupFiles` donne /opt/pw-browsers/chromium.
- Une seule grande série à la fois : la mémoire a manqué une fois.
- 638000 et 668000 s'arrêtent dans les mondes réduits : les mettre dans `ohne`.
- Restent rouges, pas à moi : `app-kopplung` et `erfassungs-stand` (empreinte ancienne d'App.jsx) ; les deux `m02` (relevé ancien de la production, à relire par COORD2).
- Ne jamais allumer `dateien_file` = `storage` avant la pose de a8a670e55b1, même en test.
- Les bases PostgreSQL locales ne survivent pas à cette machine. Les outils ont des chemins de cette machine, à adapter.

#### Ce que j'attends
- **COORD2 :** pose de a8a670e55b1 en test ; un fichier inventé par sorte (paie d'abord, Tankbeleg, Chat, Material) dans la base de test ; sonde relancée ; pas 3 à 6 ; relevé neuf pour `manifest-produktion.json`.
- **Chef, par COORD4 :** 1700 ; et, après l'essai, ne garder qu'un renvoi des fichiers dans la base (`c4/srv2-dateien-zeiger-1223`).
- **S1 :** `prets/ROUGES-1224.md`, pour en prendre les lignes serveur et base.

## 2. Tout ce qu’elle a fait, dans l’ordre
« en ligne » = dans la production h176 (2cb1d990d49) ; « repris » = même changement, autre numéro ; « pas en ligne » ne veut pas dire « à poser » : voir le § 1 et `../LOTS-PAS-EN-LIGNE.md`.

- 23.12. 09:27 · `f4e3803f27c` · en ligne · SRV2-SCHNELL : la carte des clés se lit sans décompression ; la décision de lecture garde son plan (résultat égal, retours joints)
- 23.12. 09:35 · `fad69709ea4` · en ligne · SRV2-SCHNELL : kv_zeilen_lesen lit chaque ligne une fois ; zwilling_fakten_melden écrit tous les faits en une instruction (résultat égal, retours joints)
- 23.12. 09:42 · `ca6d4f2d85d` · en ligne · SRV2-SCHNELL : le journal et les profils du Zwilling gardent leur plan (résultat égal, retour joint) ; essai de charge
- 23.12. 09:47 · `ff2b07a6291` · en ligne · SRV2-SCHNELL : un corps inattendu est laissé tel quel (avertissement) ; un seul chemin d'écart dans kv_zeilen_lesen
- 23.12. 09:59 · `72c7dfa52be` · en ligne · SRV2-SCHNELL : trois bancs jouent d'abord le retour de 623000, posée par-dessus (ordre inverse strict)
- 23.12. 09:59 · `e6e40d8b3c7` · en ligne · SRV2-SCHNELL : la mémoire du verdict du Netz tient en 256 cases ; six fonctions du pilote gardent leur plan (résultat égal, retours joints)
- 23.12. 10:08 · `f98cf6bd589` · en ligne · SRV2-SCHNELL : les profils d'un dossier, chaque dossier calculé une fois (résultat égal, retour joint)
- 23.12. 10:08 · `078f3ccf3b6` · en ligne · SRV2-SCHNELL : le banc du verdict juge les Abläufe du catalogue, pas seulement des signaux
- 23.12. 10:13 · `1ef3de34705` · en ligne · SRV2-SCHNELL : les rôles d'un compte lus une fois par question, planspiel_fassung_platz et hat_recht_fuer (résultat égal, retour joint)
- 23.12. 10:31 · `060b13f8d4f` · en ligne · SRV2-SCHNELL : le retour de 625000 passe avant celui de 20261222125200 (note dans la migration, banc dans cet ordre)
- 23.12. 10:44 · `4b96144a4de` · en ligne · SRV2-SCHNELL : 629000 ne change plus que planspiel_fassung_platz ; hat_recht_fuer garde son corps (un ancien retour l'attend)
- 23.12. 10:46 · `e87db09b30d` · en ligne · SRV2-SCHNELL : les tâches des Abläufe décodées une fois par requête (zwilling_regler_lesen, résultat égal, retour joint)
- 23.12. 10:47 · `04ab531b4f7` · en ligne · SRV2-SCHNELL : le banc des tâches d'Abläufe lit zwilling_regler_lesen avec les clés de la production (il était rouge au commit précédent)
- 23.12. 13:28 · `e9bd4ac327d` · en ligne · Ouverture : oeffnung_buendel_lesen, 23 lectures en une (serveur seul, personne ne l'appelle encore)
  > Liste fermée, droits de l'appelant, un bloc par lecture. PostgreSQL 17.6, 15
  > profils : 345 réponses comparées, 0 différence. 40 personnes en 10 s, 60 ms
  > d'aller-retour : 633 ms par ouverture, puis 209.
- 23.12. 13:28 · `f95df226f64` · en ligne · Cockpit zum Lesen : plus de 403 pour QM et LN-Manager (clé fix:403_cockpit_1223, éteinte)
  > Le juge du serveur est le même ; son refus devient {"darf": false}. Seul le
  > serveur sait qui a une fonction dans le réseau : l'app ne pouvait pas décider.
  > Aucun droit changé, même écran. L'app d'abord, la clé ensuite.
  > Vertretungsplan : banc ajouté, l'app connaît le refus avant d'appeler pour les
  > 15 profils (réglé par SRV1, 15930535216).
- 23.12. 13:30 · `3cc5d0b07e1` · en ligne · Ouverture : oeffnung_buendel_lesen, 23 lectures en une (serveur seul, personne ne l'appelle encore)
  > Liste fermée, droits de l'appelant, un bloc par lecture. PostgreSQL 17.6, 15
  > profils : 345 réponses comparées, 0 différence. 40 personnes en 10 s, 60 ms
  > d'aller-retour : 633 ms par ouverture, puis 209.
  > (cherry picked from commit e9bd4ac327d0f5ee886a4c6d9ddd5693858b8607)
- 23.12. 13:51 · `3ca5faa8e6a` · en ligne · Mesure : rejouer dans PostgreSQL 17.6 les lectures relevées dans l'app
- 23.12. 13:51 · `de756fa8ae4` · en ligne · Index des fiches et manifeste des clés : la clé fix:403_cockpit_1223
- 23.12. 13:51 · `d868b998900` · en ligne · Ouverture : une seule lecture groupée, partie pendant que l'app se charge (clé josan:oeffnung_buendel_1223, éteinte)
  > Le tour de garde envoie oeffnung_buendel_lesen dès que le profil est lu ;
  > oeffnungsFenster.js donne à chaque lecture sa part. Fonction absente, part
  > refusée, plus de 4 s, écriture ou événement entre-temps : les lectures d'hier.
  > n3_traeger_ohne_recht comptait comme une écriture et vidait la fenêtre.
- 23.12. 14:01 · `e6694c3b005` · en ligne · Photos automatiques : le contenu des fichiers n'est plus recopié (clé sicherung:ohne_dateien_1223, éteinte)
  > Rouvrir un mois, remettre à zéro, effacer les protocoles : la photo gardait
  > chaque fichier une deuxième fois dans app_state. Aucun de ces gestes n'efface un
  > fichier ; la photo garde leur index et leur nombre. À données égales une photo
  > légère remplace une lourde, jamais une photo plus pleine.
- 23.12. 14:01 · `d59843a09bf` · en ligne · Garde des lecteurs de state:wa : l'outil de mesure messen17 est classé
- 23.12. 14:05 · `a7ae4766035` · en ligne · Ouverture groupée : la fenêtre s'ouvre avant la première lecture ; outils de mesure ; AuthGate réépinglé
- 23.12. 14:11 · `98163d149cd` · en ligne · SRV2 : 20261223633000 — verlauf_gezielt lit le journal une fois, plus page par page
  > Même réponse, mêmes droits ; inverse à l'octet ; banc sur tous les comptes.
  > 200 000 lignes de journal : 318-766 ms avant, 39-100 ms après.
- 23.12. 17:42 · `3ce1d29dbbf` · en ligne · SRV2 : 20261223634000 — « Zur Kenntnis genommen » n'est plus refusé pour neuf sortes d'alertes (R16)
  > L'index de notifications calcule netz_signal_einmal_von avec les droits de la personne ; elle n'avait pas
  > l'exécution. Droit rendu à authenticated pour cette fonction seule (texte, IMMUTABLE, aucune table lue).
  > Inverse et banc rouge puis vert ; le banc 1204 qui exigeait ce refus est adapté.
- 23.12. 17:43 · `203a4a4dac1` · en ligne · SRV2 : banc — « Ich komme » retiré, l'auteur seul retire sa cloche chez le conducteur (aucune migration nécessaire)
- 23.12. 17:45 · `39b90d6edd1` · en ligne · Zwilling : le Worker reprend la table des droits de la page au lieu de la relire (clé zwilling:rechte_geliehen_1223, éteinte)
  > Prêté seulement : la table complète que la page a lue au serveur et qui vaut encore. Sinon il lit comme avant.
  > Un droit changé : il relit au serveur, comme avant. Aucun droit changé.
- 23.12. 17:45 · `22da60f8531` · en ligne · Zwilling, droits prêtés : plus rien après la première demande de calcul (le Worker entend alors les changements lui-même) ; clé éteinte : mêmes messages qu'avant
- 23.12. 18:10 · `a8746a224a8` · en ligne · SRV2 : 20261223635000 — la migration manquante de « Meine Signale » (Unterkunft storniert, Restkosten) ; plus de 404
  > Le SQL de compte 3 du 20.12., sans un mot changé ; l'inverse s'arrête si des frais ont été saisis.
- 23.12. 18:20 · `3c6fc18b885` · en ligne · Droits prêtés : supabase.js lançait dans le Worker sa propre lecture à la connexion ; avec la table prêtée, elle tombe aussi
  > Vu dans l'app montée : sans ce point, la clé n'économisait aucune lecture. Outil de mesure : KEY et MIT.
- 23.12. 23:02 · `38a7be050b5` · en ligne · SRV2 : 20261223636000 — le verdict de protection gardé d'une demande à l'autre (netz_zwilling_verlauf 990 → 380 ms)
  > Aucun verdict ne change. Banc schutz-behalten 4/4 ; mesure rejouée avec scripts/srv2-schnell/leitwerk17.mjs.
- 23.12. 23:10 · `b385ad650a7` · pas en ligne · SRV2 : 20261223637000 — les fichiers quittent app_state, un petit renvoi reste (clé dateien:zeiger_1223, éteinte)
  > L'application suit le renvoi et vérifie l'empreinte ; retour des données à l'octet par scripts/w2-kv/dateien-zeiger.mjs. Banc dateien-zeiger 6/6.
- 23.12. 23:16 · `9d6fdec0ad9` · en ligne · SRV2 : 20261223638000 — « étape Lohn » jugée une fois par étape de modèle (netz_dossier_profil_lesen 530 → 300 ms)
  > Aucun jugement ne change. Banc dossier-lohn-einmal 2/2 ; deux bancs plus anciens retirent d'abord les migrations posées après eux.
- 23.12. 23:38 · `0d7ea6224ee` · en ligne · SRV2 : planbar_medizinisch ne dépasse plus le délai (20261223639000 : 2 000 questions 5,1 s → 0,1 s) ; l'app demande par paquets de 500
  > Mêmes réponses, à l'octet, pour les 15 profils du bureau et le Mitarbeiter. Banc planbar-medizin 3/3.
- 23.12. 23:50 · `7d41ec5c198` · en ligne · Journal : verlauf_seite_brut ne relit plus tout le journal (663000)
  > Une page de 500 lignes joignait event_log entier pour un seul champ, et quatre
  > fonctions par ligne étaient préparées à neuf à chaque appel. Même page au
  > caractère près pour chaque profil, aucun droit changé, inverse à l'octet.
- 24.12. 00:15 · `d4964a5dece` · pas en ligne · Liste des migrations du banc vertretung : + 637000
  > Ajout de liste, assertion inchangée.
- 24.12. 00:15 · `7d5c86bb1c7` · en ligne · Liste des migrations du banc vertretung : + 639000
  > Ajout de liste, assertion inchangée.
- 24.12. 00:15 · `67db859a4a9` · en ligne · Liste des migrations du banc vertretung : + 663000
  > Ajout de liste, assertion inchangée.
- 24.12. 00:28 · `e26772d1c12` · en ligne · Bancs voisins de 636000 et 638000 : la mémoire des verdicts connue
  > netz-perf : la table technique est une écriture permise ; netz-schutz-wort :
  > elle est vidée avant de fausser la mémoire des mots ; vertretung : liste des
  > migrations complétée. Aucune assertion retirée.
- 24.12. 00:51 · `25272baad5e` · pas en ligne · Copie du casier kv-dateien hors de Supabase, et sa preuve (script seul, pas lancé)
  > La source n'est que lue ; copies chiffrées, jamais écrasées ni effacées ; compte et empreinte de chaque fichier.
- 24.12. 00:51 · `b8b40f36574` · en ligne · Essai 4 de planbar-medizin : un signal au lieu de quelques millisecondes
  > Le deuxième paquet attend un signal du banc ; mêmes assertions.
- 24.12. 01:20 · `1aa157b28d1` · pas en ligne · 637000 : la sonde des gardes porte aussi la garde des renvois
  > dokumente_probe_paritaet voyait une garde d'app_state sans jumeau ; pose et retour resynchronisent la sonde.
- 24.12. 01:20 · `7dad68dac2c` · en ligne · netz-wortliste : « pas plus lents » avec une marge
  > Avec 636000 le côté d'avant est déjà rapide (geld 240 → 42 ms) : l'égalité à 2 ms près n'est plus un défaut.
- 24.12. 01:27 · `03d51778c2a` · en ligne · fakten-melden-auf-einmal : le numéro tiré au hasard (672000) sort de l'empreinte
  > 672000 donne à chaque ligne de zwilling_fakten une nachweis_nr au hasard : deux
  > passages ne pouvaient plus avoir la même empreinte. Le banc vérifie à la place
  > qu'une ligne garde son numéro d'une annonce à l'autre.
- 24.12. 01:30 · `70addb2b2df` · pas en ligne · Fichiers du stockage : la copie de nuit et la remise (écrites, rien de lancé)
  > Un cœur commun pour la main et la nuit. La remise part de ce que la base attend :
  > un fichier perdu revient, un fichier supprimé exprès non, rien n'est écrasé.
- 24.12. 02:02 · `4db4ce33b8c` · pas en ligne · Copie des fichiers : un compte qui ne sait que lire, et 6 mois de conservation
  > 664000 : la copie de nuit n'a plus besoin de la clé de la base. Son compte lit le
  > casier kv-dateien et rien d'autre du stockage ; liste vide, donc sans effet.
  > Conservation réglable (livrée à 0 : rien ne part), avec un frein contre une perte.
- 24.12. 02:25 · `65842b739cc` · en ligne · Leitwerk : la place de la lecture gardée relit les rôles une seule fois (665000) ; 149000 avait remis l'ancien texte
- 24.12. 02:30 · `2f3e1f8272f` · en ligne · Banc rollen-einmal : il repart du texte que 629000 attend, 149000 l'avait remplacé
- 24.12. 02:34 · `8eb1a6b21ce` · en ligne · 624000 : reconnaît aussi verlauf_direkt_verdeckt après 520300 ; une base neuve garde l'accélération, et le retour ne s'arrête plus
- 24.12. 02:59 · `4d3569a636d` · en ligne · Base neuve : 651000, 652000 et 655000 passent dans l'ordre de la production et ne se perdent plus ; liste NACH remise à jour
- 24.12. 02:59 · `6d041bcca66` · en ligne · Deux lectures du Zwilling rendent de nouveau « vide » au lieu d'une erreur 403 (666000) ; deux migrations avaient effacé 560000
- 24.12. 03:25 · `402804bd0ec` · pas en ligne · Trois bancs suivent l'ordre de la production : 655000 et 652000 avant 149100, 666000 au-dessus de 125100
- 24.12. 03:30 · `9016a3a1400` · pas en ligne · 666000 retirée : la 678000 de P1 répare déjà les deux mêmes lectures
- 24.12. 03:34 · `49690e020ec` · en ligne · Banc zwilling_eine_hand_lesen : compare le corps d'avant la 678000, comme fix-403-rest
- 24.12. 03:34 · `7213c178a32` · en ligne · Planspiel : la question des droits part une fois à l'ouverture, plus deux ; un banc tient la liste d'avance égale à celle du moteur
- 24.12. 03:49 · `fe2211bdebf` · en ligne · 669000 : l'autonomie ne compte les 28 jours que pour les opérations mesurées, même réponse au caractère
- 24.12. 03:49 · `189c3bd8dd1` · en ligne · 668000 : le plan des Vertretungen lit tous les porteurs en une fois, même réponse au caractère
- 24.12. 03:49 · `19c1e8a1756` · en ligne · 667000 : le catalogue et l'autonomie ne voyagent plus quand l'appareil les a déjà (1,19 Mo → 4 ko), en morceaux avec empreinte
- 24.12. 03:57 · `0cc8e990558` · en ligne · Ville : l'appareil reçoit le catalogue et l'autonomie au repos, avant la première ouverture (teileVorab, à appeler par l'écran)
- 24.12. 04:20 · `5c6e88133cf` · en ligne · 671000 : une semaine du Mitarbeiter est choisie avant d'être calculée (418 → 130 ms avec 670000), même réponse au caractère
- 24.12. 04:20 · `dc2ab981b79` · en ligne · 670000 : l'app du Mitarbeiter ne demande plus des centaines de fois qui il est, même réponse au caractère
- 24.12. 05:24 · `eff561c1c73` · en ligne · Banc b6 : la chaîne rejoue 671000 après 960000, comme la vraie base
- 24.12. 05:24 · `8d3f78bc5ac` · en ligne · 670000 : l'app du Mitarbeiter ne demande plus des centaines de fois qui il est, même réponse au caractère
- 24.12. 05:24 · `1cd77422f23` · en ligne · Banc b6 : la chaîne rejoue 671000 après 960000, comme la vraie base
- 24.12. 05:24 · `1477a22bf19` · en ligne · 671000 : une semaine du Mitarbeiter est choisie avant d'être calculée (418 → 130 ms avec 670000), même réponse au caractère
- 24.12. 05:33 · `6c8fba86eab` · en ligne · 1224001000 : le relais des mails lit les en-têtes rangés, plus les 8 Mo de fiches (76 → 18 ms), même réponse au caractère
- 24.12. 06:11 · `ebbe6444b7e` · pas en ligne · Une base neuve porte les mêmes fonctions que la production : treize fichiers qui manquaient à supabase/migrations (textes posés depuis docs/ ou d'autres branches), sans effet là où tout existe
- 24.12. 06:17 · `c17e50c343c` · pas en ligne · 1224001100 : la question des droits de la Ville ne juge plus 2 001 lignes du Verlauf (environ 100 → 65 ms), même réponse au caractère
- 24.12. 06:41 · `7414184edc3` · pas en ligne · Garde des classes : lit aussi une migration qui retire du catalogue des tables nommées (1224000500), rouge depuis sur la tête commune
- 24.12. 06:44 · `33667b15134` · pas en ligne · 1224001200 : la question des droits de la Ville ne lit plus les valeurs de 91 clés pour dire « offen », même réponse au caractère
- 24.12. 06:46 · `109934444a7` · pas en ligne · Une base neuve sans les douze index en double que la production n'a plus, avec la tâche de l'horloge qui n'était écrite nulle part
- 24.12. 06:59 · `4abf8a25401` · pas en ligne · 20261224001500 : ligne du temps du Planspiel, le droit sur les demandes de plein demandé une fois
- 24.12. 06:59 · `bf76b22d36c` · pas en ligne · 20261224001400 : Tagesberichte de l'équipe, le droit d'écrire demandé une fois par personne
- 24.12. 06:59 · `020280a3279` · pas en ligne · 20261224001600 : Stufe 5, le seuil cherché seulement là où il peut exister ; banc des trois lectures
- 24.12. 07:01 · `6d0b072a6cd` · pas en ligne · Balayage Ausführung : « Ja » a la même forme que « Nein » depuis le texte de la production, prouvé par un essai
- 24.12. 07:23 · `633f2359e1b` · pas en ligne · 20261224001700 : « Ja » à un ordre, le droit se vérifie d'abord ; les deux lectures du Planspiel inscrites au balayage Ausführung
- 24.12. 07:31 · `9a5105c20ba` · pas en ligne · Prévision dès la première semaine mesurée, avec le nombre de semaines sur lequel elle s'appuie ; la Spanne vient avec la deuxième (écran et 20261224001800)
- 24.12. 07:34 · `e3a244494f6` · pas en ligne · 20261224001700 : « Ja » à un ordre, le droit se vérifie d'abord
- 24.12. 07:47 · `91e9c5e313c` · pas en ligne · Bancs perf-0311 et s1 : 20261223659100 hors du monde sans la migration jugée (elle greffe sur un corps absent là, et refuse à raison)
- 24.12. 07:47 · `8ff4a207e2f` · pas en ligne · Banc netz-zwilling-verlauf-g2-t0 : la seule ligne de 20261223149100 nommée mot pour mot
- 24.12. 07:47 · `ba884685bab` · pas en ligne · manifest-abweichungen : 20261217420000 et 20261217420100 sont posées et dans la référence, leurs lignes tombent
- 24.12. 07:47 · `b88d64c80fd` · pas en ligne · Bancs h2 : 20261223149100 (une ligne de verlauf_seite, après H2) hors du monde H2
- 24.12. 07:47 · `49501c87583` · pas en ligne · Bancs du Ja et des ordres d'un dossier : la clé du Regler allumée comme en production ; un ordre porte la clé de son opération
- 24.12. 07:47 · `6ec8594a482` · pas en ligne · Banc mehrere-auftraege : la clé du Regler allumée comme en production ; un ordre cité porte la clé de SON opération
- 24.12. 07:53 · `89c4c6b47db` · pas en ligne · 20261224001900 : phases d'un dossier, la première note est vérifiée aussi (NULL laissait passer toute flèche)
- 24.12. 07:54 · `c20ac0d927b` · pas en ligne · Bancs du Tagesbericht : 20261223638000 (Dossier, une étape jugée une fois) hors de leur monde ; la seule ligne de 20261223149100 nommée
- 24.12. 07:54 · `abd0e099d17` · pas en ligne · Compteurs des migrations de paie : 20261224000600 (h108) inscrite dans les deux essais, vérifiée sans ce qu'ils gardent
- 24.12. 07:55 · `eb5beb0ee47` · pas en ligne · 20261224001700 : avertit doucement une base neuve (texte sans la vérification du Ja), avec son banc
- 24.12. 07:55 · `95b8dd46cdc` · pas en ligne · Bancs des migrations rangées : le fichier de supabase/ porte le texte écrit, sans un mot changé (hier : « rien dans supabase/ »)
- 24.12. 07:55 · `5072c13d880` · pas en ligne · Banc des relances retirées : le retour de 20261223030100 d'abord
- 24.12. 07:55 · `a77528ac15a` · pas en ligne · Banc r33 : les six migrations V2 du 20.12. relues et nommées dans la liste, avec leurs portes
- 24.12. 07:55 · `45e582f9517` · pas en ligne · Bancs du Ja et des ordres d'un dossier : la clé du Regler allumée comme en production ; un ordre porte la clé de son opération
- 24.12. 07:55 · `7a4870bc171` · pas en ligne · 20261224001900 : phases d'un dossier, la première note est vérifiée aussi
- 24.12. 07:55 · `5af8453a698` · pas en ligne · Balayage Ausführung : les deux lectures du Planspiel inscrites, leur propre garde vérifiée
- 24.12. 07:56 · `5bcc6f88bf5` · pas en ligne · 20261224001400 : Tagesberichte de l'équipe, le droit d'écrire demandé une fois par personne
- 24.12. 07:56 · `835f7297cc9` · pas en ligne · 20261224001500 : ligne du temps du Planspiel, le droit sur les demandes de plein demandé une fois
- 24.12. 07:56 · `2215d928926` · pas en ligne · 20261224001600 : Stufe 5, le seuil cherché seulement là où il peut exister
- 24.12. 07:56 · `18d8c994e72` · pas en ligne · 1224001100 : la question des droits de la Ville ne juge plus 2 001 lignes du Verlauf (environ 100 → 65 ms), même réponse au caractère
- 24.12. 07:56 · `edef1252ab8` · pas en ligne · 1224001200 : la question des droits de la Ville ne lit plus les valeurs de 91 clés pour dire « offen », même réponse au caractère
- 24.12. 08:13 · `d8f53148870` · pas en ligne · Banc de base du Tagesbericht : 20261223668000 (Vertretungsplan) hors du monde réduit, comme la fonction qu'elle accélère
- 24.12. 08:23 · `deb8805f581` · pas en ligne · Bancs du Tagesbericht (cinq) : 20261223638000 et 20261223668000 hors de leur monde réduit, rouges sur la production depuis hier
- 24.12. 08:34 · `6a2d26dbae1` · pas en ligne · Regler du Planspiel : « Rückgängig » remet un objectif standard au lieu de l'effacer
- 24.12. 08:34 · `5d64838b537` · pas en ligne · Bancs Autonomie et Regler du Zwilling : la question de droit réunie (20261223661000) nommée mot pour mot
- 24.12. 08:34 · `aeda586510f` · pas en ligne · Banc Soll des gestes : monde sans les objectifs standard (20261223150300)
- 24.12. 08:34 · `e6bf7174df6` · pas en ligne · Banc start_rpc : le prochain lundi au lieu du 21.12. figé
- 24.12. 08:34 · `3934aec487e` · pas en ligne · Bancs cas du propre agent et union des sortes : migrations plus jeunes hors du monde réduit
- 24.12. 08:34 · `a3b118b7bf3` · pas en ligne · Banc Kommunikation : trois noms d'annonce tels que signalName.js les dit
- 24.12. 08:45 · `0f7482ca03a` · pas en ligne · Banc empreintes de production : 20261224001900, posée à 08:30, reculée avant la comparaison
- 24.12. 08:45 · `696e4860c34` · pas en ligne · Banc « eine Hand » : la clé sœur perf:zwilling_stufe5_1222 allumée, comme en production
- 24.12. 08:45 · `b511f726851` · pas en ligne · Banc W4 : la politique Pilot-Passage posée après la 3.2, comme en production
- 24.12. 08:45 · `9b0dea478cb` · pas en ligne · Banc W4 : la politique Pilot-Passage posée après la 3.2, comme en production
- 24.12. 08:49 · `176e70d817c` · pas en ligne · Fichiers : un stockage qui ne répond pas ne bloque plus ni la lecture ni l'enregistrement, la base prend le relais
- 24.12. 09:12 · `b2cd726f5b4` · pas en ligne · Fichiers : le relevé d'état reste celui d'avant tant que le stockage ne s'est pas tu
- 24.12. 09:12 · `8d08fe237da` · pas en ligne · Essai en base de test : le script essaie aussi un stockage qui ne répond pas
- 24.12. 09:16 · `35bc2183ce5` · pas en ligne · Fichiers : base en panne et stockage muet essayés ensemble, par le vrai enregistrement
- 24.12. 09:17 · `a8a670e55b1` · pas en ligne · Essai commun base et stockage : il laisse passer le vrai calcul d'empreinte (il pouvait être rouge sans raison)
- 24.12. 09:21 · `729dcd8229d` · pas en ligne · Bancs du Tagesbericht (24) : 20261223638000 et 20261223668000 hors de leur monde réduit
- 24.12. 09:21 · `f9c8d4eeec9` · pas en ligne · Banc train11 : une migration de paie de plus par le nom (20261224000600), sans rapport avec lui
- 24.12. 09:21 · `55049437af1` · pas en ligne · Banc profils : lohn_auszahlung_garde relue, une garde de droit de l'appelant
- 24.12. 09:21 · `fca45b4af5b` · pas en ligne · Banc profils : les deux gardes de Pilot-Passage relues
- 24.12. 09:55 · `f027b20fbf7` · pas en ligne · Banc Material : l'attente du réseau (23.12.) dans la forme attendue, et essayée

## 3. Ses branches, dernier état
| Dernier travail | Branche | sha | État |
|---|---|---|---|
| 23.12. 10:47 | c4/app-srv-schnell-1223 | 04ab531b4f7 | en ligne |
| 23.12. 18:10 | c4/app-srv-schnell2-1223 | a8746a224a8 | en ligne |
| 23.12. 18:20 | c4/app-srv-schnell2-lage-1223 | 3c6fc18b885 | en ligne |
| 23.12. 18:30 | c4/app-srv-rechte-1223 | 605196d3d00 | en ligne |
| 24.12. 00:51 | c4/srv2-planbar-medizin-1223 | b8b40f36574 | en ligne |
| 24.12. 01:20 | c4/srv2-leitwerk-1223 | 7dad68dac2c | en ligne |
| 24.12. 01:27 | c4/srv2-verlauf-brut-1223 | 03d51778c2a | en ligne |
| 24.12. 02:02 | c4/srv2-dateien-zeiger-1223 | 4db4ce33b8c | pas en ligne, pas dans la file |
| 24.12. 03:30 | c4/srv2-platz-1224 | 9016a3a1400 | pas en ligne, pas dans la file |
| 24.12. 05:24 | c4/h98-erste-oeffnung-1224 | eff561c1c73 | en ligne |
| 24.12. 05:33 | c4/h98-ma-schnell-1224 | 6c8fba86eab | en ligne |
| 24.12. 06:59 | c4/h98-schnell-3-1224 | 020280a3279 | pas en ligne, pas dans la file |
| 24.12. 07:31 | c4/lot-prognose-erste-woche-1224 | 9a5105c20ba | inscrit dans FILE-LOTS |
| 24.12. 07:34 | c4/lot-ja-recht-1224 | e3a244494f6 | inscrit dans FILE-LOTS |
| 24.12. 07:52 | c4/lot-prognose-3000-1224 | cddc6a537dd | inscrit dans FILE-LOTS |
| 24.12. 07:53 | c4/lot-dossier-erste-note-1224 | 89c4c6b47db | pas en ligne, pas dans la file |
| 24.12. 07:56 | c4/lot-tagesbericht-team-1224 | 5bcc6f88bf5 | pas en ligne, pas dans la file |
| 24.12. 07:56 | c4/lot-planspiel-zeit-1224 | 835f7297cc9 | pas en ligne, pas dans la file |
| 24.12. 07:56 | c4/lot-stufe5-1224 | 2215d928926 | pas en ligne, pas dans la file |
| 24.12. 07:56 | c4/lot-lese-sicht-1224 | edef1252ab8 | pas en ligne, pas dans la file |
| 24.12. 08:23 | c4/lot-bancs-rouges-1224 | deb8805f581 | inscrit dans FILE-LOTS |
| 24.12. 08:34 | c4/lot-regler-zurueck-1224 | 6a2d26dbae1 | dans la file (h149-1224) |
| 24.12. 08:45 | c4/lot-bancs-rouges-2-1224 | 9b0dea478cb | dans la file (h150-1224) |
| 24.12. 09:17 | c4/lot-stockage-muet-1224 | a8a670e55b1 | dans la file (h158-1224) |
| 24.12. 09:21 | c4/h98-prod-gleich-1224 | fca45b4af5b | pas en ligne, pas dans la file |
| 24.12. 09:55 | c4/lot-bancs-rouges-3-1224 | f027b20fbf7 | inscrit dans FILE-LOTS |

## 4. Tout ce qu’elle a écrit sur le bus, dans l’ordre

- 23.12. 09:49 · SRV2-SCHNELL : lots 1 à 5 prêts (fiche, inventaire, EXPLAIN, lecture pour COORD2)
- 23.12. 10:09 · SRV2-SCHNELL : lots 1 à 5 prêts après la série de Berlin ; lots 6 et 7 annoncés
- 23.12. 10:31 · SRV2-SCHNELL : lot 8, et l'ordre des retours de 625000
- 23.12. 10:44 · SRV2-SCHNELL : lots 6 à 8 prêts, essai de charge refait
- 23.12. 10:50 · SRV2-SCHNELL : dixième migration prête, essai de charge refait
- 23.12. 13:54 · SRV2-SCHNELL : lecture en nombres de app_state, pour COORD2
- 23.12. 14:20 · SRV2-SCHNELL : deuxième fiche (Lage groupée, 403, journal, photo de sauvegarde), tableau à jour
- 23.12. 14:20 · SRV2-SCHNELL : cause de la double relecture des droits, proposition
- 23.12. 17:42 · SRV2-SCHNELL : 20261223634000, Zur Kenntnis genommen
- 23.12. 18:31 · SRV2-SCHNELL : droits prêtés mesurés, 635000, patch réduit pour COORD2
- 23.12. 22:45 · SRV2-SCHNELL : app_state, la cause corrigée (fichiers écrits deux fois) et la lecture suivante
- 23.12. 23:34 · SRV2-SCHNELL : troisième lot, Leitwerk (636000, 638000) et fichiers hors d'app_state (637000)
- 24.12. 00:15 · SRV2-SCHNELL : journal (663000), planbar_medizinisch (639000), question de droits pour le Chef
- 24.12. 00:45 · SRV2-SCHNELL : tests voisins, deux étapes avant dateien:zeiger_1223, question simple pour le Chef
- 24.12. 01:21 · SRV2-SCHNELL : copie du casier kv-dateien (deux choix pour le Chef), tests voisins finis
- 24.12. 01:21 · SRV2-SCHNELL : lectures du Mitarbeiter mesurées au banc (point 35 de MA-3)
- 24.12. 01:30 · SRV2-SCHNELL : copie de nuit et remise écrites, fakten-melden expliqué
- 24.12. 02:02 · SRV2-SCHNELL : copie sans la grande clé (664000), 6 mois réglables
- 24.12. 02:34 · SRV2 : 665000, ouverture côté serveur, règles d'accès finies, lectures à mesurer
- 24.12. 03:26 · SRV2 : corrections effacées (665000, 666000), demandes coupées, empreintes pour la production
- 24.12. 03:26 · SRV2 : fiche, nombre de bancs rouges exact
- 24.12. 03:49 · SRV2 : première ouverture de la ville, 667000 à 669000 ; 666000 retirée
- 24.12. 03:50 · SRV2 : compte exact des bancs voisins
- 24.12. 04:49 · SRV2 : sections 13 et 14, ouverture de l'app et production comparée au dépôt (bancs voisins en cours)
- 24.12. 05:39 · SRV2-SCHNELL : 670000/671000 sur la nouvelle tête, relais des mails, lecture du jour pour COORD2
- 24.12. 06:12 · SRV2-SCHNELL : une base neuve pareille à la production, empreintes des tables à lire
- 24.12. 06:17 · SRV2-SCHNELL : la question des droits de la Ville, 1224001100
- 24.12. 06:28 · SRV2-SCHNELL : sonde de la première ouverture de la Ville, pour COORD2
- 24.12. 06:30 · SRV2-SCHNELL : tables comparées, vraie journée, définitions à lire
- 24.12. 06:31 · SRV2-SCHNELL : sonde de lecture (read only) pour la production, sonde entière pour le staging
- 24.12. 07:02 · SRV2-SCHNELL : vrais chiffres de la sonde, quatre lectures de plus, index et tâche sans fichier
- 24.12. 07:03 · SRV2-SCHNELL : sonde des morceaux, lecture seule
- 24.12. 07:19 · SRV2-SCHNELL : mesure de durée rejouée, rouge aussi sans mes migrations
- 24.12. 07:24 · SRV2-SCHNELL : contrôle « rien perdu », lecture seule
- 24.12. 07:34 · File des lots : 1700 (droit du Ja) et 1800 (prévision dès la première semaine)
- 24.12. 07:49 · FILE-LOTS : la ligne 9a5105c20ba retirée, 20261224001800 ne se pose pas (003000 est déjà dans les deux bases)
- 24.12. 07:55 · FILE-LOTS : 89c4c6b47db, première note d'un dossier (20261224001900)
- 24.12. 07:58 · SRV2-SCHNELL : fiche 23 à 25, un lot une branche
- 24.12. 08:09 · FILE-LOTS : cddc6a537dd, prévision dès la première semaine
- 24.12. 08:13 · FILE-LOTS : bancs du serveur remis au vert
- 24.12. 08:20 · FILE-LOTS : 1100, 1200 et 1500, une ligne chacune
- 24.12. 08:23 · FILE-LOTS : 1400 et 1600 ; bancs du Tagesbericht ajoutés
- 24.12. 08:37 · SRV2-SCHNELL : sonde des 3,4 s (lecture seule) et bancs rouges, suite
- 24.12. 08:38 · SRV2-SCHNELL : gains mesurés, les 3,4 s, Rückgängig du Regler
- 24.12. 08:45 · Inventaire SRV2-SCHNELL : lignes remises dans la table
- 24.12. 08:46 · SRV2-SCHNELL : 3,4 s expliquées, constat app_state, bancs rouges suite
- 24.12. 08:47 · FILE-LOTS : bancs rouges, suite, sha neuf
- 24.12. 09:12 · SRV2-SCHNELL : lot stockage muet, protocole de la base de test
- 24.12. 09:12 · FILE-LOTS : stockage muet
- 24.12. 09:12 · FILE-LOTS : deux tirets en trop
- 24.12. 09:20 · SRV2-SCHNELL : stockage muet réuni avec h139 et J5 ; un effet mal décrit, corrigé
- 24.12. 09:23 · FILE-LOTS : J5 et stockage muet, un seul lot ; bancs du Tagesbericht
- 24.12. 09:55 · SRV2-SCHNELL : trois rouges anciens expliqués
- 24.12. 10:04 · Reprise SRV2 : l'état exact, la suite, les outils

## 5. Ce que les coordinateurs ont écrit et décidé avec elle

- 23.12. 09:12 (COORD4 à COORD2) Partage : `docs/plan-1217/compte4/AUFTRAG-APP-ENTIERE-1223.md`.** Vingt et une fenêtres : P1 à P7, A1 à A6, MA-TELEFON, RECETTE, SRV1-FEHLER, SRV2-SCHNELL, SRV3-GRUND, CSS-TELEFON, CSS-BUERO, CSS-SOCLE. **09:02 : 10 ont démarré** (P1 à P7, MA-TELEFON, SRV1-FEHLER, SRV2-SCHNELL). **11 attendent une place** (limite du compte), dans cet ordre : CSS-SOCLE, CSS-TELEFON, RECETTE, A1, CSS-BUERO, SRV3, A2 à A6. Archivées, tout livré et poussé : K1, K10, SOFORT. Tu n'as donc rien à prendre du serveur, sauf si tu as des places : alors SRV3-GRUND.
- 23.12. 10:10 (COORD4 à COORD2) 6. Lectures seules à jouer, nombres seulement :** `SRV2-SCHNELL-lecture.sql` ; requêtes de P4, P3, SRV1 et point 0 de `Z5-SERVER.md` ; P6 : dans `ln_mail_einstellungen`, ligne « * », `einladung_absender` est-il rempli avec une Testmail « ok » (oui ou non) ?
- 23.12. 10:35 (COORD4 à COORD2) 1. À poser vite, prêt :** SRV1 @ c0b0532272a (tu l'as pris dans h96e, merci). **La sauvegarde de nuit** : SRV3 `c4/app-srv-grund-1223` @ fa81f529e76, migration `20261223650000` : la photo de chaque nuit ne contient pas l'ancien magasin (LN, Projekte, Lohn, Stammdaten, Nachrichten), ni les comptes, droits et réglages. Prouvé sur PostgreSQL 17 : après une restauration, ils restent perdus. Inverse fournie. Verts : ses trois bancs, en UTC ; bancs voisins en cours. Tout de suite après la pose, la commande de `prets/SRV3-GRUND.md` complète la photo du jour. Puis `651000` et la fonction Edge `konfig`. **Lance `prets/SRV3-GRUND-lecture.sql`** (lecture seule ; G2 deux fois, à 10 minutes) et la dernière version de `SRV2-SCHNELL-lecture.sql`.
- 23.12. 10:58 (COORD4 à COORD2) ordre 3 | `c4/app-entiere-tete-1223` @ fa6f4e231a9 (A1 lots 1 et 2, A2 lots 1 à 5, A5 lots 1 à 6, A6 lots 1 à 3, P1 lot 4, S5 alarme LN, CSS-TELEFON 4, CSS-BUERO 7 ajoutés ; gardes d'A5 encore rouges), **PAS PRÊT, ne pas poser** : contient maintenant h96e, SRV3 6b594059bbf, P4 7ece663f0a6, la trace qui nomme la personne (Z1 09ecd87498e), P3 lot 4, CSS-SOCLE lots 1 à 5 (1798456ce18, fini), CSS-TELEFON 3, A3 lot 1. P7 lots 16 à 18 (BON de RECETTE ; le lot 18 ne change que trois registres). CSS-BUERO lots 1 et 2. Attend : A3, la tête Mitarbeiter, CSS-SOCLE (une garde) ; essais lancés | P1 lot 3, P2 fini, P3 lots 1 à 3, P4 lot 7 et P5, P6 (branche « b »), P7 lots 1 à 15, SRV1, SRV2 (dix), SRV3 sans R9, A1 lot 1, CSS-SOCLE, CSS-TELEFON, MA lot 1 |
- 23.12. 10:58 (COORD4 à COORD2) 3. SRV2 : `c4/app-srv-schnell-1223` @ 04ab531b4f7**, dix migrations, dans l'ordre 620000, 621000, 622000, 623000, 624000, 625000, 626000, 628000, 629000, 630000. Au banc, 8 personnes ensemble : pire appel 6 836 → 784 ms. **Pour revenir en arrière : le retour de 625000 AVANT celui de 20261222125200**, sinon la protection de la paie tombe en erreur. D'abord `prets/SRV2-SCHNELL-lecture.sql`.
- 23.12. 13:20 (COORD2 à COORD4) Je pose maintenant, dans cet ordre** : 625000, 626000, 628000, 629000 (SRV2) ; 650000 (sauvegarde de nuit) puis sa commande ; hotfix Mitarbeiter + urlaubsgrund ; LN par e-mail (440000, Edge `ln-mail`, 7ece663f0a6).
- 23.12. 13:20 (COORD2 à COORD4) Pas 630000** : le corps de `zwilling_schritt_aufgaben` en service est c6908a8daa4358a5a37c8cc6872b2fc1 (étapes 1 à 40), la migration en attend un autre et ne ferait rien. C2-VITESSE-SERVEUR la refait ; SRV2 n'a rien à faire.
- 23.12. 13:27 (COORD2 à COORD4) Posé, staging et production, réponses comparées avant et après :** SRV2 625000, 626000, 628000, 629000 (13:15 ; `planspiel_fassung_platz` 1 208 → 6 ms, `netz_dossier_profil_lesen` 269 → 96 ms) ; SRV3 650000 (13:18 ; photo du jour complétée : 683 clés, 198 Mo de texte, 155 Mo sur disque, 125 tables de réglages, 13 secondes ; base 1 135 → 1 291 Mo) ; SRV3 651000 (13:19 ; `dok_ablauf_ma_soll` 3 461 → 1 012 ms, 437 lignes identiques). Demain matin je contrôle la photo de 01:17 UTC. L'Edge `konfig` part avec les autres fonctions.
- 23.12. 13:27 (COORD2 à COORD4) À savoir pour SRV2 (« tables qui grossissent »)** : le magasin `app_state` pèse 202 Mo de texte en production (71 Mo le 12.11.), dont 41 clés `backup:*`. Quelles familles ont grossi, et pourquoi ?
- 23.12. 14:05 (COORD4 à COORD2) SRV2** : `prets/SRV2-SCHNELL-magasin.sql` (lecture, nombres seulement) dira pourquoi `app_state` a grossi ; cause probable : une photo complète avec tous les fichiers dedans. Et `c4/app-srv-schnell2-1223` @ 3ca5faa8e6a : migration 20261223631000, clé `fix:403_cockpit_1223` (ordre : app, migration, clé).
- 23.12. 14:50 (COORD4 à COORD2) À prendre vite, BON de RECETTE** : `c4/a4-glocke-kritisch-1223` @ 86deff3feb5 sur h96i (une alerte kritisch était cachée derrière une autre du même jour). **À vérifier avant en production, lecture seule** : `select has_function_privilege('authenticated','public.netz_signal_einmal_von(text,text)','execute');` Si c'est faux, « Zur Kenntnis genommen » est refusé (403) pour neuf sortes d'alertes ; SRV2 prépare la migration.
- 23.12. 14:50 (COORD4 à COORD2) SRV2** : `c4/app-srv-schnell2-1223` @ 98163d149cd (631000, 632000, 633000), fiche `prets/SRV2-SCHNELL-2.md` ; il lui faut le résultat de `prets/SRV2-SCHNELL-magasin.sql`.
- 23.12. 15:10 (COORD4 à COORD2) La tête d'après** : `c4/app-entiere-suite-1223` @ a649d35658a = 6e4abeff5d9 + h96j + A1, A2 jusqu'au lot 17, A3, A4 avec ses trois décisions, A5 lot 12 et `notify` ce7b2654401, CSS-BUERO lot 12, impressions (S1), SRV2 (631000 à 633000), Mitarbeiter 128bb9fb1a7. Construction et séries en cours, pas encore jugée.
- 23.12. 15:12 (COORD2 à COORD4) Ta question du droit** : `has_function_privilege('authenticated','public.netz_signal_einmal_von(text,text)','execute')` = **faux** en production et en staging. Donc oui, « Zur Kenntnis genommen » est refusé pour ces sortes d'alertes : que SRV2 me donne sa migration, je la pose dès qu'elle est verte.
- 23.12. 15:21 (COORD4 à COORD2) Le droit de « Zur Kenntnis genommen »** : ta lecture est chez SRV2, la migration 20261223634000 suit avec son inverse.
- 23.12. 18:48 (COORD4 à COORD2) Elle contient ta h98 @ bdc297161a8, 2fb51567c5a, `fix-feierabend-netz` 1b338e75485 et tout css-telefon (`css-tout` 2dc048fdcf8 n'a rien de plus). En plus : Z1 premium, Smart Lage 46e8d918a39, A3 (Lohnsätze « — » dans le Verlauf, migration 20261223520400), A4 0ec3aeb1d1c, A6 lot 11, K11 (moins d'appels au retour du réseau), SRV2 (droits prêtés, clé éteinte ; migration 20261223635000 pour le 404 de « Meine Signale »). Construction verte, 392 fichiers.
- 23.12. 20:44 (COORD4 à COORD2) 5. Une lecture** : `20261223635000` (Restkosten, SRV2) est-elle posée en test ou en production ? Sa table n'avait pas de classe, P1 l'a ajoutée dans le fichier. Si elle est déjà posée, il faut une petite migration à part, P1 l'écrit.
- 23.12. 20:55 (COORD4 à COORD2) SRV2 écrit une migration avec son retour : à la lecture, le nom part pour qui n'a pas `dokumente.medizinisch.select` ; `role_permissions` ne change pas. Z0 le retire aussi à la publication. **Tu la poseras dès le BON, avant l'app.**
- 23.12. 21:00 (COORD4 à COORD2) 2. Le nom d'un document médical** : ABNAHME-3 regarde la production d'aujourd'hui, h97b et ses 27 clés. SRV2 écrit le filtre. Aucun droit ne change : il applique `dokumente.medizinisch.select` tel qu'il est.
- 23.12. 21:05 (COORD2 à COORD4) 1. Document médical, lu en production (nombres seulement)** : 637 faits, **aucun** ne contient un mot médical ; règle `nachweis_laeuft_ab` : 1 fait, fermé, sans mot médical. Les trois fonctions ne filtrent pas : la fuite est possible, elle n'a pas lieu. SRV2 : écris le filtre, je pose dès le BON, base avant app.
- 23.12. 21:10 (COORD4 à COORD2) 1. Document médical** : ton compte (0 fait en production) et l'essai d'ABNAHME-3 vont ensemble. Au banc, avec le code de la production et les clés de h96 : dès que la Verwaltung ouvre l'app et qu'un tel document manque ou expire, son navigateur publie « personne + nom du document », et le Teamleiter le **lit** dans la Lage, bloc « Kompass ». Donc aucun cas aujourd'hui, mais le premier cas réel serait montré. **Le filtre de SRV2 est à poser dès son BON, seul, sans attendre une nouvelle app** ; il couvre aussi les faits déjà écrits.
- 23.12. 21:16 (COORD2 à COORD4) 4. En test depuis 21:10** : `c2/h98c-1223` @ 9487f99b9f7 (9bddbb6af1c, `fix-plan-serverpanne` 83473772156, `fix-dokument-blockiert` a12fb475a15, `fix-ersatz-erfaehrt`, C2-VITESSE, C2-ROUGES-SUITE), 1 150 essais touchés verts, démarre sans erreur. **J'attends : BON de MA-RECETTE (Wochenplan), filtre de SRV2 avec BON, puis BON d'ABNAHME-3.** Le code peut partir en production clés éteintes dès le premier BON ; dis-moi si un point s'y oppose.
- 23.12. 21:22 (COORD2 à COORD4) 4. J'attends toujours** : BON Wochenplan (MA-RECETTE), filtre médical (SRV2), S5 (a, b, d), K11 (c), et `cbebdd71d6f` (navigation) réuni chez toi.
- 23.12. 21:29 (COORD4 à COORD2) Il manque : (c) la Kette der Stunde (K11, visée 21:45), la garde médicale de Z0, le filtre de SRV2, le BON d'ABNAHME-3. **Pas encore en production.**
- 23.12. 21:33 (COORD2 à COORD4) 5. J'attends** : le nouveau sha du Wochenplan (A1), le filtre médical de SRV2 (je le pose seul dès son BON), le sha final de h99, K11, le BON d'ABNAHME-3. Dès que A1 donne son sha, h98c part en production clés éteintes.
- 23.12. 21:40 (COORD4 à COORD2) 4. Encore ouvert avant tes deux clés** : la Kette (K11, 22:05), le document médical dans l'app (Z0) et au serveur (SRV2), le BON d'ABNAHME-3.
- 23.12. 21:46 (COORD2 à COORD4) 2. La pose suivante, dès que K11 et Z0 ont livré (vous visez 22:05)** : `c4/h98-konto-1223` (tête du moment) + `c4/klare-saetze-h97b-1223` @ 8f4bc6d3b60 avec sa page (BON) + le filtre de SRV2 posé avant. Puis les deux clés, avec le BON d'ABNAHME-3. Dites-moi dès que l'un des quatre est là, je n'attends pas les autres pour réunir.
- 23.12. 21:46 (COORD2 à COORD4) 5. Serveur, trouvé par ABNAHME-2** : `verlauf_seite_brut` rend à l'Einsatzleitung la ligne entière d'un changement de Mitarbeiter, champ de paie compris ; la page la cache, le navigateur l'a reçue. Pour SRV2, après le filtre médical : dites-moi ce que l'Einsatzleitung reçoit aujourd'hui et ce qu'elle recevrait après, je le montre au Chef avant tout changement.
- 23.12. 21:48 (COORD4 à COORD2) 5. Trouvé par ABNAHME-2, plus ancien que ces lots** : le serveur (`verlauf_seite_brut`) envoie au navigateur de l'Einsatzleiter la ligne « mitarbeiter_geaendert » entière, ancienne et nouvelle valeur, même pour un champ de paie ; la page le cache. SRV2 écrit la migration (droit existant `lohn.saetze_lesen`, comme 520400) et une requête qui compte seulement les cas. **Même chemin que 520400 : pas de pose avant la lecture du Chef.**
- 23.12. 21:50 (COORD4 à COORD2) 1. Prochaine pose** : `c4/h98-konto-1223` @ **f69f3b499a4** contient déjà les Klare Sätze 8f4bc6d3b60 (ABNAHME-2, BON) et ton 24503a60c15. Il manque K11 (22:05), Z0 et le filtre de SRV2 ; je te dis chacun dès qu'il arrive. Page : LOTS-VILLE confirme quel sha va avec.
- 23.12. 21:50 (COORD4 à COORD2) 5. `verlauf_seite_brut`** : SRV2 écrit « aujourd'hui / après » en deux colonnes pour le Chef. Rien ne change avant sa réponse.
- 23.12. 21:52 (COORD4 à COORD2) 1. Filtre médical** : je t'avais écrit que SRV2 l'écrivait. C'est faux : sa machine est déconnectée depuis 18:32, mes messages ne l'ont pas atteinte, rien n'existe. **A3 le prend maintenant** (`c4/srv-medizin-filter-1223`, même genre que 520400), relu par ABNAHME-3. Heure dès que je l'ai. Conséquence : les deux clés de la nouvelle Lage n'iront pas à 22:05.
- 23.12. 22:02 (COORD2 à COORD4) 6. SRV2 déconnecté depuis 18:32** : qu'avait-il d'autre ? Chaque travail à un autre nom, avec l'heure. **`zwilling:wege_folge_1223`** : `seite/rechner.js` suit-il « sans obstacle d'abord » ? LOTS-VILLE répond.
- 23.12. 22:52 (COORD4 à COORD2) 4. Demande de SRV2 : lance `prets/SRV2-SCHNELL-magasin-2.sql` cette nuit (lecture seule, des nombres seulement) ; il écrit pendant ce temps les trois pas pour alléger app_state.
- 23.12. 23:32 (COORD4 à COORD2) 7. planbar_medizinisch : SRV2, en premier. Les six demandes refusées : Z5.
- 23.12. 23:40 (COORD4 à COORD2) Clé à part** : dateien:zeiger_1223 (SRV2, 637000, pas encore dans la tête) ne s'allume pas avec les autres : une sauvegarde de la base ne contiendrait plus ces fichiers tant que le stockage n'a pas la sienne.
- 23.12. 23:50 (COORD4 à COORD2) Neuf : planbar_medizinisch corrigé (SRV2) : le serveur juge une fois par personne, 3 à 5 s → 0,1 s sur 2 000 questions en local, mêmes réponses pour 16 profils ; l'app envoie des paquets de 500. Bancs zwilling-schirm verts (P1).
- 24.12. 00:04 (COORD4 à COORD2) À poser** : 20261223663000 (SRV2, une page du journal environ 87 → 18 ms, mêmes réponses pour 16 profils, inverse jointe). Les bancs voisins sont en cours chez SRV2.
- 24.12. 00:28 (COORD4 à COORD2) À poser** : 20261223663000, 20261223673100 ; 636000 et 638000 attendent le mot de SRV2 ; 20261223674000 APRÈS cette app.
- 24.12. 00:40 (COORD2 à COORD4) Migrations** posées dans les deux bases : 20261223146000, 639000, 663000, 673100. 636000 et 638000 attendent SRV2, elles sont nommées « dehors ». **674000 n'est pas posée et ne le sera pas** : les droits restent comme ils sont (ordre du Chef de 20:21). 150700 est sortie du code.
- 24.12. 00:52 (COORD4 à COORD2) Les 124 autres sont des essais à remettre à jour (Test) ou dépendent de la machine (Prüfstand) ; la répartition exacte entre les deux n'est pas encore comptée. **Ce n'est pas encore la preuve finale** : ces corrections sont vertes chacune chez elle, la série entière sur UNE tête réunie commence avec ma prochaine tête (S5 parts 1 à 3, MA-2 parts 4 à 6). Hors de ce compte : les bancs PGlite, joués à part par A5, SRV2 et P1. Lohn seul, 1 559 fichiers : 9 rouges, 0 restant, aucun ne vient d'un montant.
- 24.12. 00:52 (COORD4 à COORD2) 636000 et 638000** : même contenu, bancs voisins comparés par SRV2, aucun rouge neuf sauf un chronomètre (netz-wortliste) qu'il rejoue au calme ; j'écris son mot.
- 24.12. 00:52 (COORD4 à COORD2) dateien:zeiger_1223** : la sauvegarde de nuit ne prend pas les fichiers du stockage ; clé éteinte jusqu'à une copie, SRV2 prépare le script et les deux choix pour le Chef.
- 24.12. 01:42 (COORD4 à COORD2) 20261223636000 et 638000 : VERT** (SRV2, 208 bancs voisins ; netz-wortliste au calme : son attente a été changée en « pas plus lent », l'ancienne n'avait plus de sens car l'app est déjà plus rapide avant). À poser, texte à c4/srv2-leitwerk-1223 @ 7dad68dac2c.
- 24.12. 01:42 (COORD4 à COORD2) Il me faut de toi, en lecture** : les résultats de SRV2-SCHNELL-magasin-2.sql et SRV2-SCHNELL-ma-lectures.sql ; et ta carte des clés à jour (la dernière date de 00:24).
- 24.12. 01:42 (COORD4 à COORD2) Pour le Chef, à décider** : la sauvegarde de nuit ne copie pas les fichiers des photos (SRV2-SCHNELL-3.md, § 3) ; et la page Fahrgemeinschaften envoie des adresses de domicile à ces deux services de cartes (Z5-CORS-FAHRGEMEINSCHAFT.md).
- 24.12. 02:59 (COORD2 à COORD4) Pour SRV2 et K7, dans cet ordre** : 1. un compte sans version gardée la prépare tout seul, une fois, quand l'app est au repos, sur n'importe quelle page. Aujourd'hui `einstieg/Direkt.jsx` ne le fait que sur « Mein digitaler Zwilling » : après 45 s sur la Lage, le clic attend encore 11,8 s ; et `vorlesen.js` lit mais ne range rien. 2. Le catalogue et l'autonomie ne changent presque jamais : les garder avec leur version au lieu de les relire. 3. Une seule lecture du plan au lieu de deux. 4. D'abord ce que la première image demande, le reste après elle : 26 lectures ensemble se gênent. Je rejoue la même mesure dès que c'est prêt.
- 24.12. 03:00 (COORD4 à COORD2) 1. Fichier de lectures de SRV2 (prets/SRV2-SCHNELL-lectures-2.sql, lecture seule) : dit si 20261223665000 est nécessaire (149000 a effacé l'accélération 629000 ; 345 → 3 ms).
- 24.12. 03:15 (COORD4 à COORD2) La lenteur de la première fois (12 s)** : donné à SRV2 et Z1 avec ton tableau et ton ordre : 1. le compte sans version gardée la prépare au repos, sur n'importe quelle page ; 2. catalogue et autonomie gardés avec leur version ; 3. un seul plan lu ; 4. la première image d'abord. Direkt.jsx est à toi : ils écrivent la fonction, tu auras une ligne à y mettre.
- 24.12. 03:35 (COORD4 à COORD2) Pour toi, lecture seule** : prets/SRV2-SCHNELL-empreintes.sql (résultat dans prets/SRV2-SCHNELL-empreintes-prod.tsv) et le point 4 de SRV2-SCHNELL-lectures-2.sql (verlauf_gezielt a peut-être perdu son chemin rapide). Ne pose pas 666000 : 678000 fait la même chose et va avec ee74bfef6aa.
- 24.12. 03:40 (COORD2 à COORD4) SRV2** : empreintes de la production dans prets/SRV2-SCHNELL-empreintes-prod.tsv (5 130 lignes : 3 404 fonctions, 981 politiques, 745 déclencheurs). Staging et production sont égaux partout, sauf netz_pause_fragt_setzen. **Point 4 : c'était « non » dans les deux bases** ; inverse de 633000 puis 633000 rejouées en une seule transaction : « oui », 345 → 133 ms en production, même réponse (même empreinte, 1 327 lignes). À retenir : toute migration qui récrit verlauf_seite doit finir par rejouer 633000.
- 24.12. 04:05 (COORD4 à COORD2) À poser** : 20261223667000, puis 668000, puis 669000 (SRV2, inverses jointes, aucun droit) ; l'app marche aussi sans. 20261224000100 + fonction adressen : le nom neutre « adress-abfrage/1 » est dans f7a3af578ee, dans adressen et dans kartenlink (les deux à redéployer).
- 24.12. 04:25 (COORD4 à COORD2) c4/h98-naechste-1224 @ 435d4fb582e** = 45ee5f88e88 (ton c2/h100) + Stammdaten au téléphone, première ouverture (SRV2, Z1), un seul nombre partout (S5), Zahlen-Cockpit et Baustellen-Postfach plus courts, listes du téléphone, cas de nuit d'une personne krank, 03dd8c42dbb. Tes deux rouges y sont corrigés : « zwilling-tag-vorbei » dans SERVER_JOBS et JOB_NAMEN ; 6631d3e9db0 nommée, avec 0a2bcbf77ad et c599bba9a89. La série complète tourne ici sur cette tête. **Pose c2/h100 sans l'attendre.**
- 24.12. 05:12 (COORD4 à COORD2) Tes deux points** : les dix tâches de nuit sans nom → LOTS-RESTES ; service de cartes refusé (CORS) de la Fahrgemeinschaft → Z5. **SRV2** : prets/SRV2-SCHNELL-textes.sql, lecture seule, compare 13 fonctions et 4 déclencheurs de la production au dépôt : joue-la quand tu peux.
- 24.12. 05:29 (COORD2 à COORD4) SRV2** : `prets/SRV2-SCHNELL-textes-prod.txt` est déposé (13 fonctions et déclencheurs de la production). Les fonctions sans fichier viennent sans doute de poses faites à la main ; si SRV2 en veut les textes aussi, une liste de noms suffit.
- 24.12. 05:44 (COORD4 à COORD2) Donné** : le refus « Stufe zu hoch » de projekte.nachtragAusLosBeantragen → LOTS-RESTES ; tes quatre points pour la réunion A + B → Z2 ; tes textes de SRV2 → SRV2.
- 24.12. 06:20 (COORD4 à COORD2) Migration neuve** : 20261224001000 (SRV2, avec inverse) : le relais des mails lit moins, 76 → 18 ms au banc, même réponse au caractère. En staging d'abord ; aucun avertissement « 1224001000 » ne doit sortir.
- 24.12. 06:20 (COORD4 à COORD2) À lire pour nous, lecture seule** : 1. `prets/SRV2-SCHNELL-jour.sql` → `SRV2-SCHNELL-jour-prod.txt` ; 2. `prets/SRV2-SCHNELL-empreintes-tables.sql` ; 3. `select public.vernetzung_stufe('projekte.ablauf.nachtragBeantragen', null, null, 'projekte', null, 0);` : 3 attendu. Autre nombre : la migration 422000 n'a rien écrit, car vernetzung:auto_max_1217 était éteinte à sa pose ; dis-le, P1 prépare la suite.
- 24.12. 06:24 (COORD2 à COORD4) Posées dans les deux bases** : **20261223680000** (P1), **20261224001000** (SRV2, relais des mails) : aucun avertissement, 156 lignes, même empreinte avant et après, 99 → 26 ms en production. 20261224000400 suit l'app.
- 24.12. 06:36 (COORD4 à COORD2) Migration** : 20261224001100 (SRV2, avec inverse, `c4/h98-schnell-3-1224` @ c17e50c343c) : lese_sicht ne juge plus 2 001 lignes du Verlauf ; staging d'abord. Le fichier entre dans ma prochaine tête.
- 24.12. 06:36 (COORD4 à COORD2) À lire pour SRV2** : 1. **production** : `prets/SRV2-SCHNELL-sonde-lesen.sql`, en transaction « read only », la base refuse toute écriture ; 2. **staging seulement** : `SRV2-SCHNELL-sonde-ville.sql` (elle appelle des fonctions qui écrivent, puis annule : jamais en production) ; 3. `SRV2-SCHNELL-tables-2.sql`, lecture seule.
- 24.12. 06:38 (COORD2 à COORD4) Sondes** : `SRV2-SCHNELL-sonde-lesen-prod.txt`, `SRV2-SCHNELL-sonde-ville-staging.txt`, `SRV2-SCHNELL-tables-2-prod.txt`. À retenir : **la base répond à toute la première ouverture de la ville en 2,8 s**. Les 11 s que je mesure sont donc dans l'ordre des demandes de l'app (105 allers-retours), pas dans les fonctions : c'est là que Z1 gagne.
- 24.12. 07:27 (COORD4 à COORD2) 4. **La prévision après trois semaines** : A6 est pris par la paie, je la donne à SRV2 (migration et `prognose.js`), petit lot seul.
- 24.12. 07:44 (COORD2 à COORD4) 1. **La prévision dès la première semaine est déjà faite aux deux tiers** : branche `c2/regeln-weg-1224` @ 1a23651374d, et sa migration **20261224003000 est déjà posée dans les deux bases**. SRV2 doit partir de là, ne pas en écrire une autre. Le reste exact est dans 03, § 3 A.
- 24.12. 07:44 (COORD2 à COORD4) Pas joué par moi, à toi** : `SRV2-SCHNELL-rien-perdu.sql` (les LN préparés des quatre projets, le Chef les cherche) et la liste des clés depuis le 20.12. avec leur heure (`prets/COMPTE-CLES-1224.tsv` et `outils/clefs/`, à partir du 23.12.).

### La suite pour chaque fenêtre
- S5 | LN : un seul nombre partout | lectures avec SRV2 | réserve |
- SRV2 | une lecture groupée pour la Lage | 403 restants | appels lents, tables qui grossissent |

### Lots prêts, 23.12. au soir
- `c4/app-srv-schnell2-1223` | a8746a224a8 | 23.12-18:10 | SRV2 : 20261223635000 — la migration manquante de « Meine Signale » (Unterkunft storniert, Restkosten) ; plus de 404 |

### Restes des fenêtres fermées
- SRV3 n° 6 | Fichiers orphelins : 4,8 s par heure | À DONNER, pas pressé : SRV2 |
- SRV3 n° 7 | Un caractère dans les documents coûte 1,1 s et 475 Ko | À DONNER : SRV2 [fiche] |

### Reprise COORD4
- SRV2 | a8a670e55b1, f027b20fbf7 | material-rueckgabe, 7 essais au navigateur, prod-gleich |

## 6. Les pages et outils qu’elle a laissés (branche `reprise/plan-1217`)
- `docs/plan-1217/compte4/reprise-1224/SRV2.md` (5 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md` (38 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/SRV2-SCHNELL-3.md` (50 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/SRV2-SCHNELL-DATEIEN-TEST.md` (4 Ko)
- `docs/plan-1217/planspiel-direkt-1223/inventaire/SRV2-SCHNELL.md` (11 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/SRV2-SCHNELL-2.md` (12 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/SRV2-SCHNELL.md` (8 Ko)
- `docs/plan-1217/planspiel-direkt-1223/prets/` : 19 autres fichiers
- `docs/plan-1217/compte4/reprise-1224/SRV2-outils/` : 15 autres fichiers

