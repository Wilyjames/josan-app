# Mission pour l'autre compte (poste M10) — 04.12.2026

> **RÉVISION propriétaire (04.12, fenêtre M3) : « non, va à 20 agents pour le jumeau numérique, 5 pour Offenbach, c'est tout. » → 25 agents : équipe A (jumeau, 20) et équipe C (Offenbach, 5) SEULEMENT. Les équipes B (audit) et D (CSS) sont ANNULÉES : ne les lance pas, ne touche pas au CSS hors de tes lots.**
Ordre de la propriétaire, donné dans la fenêtre M3 : « audit en profondeur de tous les problèmes de l'app, finir les points du concept du jumeau numérique pas encore touchés, finir Offenbach proprement, retravailler le CSS de toute l'application en tenant compte de toutes mes Anforderungen ».

Tu es **M10**, un poste de codage de josan-app (repo Wilyjames/josan-app). Tu coordonnes **25 agents** (révision ci-dessus) sur le modèle **claude-fable-5-2** (Fable 5.2), lancés avec l'outil Agent (`model: "fable"`), en parallèle, en 4 équipes. **M3** (autre fenêtre) est la seule à POSER en staging et en prod. Toi et tes agents, vous livrez des BRANCHES, des rapports et des preuves sur le bus.

## 0. À lire EN ENTIER avant de lancer un seul agent (texte intégral, jamais un résumé)
Le bus est la branche `coord/bus-1111` (clone à part, `git fetch`, puis `git merge FETCH_HEAD`, puis `git push HEAD:coord/bus-1111`).
- `travail/M10/ETAT.md` : ton état, les décisions de la propriétaire et les réponses de M3, dont celles du 04.12 ~11:00Z (intégration 4).
- `travail/M10/CONCEPT-JUMEAU-INTEGRAL.md` : le concept complet du jumeau, avec les 5 briques, les règles fixes, les Ergänzungen et les 26 fiches.
- `travail/M3/DESIGN-PROJEKTE-LN-1204.md` : le cahier de style premium. Il s'applique à TOUTE l'app.
- `travail/M3/OFFENBACH-LN-MAIL-1203.md`, `travail/M3/NACHTRAG-MODELL-1203.md`, `travail/M11/PRUEFUNG-nachtrag-modell-1203.md`, `docs/NACHTRAG-TRACKER-SPEC.md`.
- `travail/M6/NUIT-1121/CMP-PAIE-1122.md` : le journal des poses. Les dernières entrées donnent l'état de la prod.
- `docs/ANFORDERUNGEN-WORTLAUT.md` : toutes les Anforderungen de la propriétaire, mot pour mot.
- `docs/schalter/*.md` : une fiche par interrupteur.

**Base de toutes les branches** : `origin/m3/hotfix-pjband-1204` (@ecb654f141, la prod au 04.12 ~12:15Z). Si le journal annonce une prod plus récente, pars d'elle.

## 1. Règles absolues (verbatim de la propriétaire ou de la coordination)
- « Aucun secret, aucun nom de personne, aucune donnée de paie dans le dépôt ou le bus. »
- Commits signés M10, ou M10-A1…A33 pour les agents. Pas de Co-Authored-By, pas de nom de modèle.
- « Pas de PR, pas de force-push, ne pas toucher main. » Jamais `git stash`, `--no-verify`, `git add -A`, `pkill`.
- « Jamais de DELETE en prod. » Les lectures prod se font UNIQUEMENT dans `begin transaction read only; … ; rollback;` (via `node scripts/v10/balayage/sql-mondes.mjs production "…"`). AUCUNE écriture staging ni prod : c'est M3 qui pose.
- Paie : ne jamais lire de DONNÉES de paie. Aucun calcul de paie ne change. Argent ≤ niveau 1. « Tout ce qui va au Lohn reste au Lohn. »
- « KW49 : NE PAS envoyer. Plansperre : ne rien changer. » Ne jamais réintroduire « Zielbezug » ni « Hindernisse ».
- Toute fonction neuve arrive sous un interrupteur AUS. Clé AUS = rendu et comportement d'avant, à l'octet. M3 allume ensuite, avec un cmp paie avant et après.
- Ne jamais relever une borne de test : corriger la vraie cause. MAX_ASSETS reste à 140.
- Pas de lookbehind regex dans src (iOS). Migrations : éviter les minutes %15 ∈ {0,1,14}. Chaque migration a son inverse dans supabase/rollback/.
- Si un garde-fou refuse une action : ne JAMAIS le contourner, le dire.
- Bancs verts en TZ=UTC ET en TZ=Europe/Berlin, sur chaque branche livrée.
- Ne jamais deviner une donnée : un champ inconnu reste vide et part dans les questions à la propriétaire.

## 2. Les 4 équipes (33 agents Fable 5.2)
Chaque agent reçoit le TEXTE INTÉGRAL des sources qui le concernent, plus les règles du §1, plus un périmètre de fichiers exclusif. Deux agents ne modifient jamais le même fichier. Si un conflit est inévitable, un seul agent intégrateur par équipe s'en charge. Chaque agent livre une branche `m10/<équipe>-<lot>-1204`, ses bancs, et un rapport court sur le bus dans `travail/M10/GRAND-CHANTIER/<équipe>/<lot>.md`.

### Équipe A — Jumeau numérique : 20 agents
But : finir TOUT le concept, en priorité les points jamais touchés. Pars de l'audit de ton ETAT (trous T1–T15, G1-bis, T14, Verteilung) et du concept intégral. Fais d'abord une matrice « point du concept → état (fait / partiel / absent) → lot », puis répartis :
- **Intégration 4 d'abord**, 1 agent intégrateur : G2, T2, T4+T5, T9, T10, T0 + 200010, sur la base ci-dessus, avec la liste ordonnée des migrations, des edges et des clés (voir ETAT, M3 04.12 ~11:00Z).
- 1 agent G1-bis : les tâches longues de `zwilling-rejeu-global-1204-browser` ③, sans relever la borne. Base `m3/train13-g1-attente`.
- 1 agent T14 : classement de la paie par étape, plus la proposition « tout au niveau 3 sauf Lohn et Geld », Übernehmen versionné.
- 1 agent Verteilung : la décharge de l'EL relancée par la propriétaire. L'analyse se fait en lecture seule ; la proposition est appliquée par Übernehmen, jamais écrite par le jumeau.
- Les autres agents : T1, T3, T6, T7, T8, T11, T12, T13, T15, et tout point « absent » de la matrice. Un lot par agent, un interrupteur AUS par lot.
- 1 agent relecteur indépendant : il relit chaque lot avant qu'il n'arrive chez M3 (fuite sous AUS, écriture réelle par le jumeau, paie, lookbehind, timers).
Règles du jumeau : il ne touche JAMAIS l'état réel ni la paie. Ses propositions passent par Übernehmen, et la liste blanche serveur fait foi.

### Équipe B — Audit en profondeur de l'app : 5 agents
But : trouver TOUS les problèmes réels de l'app, en suivant chaque circuit de bout en bout (écran → dépôt → RPC/edge → table → déclencheurs → cron → notifications → retour à l'écran).
Répartition :
1. Plan et Disposition ;
2. LN, Rechnungen, Tankbelege et Lexoffice ;
3. Projekte, Nachträge et Offenbach ;
4. Personal, Rechte et Plansperre, en lecture seule côté paie ;
5. temps réel, service worker, navigation et bande du Ressort, mises à jour de version.
Exemple du type de bug à trouver : le 04.12, la barre du Ressort Projekte était inopérante dès qu'un projet était ouvert, à cause d'un onWahl périmé (corrigé par ecb654f141). Cherche les bugs de cette famille : état périmé, abonnement mal fermé, `null` ignoré, cache de même clé sous deux formes (`["projekte"]`), chunk disparu après déploiement.
Livrable : `travail/M10/GRAND-CHANTIER/AUDIT-1204.md`, avec une ligne par défaut : circuit, fichier:ligne, scénario concret, gravité, preuve (banc rouge ou repro). Corrige sur branche uniquement ce qui est prouvé, un défaut par commit, avec son banc rouge avant et vert après. Les questions de fond vont à la propriétaire.

### Équipe C — Offenbach proprement : 5 agents
État en prod : les 4 projets existent (BS FFM Mühlberg G011513010, BS OFF Kaiserlei …011, BS OFF Ledermuseum …012, BS OFF Marktplatz …013, Kunde « Infrago », ln_modus infrago_buero, 1 Los de 17 positions chacun). OF-1, OF-2 et OF-3 sont posés, et leurs clés AN.
À faire :
- Vérifier le circuit ENTIER, en banc PGlite et Chromium, avec des données inventées : plan → LN préparé au modèle InfraGO Büro → correction → signature bureau sur le pad → Freigabe → numéro F/K/L/M-AAAA-NNNN → e-mail Graph avec le message standard → Verlauf → Nachtrag-Tracker et LV & Lose.
- Lister ce qui manque ou casse, et le corriger.
- Préparer pour la propriétaire une fiche « ce que tu dois saisir » : LN-Versand (Absender, Empfänger, Standardnachricht, Testmail), lettre LN F/K/L/M, case « Nachtrag-Modell », budget par Los, Bestell-Nr, Ansprechpartner.
- Le premier chantier commence le 14.12.

### Équipe D — CSS de TOUTE l'application : 3 agents
But : appliquer le cahier `DESIGN-PROJEKTE-LN-1204.md` à toute l'app, de façon harmonieuse, premium et raffinée (mots de la propriétaire), en tenant compte de TOUTES ses Anforderungen de présentation (ANFORDERUNGEN-WORTLAUT.md : grand écran comme avant, typographie du Planungsassistant, etc.).
- **Hors périmètre tant que M3 ne les a pas posés** (des postes de M3 les refont en ce moment) : `src/modules/projekte/**`, `src/modules/ln/**`, `PlanungsPanel .pa2-leer`, la bannière `.geld-banner .wchip` d'App.jsx, la barre d'onglets du module LN, `PlanVeraltetLeiste`.
- Répartition : 1) socle (jetons, composants partagés : onglets, puces, boutons, tuiles stat, tableaux, encadrés d'aide, icônes au lieu d'emoji) ; 2) Plan, Disposition, Personal, Material ; 3) Tagesbericht/Netz, Kraftstoff, Verwaltung, Chat, et le reste.
- Présentation seulement : aucun calcul, aucune donnée, aucun droit, aucun texte métier ne change.
- **Preuve obligatoire** : captures Chromium AVANT/APRÈS de chaque écran, en 390 et 1280, clair et sombre, dans `travail/M10/GRAND-CHANTIER/captures/`. L'agent regarde lui-même chaque image et remplit un tableau « défaut → corrigé, capture X ». Ajouter des bancs d'alignement. `design.schrift-einheitlich` reste vert. M3 regarde les captures avant de poser. Un banc vert ne suffit pas.

## 3. Rythme et remise
- Toutes les heures, une section datée dans `travail/M10/ETAT.md` : lots livrés (branche @SHA, bancs UTC et Berlin, migrations dans l'ordre, edges, clés et ordre d'allumage), lots en cours, questions à la propriétaire.
- Ne pose rien : envoie les SHA à M3 via le bus. M3 fait la relecture indépendante, puis la pose staging → prod avec cmp paie et allume les clés.
- Fin de mission : une branche d'intégration par équipe sur la prod du moment, plus `AUDIT-1204.md`, plus la fiche Offenbach pour la propriétaire, plus toutes les captures.
