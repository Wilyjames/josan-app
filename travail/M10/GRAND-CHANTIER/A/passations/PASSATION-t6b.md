PASSATION A14 (lot t6b, branche m10/a-t6b-1204, worktree /home/user/wt/t6b) — donnée par l'ancien agent Fable 5.2 à 13:2x UTC, recopiée telle quelle par M10.

Depuis l'ordre « n'écris rien » : rien écrit sur le disque, aucun commit, aucun push, aucun banc lancé. La première demande (RELAIS + commit WIP) a été annulée avant exécution : il n'existe ni RELAIS-t6b.md, ni commit WIP, ni rapport t6b.md de ma main.

1. FICHIERS
- Finis et commités (commit 89a3b6a848, local, JAMAIS poussé ; base ecb654f141) :
  · src/modules/tagesbericht/__tests__/_signal-kanal-aus-szenen.js (scènes Cockpit / Cockpit « nicht gelesen » / onglet, carte de clés de prod) ;
  · src/modules/tagesbericht/__tests__/fixtures/netz-signal-kanal-1204-aus.json (md5 + longueurs pris sur la base, identiques UTC et Berlin ; rôle Leitung et rôle einsatzleiter).
- Écrits par moi, NON commités, JAMAIS joués contre une base :
  · supabase/migrations/20261204200800_netz_signal_kanal.sql (737 lignes) : 4 tables (netz_signal_kanaele, _kanal_versionen, _kanal_zustellung, _kanal_uhr), 14 fonctions netz_signal_kanal_*, et netz_motor_ausfuehren = corps de 20261202000400 (lignes 199–320) + 18 lignes marquées « -- lot t6b ». Ce qui manque : la preuve qu'il se joue (syntaxe et sémantique non vérifiées), tout banc.
  · supabase/rollback/20261204200800_netz_signal_kanal_inverse.sql (173 lignes) : refuse 55000 si clé AN, si une ligne digest attend, si un job pg_cron appelle encore netz_signal_kanal_ticken ; remet le corps de 000400 ; les tables restent. Jamais joué.
- Tous les autres fichiers non suivis ou modifiés du worktree (SignalKanalKarte.jsx, signalKanal.js, zwillingSignalKanal.js, les 5 bancs netz-signal-kanal / zwilling-signal-kanal, la fiche docs/schalter/netz-signal-kanal-1204.md, ETAT-CIBLE.md/.json, NetzCockpit.jsx) ne sont PAS de moi : je ne les ai ni écrits ni lus.

2. BANCS LANCÉS
- Génération de l'empreinte AUS sur la base (vitest, fichier temporaire supprimé avant le commit), TZ=UTC et TZ=Europe/Berlin : md5 identiques dans les deux fuseaux (valeurs dans la fixture commitée).
- Sonde temporaire `flock /tmp/m10-banc.lock env TZ=UTC npx vitest run src/modules/tagesbericht/__tests__/tmp-sonde-t6b.test.js --maxWorkers=1` (monde PGlite + volume + un passage du moteur) : 8 min 48 d'attente du verrou, puis ROUGE en 16 s, erreur PGlite dont je n'ai PAS lu le message (sortie coupée). Cause non établie. Deux candidates : (a) ma migration ne se joue pas (weltAufbauen joue tous les fichiers de supabase/migrations) ; (b) la sonde elle-même (une requête fautive attrapée dans une transaction ouverte, qui annule les suivantes).
- Second lancement de la même sonde (pour lire l'erreur) : il attendait le verrou, je l'ai arrêté (TaskStop) à la passation ; aucun résultat, il ne tient plus le verrou.
- Aucun banc serveur, client, voisin, ni build lancé. Berlin : rien d'autre que l'empreinte.

3. RESTE À FAIRE, DANS L'ORDRE
a. Jouer la migration dans PGlite et lire l'erreur éventuelle ; corriger.
b. Banc serveur PGlite (rouge avant, vert après) : AUS = hier (RPC 55000 avant toute lecture ; prosrc sans les lignes « -- lot t6b » = corps de 000400 ; passage au volume identique à la base, réglages posés, clé absente) ; AN : glocke / digest / still, report par heures calmes, plafonds inchangés, Ja de la Leitung sonne, passage de délivrance, droits 42501, Übernehmen 55000 / PT409 / 22023, Zurücksetzen, objets / RLS, inverse aller-retour.
c. Client : fichier de clé, jumeau pur + banc, carte + banc jsdom, 1 import + 1 montage dans NetzCockpit.jsx, banc AUS md5 contre la fixture commitée.
d. Fiche, ETAT-CIBLE.md/.json (entrée read_from|netz:signal_kanal_1204, exigée par le banc t12), bloc 20261204200800 dans supabase/baseline/manifest-abweichungen.json, listes des bancs (tête de N34 dans netz-motor-2-1201-pglite.test.js ; liste NACH de vertretung-pglite.test.js).
e. Bancs voisins UTC + Berlin sous flock (netz-motor-1201/2/3, netz-perf-1202, gleichlauf-1201, signal-schwelle, t12-etat-cible, netz-cockpit-1202, bancs AUS des lots L/R/QV-2/S, audit-schirm-rendu, eslint) ; `npx vite build` = 140 assets ; `node scripts/db-manifest.mjs vergleich`.
f. Commits signés M10-A14 <m10@bus> sans ligne d'attribution, `git push -u origin m10/a-t6b-1204`, rapport /home/user/rapports/A/t6b.md.

4. FAITS INVISIBLES SUR LE DISQUE
- Clé prévue, serveur ET client : netz:signal_kanal_1204 (AUS).
- Décisions portées par la migration : canal et heures calmes ne valent que pour p_wer = 'motor' (le Ja de la Leitung sonne comme hier) ; en digest / still, empfaenger et glocken_tag sont écrits comme hier, donc netz_motor_ticken (non redéfinie) compte les deux plafonds à l'identique et un geste non sonné consomme sa place ; conséquence non corrigée : le compteur « glocken » du journal d'un passage compte aussi ces gestes. Heures calmes : faellig_ab porté à la fin de la fenêtre et retour 'wartet' ; chaque geste reporté coûte une unité de max_aktionen_pro_lauf dans le passage. Digest ramené à glocke si le battement du passage de délivrance a plus de 2 h.
- L'égalité « sans les lignes -- lot t6b = corps de 000400 » n'est vérifiée que par un assert du générateur, pas par un banc.
- Scratch /tmp/claude-0/s/978880248723/scratchpad/mig/ : kopf.sql, bau.py, inv.py. NE PAS relancer bau.py ni inv.py : ils écrasent la migration et l'inverse du worktree, et kopf.sql ne contient pas deux retouches d'en-tête faites après coup. À supprimer, avec fixture-gen.test.jsx, fix-UTC.json, fix-Europe_Berlin.json, p7.txt du même scratchpad.
- tmp-sonde-t6b.test.js n'est plus dans le worktree ; ce n'est pas moi qui l'ai retiré.
- now() de PGlite = l'horloge réelle : un banc d'heures calmes doit calculer l'heure de Berlin dans la transaction du passage.
- Cron à poser par M3 (pas créé) : job netz-signal-digest, minutes 7,22,37,52, `select public.netz_signal_kanal_ticken()`. Ordre d'allumage prévu : migration → clé AN → cron → premier battement → digest sélectionnable.
- Dépendances : aucune branche livrée que j'ai regardée (G2, T2, T4+T5, T0, T13, T9, T10, train13-g1-attente) ne redéfinit netz_motor_ausfuehren. Le jumeau ne peut entrer ni dans reglerSimulation*.js (A13) ni dans netz_zwilling_verlauf (A1) : rejeu dédié, à déclarer comme écart au concept. Non vérifié : si audit-schirm-rendu exige une ligne déclarée pour la carte neuve.
- §0 : docs/ANFORDERUNGEN-WORTLAUT.md lu seulement par recherche de mots puis lecture des passages (lignes 15–40, 3760–3790, 9315–9330, 9395, 9539–9560), pas en entier. Retenu : une seule cloche pour tout, avec priorités et accusés de lecture ; digest matinal pour la direction (bonus retenu) ; une cloche par occurrence ; `hoch` vaut `wichtig`.

5. QUESTIONS OUVERTES
- Propriétaire : « still » / « digest » doivent-ils valoir aussi pour les escalades vers Leitung / GF (paliers 3 et 4) ?
- Propriétaire : heure de la Sammelmeldung fixée à 7 h (Berlin) — réglable ?
- Propriétaire : pendant les heures calmes le geste entier attend (l'étape suivante ne s'ouvre qu'à la fin de la fenêtre), pas seulement la cloche — accepté ? Des jours calmes (week-end) sont-ils voulus ?
- Propriétaire : un geste silencieux ou en digest consomme sa place dans les plafonds 3 / jour et 10 / passage — accepté ?
- M3 : nouveau job pg_cron netz-signal-digest ; nom de clé en « netz: » plutôt que « zwilling: ».
- M10 : le jumeau comme rejeu dédié hors reglerSimulation / verlauf (exclusivités A13 / A1) — accepté comme écart ?
