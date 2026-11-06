# HOTFIX PROD : visibilité et Bestätigung des Schichten (ordre de Wilfrid, 06.11 ~20:00) — PRIORITÉ 1

## Ce que Wilfrid demande (mot pour mot, résumé fidèle)
1. Quand on envoie les Schichten par Excel, les Mitarbeiter les voient déjà dans leur app, et peuvent même bestätigen des Schichten DU PASSÉ. Ça ne doit pas être le cas.
2. Un Mitarbeiter ne voit SA planification (et une Schicht ajoutée) QUE lorsque l'Einsatzleiter clique « Plan senden ». Aucune exception.
3. Le Zwilling, activé pour bearbeiten une planification, ne s'arrête QUE quand on désactive la fonction — PAS quand on sort du Baustellekasten.
4. Le Mitarbeiter doit pouvoir bestätigen TOUT son plan du MOIS d'un geste ; s'il y a un update, il ne bestätigt QUE l'update, pas tout.
5. « C'étaient des fonctions déjà là : pourquoi ont-elles disparu ? » → réponse ci-dessous.

## Pourquoi (mesuré sur la prod 0da52d588)
- `src/modules/einsatzsteuerung/planSenden.js` : `schichtFreigegeben({tag,monday,name,waState,heute})`
  ```
  if (!montagTag || montagTag <= h) return true;   //  semaine commencée
  return !!(waState || {})[wKey(tag, name)];
  ```
  → toute semaine COMMENCÉE ou PASSÉE est « freigegeben » sans aucun envoi. Un import Excel de la semaine en cours ou d'une semaine passée est donc visible ET bestätigbar tout de suite. L'exception date de l'urgence du 14.10 (« keine Schicht » le lundi matin).
- Même fichier, `weltFuerMa(data, …)` renvoie le monde TEL QUEL : c'est le « 5e ordre » du 24.10 (« il navigue, mais il ne confirme pas encore ») qui a RÉTABLI la vue des semaines futures non envoyées et n'a fermé que la Bestätigung. C'est pour cela que le Mitarbeiter VOIT ses Schichten avant « Plan senden ». La fonction n'a pas disparu : elle a été remplacée par ces deux décisions du 14.10 et du 24.10. L'ordre d'aujourd'hui les REMPLACE (vérifier la chronologie avec `git log -S'semaine commencée' -- src/modules/einsatzsteuerung/planSenden.js`, puis citer les deux ordres dans le commit).
- Autorité unique de l'envoi : `state:wa` par `wKey(tag,name)`, posée par `planSenden` (bouton `components/PlanSendenKnopf.jsx` et l'écran KOMMUNIKATION `sendAll` dans App.jsx).
- Zwilling : App.jsx ~6706, bouton `wochenplan.zwilling-tag`, « le Zwilling d'UN jour d'UN Kasten » (16.10) ; son périmètre est la case, d'où l'arrêt à la sortie du Kasten. Chercher l'état du Zwilling (onZwilling, son brouillon) et le rendre persistant jusqu'au geste « désactiver ».
- Bestätigung en lot : il n'existe qu'à la SEMAINE (`src/modules/bestaetigung/components/GanzeWocheLeiste.jsx`, `onAlle`, `neue` = arrivées APRÈS la Bestätigung, §3.4). Il n'y a PAS de geste au MOIS. La logique « seulement l'update » existe déjà (`neue`) : la réutiliser.

## Ce qu'il faut faire (rouge → vert → mutants, App.jsx en remplacements purs, 22520 lignes)
A. Visibilité : un Mitarbeiter ne voit une Schicht (plan, cases, .ics, chat, cloche) QUE si `state:wa[wKey(tag,name)]` existe, pour TOUTE semaine, passée, en cours ou future. `weltFuerMa` filtre les Schichten non envoyées pour la personne ; `schichtFreigegeben` ne renvoie plus `true` pour une semaine commencée.
   - Risque à traiter : l'urgence du 14.10, des hommes déjà envoyés sur le chantier lundi matin. Avant de déployer, compter en LECTURE SEULE sur la prod (outils/lancer-ro.mjs) combien de Schichten de la semaine en cours ont un MA planifié SANS `state:wa`. Les nommer à Wilfrid (chiffre seulement) pour qu'un « Plan senden » soit fait AVANT ou AVEC le déploiement.
   - Une Schicht AJOUTÉE après un envoi : invisible pour ce MA jusqu'au prochain « Plan senden » (le bouton n'envoie qu'aux `offen`). Vérifier que `offen` compte bien un homme qui a reçu la semaine mais pas la nouvelle Schicht (grain jour+nom de `wKey`).
B. Pas de Bestätigung dans le passé pour une Schicht jamais envoyée (couvert par A). Une Schicht passée déjà envoyée et non confirmée : demander à Wilfrid seulement si c'est ambigu, sinon fermer aussi (« ne doit pas être le cas »).
C. Zwilling : actif jusqu'à la désactivation explicite ; sortir du Baustellekasten ne l'arrête pas. Banc : ouvrir le Kasten, activer, sortir, rentrer → toujours actif ; désactiver → arrêté.
D. Bestätigung du mois : un geste « Ganzen Monat bestätigen » dans la vue du Mitarbeiter, qui ne prend QUE les Schichten envoyées et non encore confirmées du mois. Après un update, la barre ne propose QUE les `neue` (même logique que GanzeWocheLeiste). Wortlaut allemand neuf : à déclarer.
E. Bancs : visibilité (non envoyé passé, en cours, futur → invisible ; envoyé → visible), import Excel sans envoi → invisible, Schicht ajoutée après envoi → invisible jusqu'au renvoi, Zwilling, mois et update seul. Mutants sur chaque garde.
F. Déploiement : relecture adverse, puis deploy:beide (staging AVANT prod), curl des 3 URL. Retour arrière actuel : 0da52d588 / index-CQvIsAM2.js (et avant : 78c7a3e0d).

## CORRECTION DE WILFRID (20:15) : pas le MOIS, la SEMAINE
« pas pour confirmer tout le mois mais toute la semaine ». Les points 4 et D sont donc REMPLACÉS par ceci :
- Le geste existe déjà : `GanzeWocheLeiste.jsx` (`onAlle`, `sammeln`, `neue`). Mais `sammel = sammeln && anzahl >= 2`, et le plan du Mitarbeiter le passe avec `sammeln={false}` (03.11, « DESIGN PLAN » : la Sammel-Geste est portée par « Deine Woche »). VÉRIFIER que « toute la semaine bestätigen » est bien atteignable dans la vue du Mitarbeiter, sinon le rétablir.
- Après un update (une Schicht changée ou ajoutée, puis renvoyée par Plan senden), la barre ne propose QUE les `neue`, pas toute la semaine.
- La barre ne prend que des Schichten ENVOYÉES (state:wa) et non confirmées, jamais une Schicht du passé non envoyée (point A).
- Bancs : semaine envoyée → un geste confirme tout ; update → seul l'update est proposé ; une Schicht non envoyée n'est jamais prise.

## PASSATION (06.11, ~20:35Z) — fenêtre hotfix → relecture compte C, puis compte B
### Têtes (lues après push)
- `coord/hotfix-schicht` **72179e4e3** — client. 3d9565d99 ACCEPTÉ (preuve 41cd6a833), part au train 23
  sans le RPC. 72179e4e3 = + BEFUNDE banc-spielen ② (décision du coordinateur).
  Au-dessus de 44bf4ae53 : a) bde3901ea tampon MA `{am,von,ma:true,plan}` + `planAm` (sa saisie ne cache
  rien) ; b)+d) 25c077ee7 mode update = offen seulement, `best.faellige = wochenplanListe` ;
  c) 06629459c `glockeFuerMaGesendet` garde « Schicht erfasst » ; e) 3d9565d99 TABLEAU 2 conflits.
- `coord/hotfix-schicht-rpc` **78f9659d4** — client fusionné + R7' 374e0cf05 (conf2 → mode update aussi
  quand la semaine est déjà confirmée) + union-hooks.diff régénéré + b609c13e2 : migration
  20261106150600 COMPLÉTÉE avant pose (non posée nulle part) : `schicht_sicht_fuer_ma`
  (ok/nach_versand/nie_gesendet), `schicht_antwort_richter` (après le gate d'idempotence),
  déclencheur `trg_05_status_richter` (UPDATE direct PostgREST), KV fait foi, espaces Unicode,
  `planAm` côté SQL. Bancs : `hotfix-0611-rpc-relecture-pglite` 14/14 (rouge 9/14 avant),
  `hotfix-0611-rpc-woche-pglite` 26/26. patch-id --stable 303c0f97f..78f9659d4 : afe87ffd3af4.
- `coord/hotfix-schicht-mi5` fe2e3affe (maId par cellule, base x-mae 369a4ab3f) — PAS ENCORE RENDU ;
  il ne contient NI a) NI b) NI c) NI R7' : le refusionner avec hotfix-schicht-rpc avant le RENDU.
- `coord/hotfix-schicht-x-mae` 369a4ab3f — union hooks.js avec ma-erreichbarkeit (périmée depuis b)/R7').

### Reste
1. Mutants SQL de la complétion (S4…S12, mut-rpc3 dans un worktree) : S1–S3 tués ; voir RENDU. S10
   (« le déclencheur juge aussi autrui ») n'a pas de banc dispo-pour-autrui : à ajouter si survivant.
2. mi5 : refusion + bancs `hotfix-0611-mi5-maid`, puis RENDU (jetons App 19537/20006 accordés sur mi5).
3. 150600 : posée par le coordinateur seulement (staging avant prod). Rollback dans l'en-tête.

### Pièges
- Lignes citées par numéro : `durchfuehrung/repository.js` (fiches Gate Sweep, kontrollen.test ①) et
  `data/repositories/planung.js` (lot-a-planung, d9) — toute garde se pose SUR une ligne existante.
- Les mutants PGlite réécrivent la migration en place (~3 min chacun) : les jouer dans un worktree,
  jamais committer pendant qu'ils tournent.
- Le monde VT2609 n'envoie jamais le plan : toute règle « rien avant Plan senden » y fait taire des
  cloches (banc-spielen BEFUNDE). Ne pas toucher au monde sans décision.
- Les cloches de test vivent hors de MEM : un maId par cas.
- RÈGLE VITESSE : jamais la suite entière ; bancs + tests qui importent les fichiers touchés.
