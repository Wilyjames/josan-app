# CONSIGNE PROFILS-A 1111 — commune aux 12 fenêtres de M2.chef-profils-a (n°43–46 enrichis)

Chef : M2.chef-profils-a. Ce fichier fait foi pour la méthode ; le chef peut l'amender (relis-le au début de chaque tour :
`git fetch origin m2/chef-profils-a-1111 && git show origin/m2/chef-profils-a-1111:CONSIGNE-PROFILS-A-1111.md`).

## 1. Ce qu'on fait
Second passage EN LOCAL par profil sur l'app FONDUE : d'abord la candidate du train 30
(`origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09), puis le DELTA à chaque nouveau train
(INFO « TRAIN n en prod @<tête> » → `git merge` de la nouvelle tête dans ta branche, jamais rebase ; on rejoue les
écrans touchés : `git diff --name-only <ancienne tête> <nouvelle tête>` ; on redonne les chiffres « après »).
M2 TROUVE et PROUVE. Il ne corrige PAS le code de l'app (un module = un propriétaire, AGENTS §4).

## 2. Les 3 axes
- **F** = fonction, clause par clause de `docs/ANFORDERUNGEN-WORTLAUT.md`, pour chaque écran du profil (chaque bouton,
  chaque champ, vide / long / emoji / valeurs limites, retour arrière, rechargement, lien profond) + CSS dans les 3 tailles
  390×844, 820×1180, 1440×900 (Mitarbeiter : aussi 360×740) : débordement horizontal (`scrollWidth > clientWidth`),
  taille de police des champs ≥ 16 px (sinon iOS zoome), safe-area (`env(safe-area-inset-*)`), contrastes (≥ 4,5:1 texte),
  couleurs/espaces hors tokens, cibles tactiles ≥ 44 px, textes coupés, tableaux qui débordent.
- **L** = lenteur MESURÉE écran par écran, sur le build de PROD local : temps jusqu'à l'écran utilisable (navigation →
  dernier contenu utile peint et cliquable), nombre et poids des requêtes (dont doublons et requêtes en cascade),
  nombre de rendus React (Profiler ou compteur de commits), chunks chargés et leur taille (brut / gzip), tâches longues
  > 50 ms, à froid et à chaud, CPU ×4 pour le téléphone. Chiffres « avant » = candidate ; « après » = chaque train.
  Serveur derrière l'écran : pour chaque filtre/tri, l'index existe-t-il (lire `supabase/migrations`, EXPLAIN sur le
  PGlite du banc), RPC lentes, N+1, `select *`, pagination absente.
- **C** = collisions : double envoi (double tap, Entrée ×2), deux utilisateurs sur la même ligne (deux contextes
  Playwright), temps réel qui écrase une saisie en cours, file hors ligne rejouée deux fois, courses entre onglets,
  réponse lente qui arrive après une seconde action, perte de saisie au changement d'onglet/rotation.

## 3. Méthode locale (réutilise les outils des parcours, ne réinvente pas)
- Lis d'abord 2–3 rapports de parcours de TON profil : `git fetch origin a/parcours-NNN-1111 && git show FETCH_HEAD:docs/PARCOURS-1111/NNN.md`
  (têtes : `git show origin/coord/uebergabe:CHEFS-1111/TETES-1111.md` ; relevés `groupe-1.md` … `groupe-7.md`).
  Ils disent comment l'app a été lancée : build de prod local (`vite build`, variantes `VITE_MA_SCHLANK=aus` / `an`),
  monde de banc `scripts/r33/boot-bank/welt.mjs` (PGlite, toutes les migrations, comptes `p-rolle-<rôle>@bank.test`),
  PgRest local `scripts/r33/boot-bank/pgrest.mjs`, Playwright/Chromium préinstallé (`require('playwright')`, pas de
  `playwright install`), réseau bloqué hors 127.0.0.1 (compte les requêtes étrangères : il en faut 0). Lance le banc avec `TZ=UTC`
  (remarque du parcours 001 sur `welt.mjs`).
- Personne n'ouvre l'app du staging ni de la prod. Aucune lecture de base distante.
- ANTI-RÉPÉTITION : avant de signaler une faute, cherche-la dans les 100 parcours et les revues
  (`git grep` sur les branches `a/parcours-*`, `a/rev-*`, et `DECISIONS-1111.md`, 35 décisions acquises). Si elle y est :
  cite son n° existant (ex. P001-3) dans ton document, ne crée PAS de nouveau n°, ne la route pas une seconde fois
  (dis seulement si elle est encore là sur la candidate).

## 4. Ce que tu écris (et rien d'autre)
- `RAPPORT-<branche avec - à la place de />.md` à la racine (fait, fautes, chiffres, bancs + codes nus, POINT D'ARRÊT).
- `docs/PROFILS-1111/<profil>-<axe>.md` : écran par écran — ce qui est joué, tailles, mesures, fautes.
- Bancs NEUFS `.rouge` : vitest `src/__tests__/profils-1111/<profil>-<axe>-*.rouge.test.js` ; sondes Playwright
  `scripts/profils-1111/<profil>-<axe>-*.mjs`.
- Relevés de mesure : JSON courts dans `docs/PROFILS-1111/mesures/<profil>-<axe>-*.json`. Pas de capture lourde : < 2 Mo par branche.
  Aucun nom de personne, aucune donnée de paie personnelle (ni dans un JSON, ni dans une capture).
- Tu ne modifies AUCUN fichier de l'app, aucune migration, aucun banc existant. On ne monte jamais une borne de banc.

## 5. Numéro et routage de chaque faute (par le bus, type RENDU, sujet « FAUTE <n°> … »)
N° : `PR-<profil>-<axe>-NN` (ex. PR-ma-f-01, PR-dispo-l-03). Corps du message : n°, gravité (BLOQUANT / MAJEUR / mineur),
écran et geste, obtenu → attendu (clause du Wortlaut), fichier:ligne, texte exact, correction proposée, mesure avant,
banc `.rouge` + sa branche et sa tête. Destinataire (`--a`) :
- `src/legacy/App.jsx` → A.u-app2 · `src/styles.js`, `src/styles/` → A.u-styles · `src/lib/roles.js` → A.u-roles
- `src/lib/**` → la fenêtre A.l-* qui tient le fichier (AGENTS §1), sinon A
- lenteur globale (bundle, chunks, démarrage) → A.l-perf
- un module → son propriétaire chez M1 (AGENTS §4 : tableaux M1.chef-modules et M1.chef-revues)
- serveur (RLS, index, RPC, edge) → M2.chef-serveur
Une faute = un message. Après l'envoi, note dans ton RAPPORT : n°, destinataire, id du message, état
(routée / VERDICT reçu / prouvée sur le train n). Quand le VERDICT dit « fondu au train n » : rejoue ton banc `.rouge`
sur la tête du train ; vert → « prouvée » ; rouge → rouvre (nouveau message, même n°).

## 6. Rythme
Push toutes les 20 min. Premier document poussé dans la première heure (même partiel). À chaque tour : lis ta boîte
(`lire --moi <ton adresse>`), ack chaque message traité. Fini (tous les écrans du profil joués sur la dernière tête, toutes
les fautes routées) : POINT D'ARRÊT « fini, en attente du prochain train », et dis-le au chef par le RAPPORT.

## AVENANT 1 (11.11 03:58Z, reçu du coordinateur M2)
1. Aucun commit NEUF avec une ligne Co-Authored-By ni un nom de modèle. Rien de poussé n'est réécrit.
2. Adresses des fichiers partagés : `git show origin/coord/bus-1111:annuaire/A.md` donne, fichier par fichier, la SEULE fenêtre A qui écrit chaque fichier. Les RENDU « FAUTE … » vont directement à cette adresse.
3. URGENT (ordre de Wilfrid ~03:50Z : « hotfix css Team dispo (computer et tel) ») : la fenêtre **M2.hotfix-team-css** tient Kommunikation → Team (7 onglets) ; A fait un train express 30b.
   - M2.p-dispo-f et M2.p-tl-f ne refont PAS Team : elles commencent par les AUTRES écrans ; une faute CSS vue dans Team → message bus à M2.hotfix-team-css (pas de fiche à part).
   - M2.p-ma-f regarde TOUT DE SUITE Team côté Mitarbeiter au téléphone 360 et 390 et envoie ses fautes CSS à M2.hotfix-team-css en `--prio haute` (urgent).
4. DECISION P023-D1 (M1, adoptée) : les montants Kraftstoff seront masqués à l'Einsatzleitung aussi dans le Wochenplan (App.jsx:11094) et Fuhrpark, derrière un interrupteur AUS. Ce n'est PAS une faute neuve ; M2.p-dispo-f la prouvera AUS puis AN quand elle sera dans un train.
5. Le monde de banc se lance avec `TZ=UTC` (welt.mjs décale les semaines d'un jour sinon — P013-F6, corrigé par le lot H, pas encore dans le train).

## AVENANT 2 (11.11 04:12Z, reçu du coordinateur M2) — DOUBLONS et mesures
1. Une règle de `styles.js`, d'`App.jsx` ou de `src/lib` est GLOBALE, pas propre à un profil. AVANT tout RENDU vers un fichier partagé :
   `node $SCRATCH/bus.mjs suivi --moi M2 --n 200 | grep <fichier ou mot-clé>`. Si la règle est déjà signalée (par n'importe quelle
   fenêtre M2) : on n'ouvre PAS de fiche ; on note dans son RAPPORT « = <n° existant> » ; seulement si son écran apporte un fait
   neuf (autre ligne, autre taille), on écrit au même destinataire avec `--reponse-a <id de la fiche>`.
2. Fiches de référence déjà ouvertes chez A.u-styles : **PR-tl-f-01** (champs < 16 px au téléphone, styles.js:4388–4389) et
   **PR-tl-f-02** (texte en slate2, contraste). Personne ne les renvoie (ni p-ma-f, ni p-dispo-f, ni p-lohn-f).
3. De A (04:06Z) : la prod ne se lit pas (même en comptages). Les LENTEURS se mesurent sur le jeu GONFLÉ local (86 MA, 2 ans),
   en marquant « taille réelle inconnue » ; donne aussi le chiffre sur le petit monde de banc si tu l'as déjà.
4. Train 30 : A corrige 10 rouges neufs du banc entier avant le deploy ; ce ne sont pas des fautes de profils.

## AVENANT 3 (11.11 04:20Z, coordinateur M2) — JAUGE d'usage du compte (remise à zéro 20:00Z)
1. Push MAINTENANT, puis toutes les 20 min ; RAPPORT avec POINT D'ARRÊT à jour. Rien hors de git.
2. Ordre de priorité si l'usage manque : p-ma-f (Team au téléphone) et les axes C, puis F, puis L.
3. Axes L : 3 passages au lieu de 5 ; faire le « avant » sur le jeu gonflé, pousser, router les fautes, puis S'ARRÊTER
   (POINT D'ARRÊT « avant fait, en attente du prochain train »).
4. Économie : pas de relecture inutile de gros fichiers, pas de sous-agents, pas de capture.
