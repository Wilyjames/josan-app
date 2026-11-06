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
