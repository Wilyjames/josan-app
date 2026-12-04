PASSATION C3 (mail-verlauf) — donnée par l'ancien agent Fable 5.2 à 13:2x UTC, recopiée telle quelle par M10. Rien écrit sur le disque depuis l'ordre d'arrêt, aucun banc lancé.

État git : branche m10/c-mail-verlauf-1204 @4e111503b7 (poussée, base ecb654f141), worktree /home/user/wt/c-mail-verlauf, commit « WIP passation », auteur M10-C3, 0 ligne d'attribution. 5 fichiers de bancs, 0 code applicatif, 0 migration, 0 clé, 0 fiche.

1. FICHIERS (tous dans src/modules/projekte/lnVersand/__tests__/)
- offenbach-mail-1204-welt.js — fini. Décor : PGlite (basisAufbauen), ln-mail/index.ts transpilé et joué tel quel (3 imports remplacés par les mêmes modules), client Supabase du banc sur PGlite, Graph simulé.
- offenbach-mail-1204-pglite.test.js — fini (27 cas verts) : Testmail, Vorschau, envoi manuel, idempotence, Termin du lundi, échecs Graph, reprise, règle d'or, erneut, numéros F/K/L/M, Verlauf des réglages.
- offenbach-mail-1204-schirm.test.jsx — fini (4 cas verts, onglet Verlauf rendu).
- offenbach-mail-1204-defauts-schirm.test.jsx — fini (3 cas rouges voulus : D-C3-8, D-C3-9).
- offenbach-mail-1204-defauts-pglite.test.js — ÉCRIT, JAMAIS LANCÉ (8 cas, D-C3-1 à 7). Ses rouges ne sont donc pas prouvés.
- NON ÉCRITS : /home/user/rapports/C/DEFAUTS.md (mes entrées), /home/user/rapports/C/mail-verlauf.md, aucun RELAIS.

2. BANCS LANCÉS
- `TZ=UTC flock /tmp/m10-banc.lock npx vitest run …/offenbach-mail-1204-pglite.test.js --maxWorkers=1` → 27/27 verts (8,5 s). Berlin : pas lancé.
- `TZ=UTC npx vitest run …/offenbach-mail-1204-schirm.test.jsx …/offenbach-mail-1204-defauts-schirm.test.jsx --maxWorkers=1` → 4/4 verts ; 3/3 rouges (attendus). Berlin : pas lancé.
- Preuve « rouge » du banc vert (code de l'edge volontairement cassé puis rejoué) : mise en file sous le verrou, ARRÊTÉE avant de démarrer. Les 2 fichiers cassés (ln-mail/index.ts, kern.js) ont été restaurés par git checkout ; `git diff HEAD -- supabase` vide, vérifié. Le banc vert a été vert du premier coup : sa non-vacuité reste à prouver.

3. RESTE À FAIRE, DANS L'ORDRE
a) Lancer defauts-pglite (UTC) et vérifier que chaque cas est rouge pour la cause annoncée ; corriger le banc sinon.
b) Preuve de rouge du banc vert (ex. casser anhangName, retirer la cloche d'échec, ne plus garder la boîte du 1er essai → rouges attendus), puis restaurer.
c) Les 4 fichiers de bancs en TZ=Europe/Berlin, pglite sous verrou.
d) Ajouter les défauts en fin de /home/user/rapports/C/DEFAUTS.md.
e) Rapport /home/user/rapports/C/mail-verlauf.md ; commit, push.

4. DÉFAUTS (lecture du code ; prouvés par banc seulement D-C3-8 et D-C3-9)
- D-C3-1 (haut) : l'Absender « Zuständig (Standard) » de la portée Standard n'est jamais utilisé. index.ts:78-88 (projektSicht ne lit que la ligne du projet, globalSicht sans zustaendig), kern.js:288-289. L'écran le propose : LnVersandSchirm.jsx:136-147. Effet : projet sans zuständige propre → kein_absender.
- D-C3-2 (haut) : le Termin du lundi échoue en silence si aucun Absender prêt ou aucun destinataire : index.ts:115 (retour sans cloche ni ligne), :212 (période marquée « gelaufen » avant l'envoi), :221-222 ; kern.js:290-292.
- D-C3-3 (haut) : échec du jeton Microsoft pendant l'envoi : ligne « fehler » mais aucune cloche. index.ts:144.
- D-C3-4 (haut) : après un échec, « Erneut senden » réussi puis reprise automatique = même LN envoyé deux fois. index.ts:104 (les lignes erneut sont ignorées), :201-206, :403 ; 20261203001200_ln_mail.sql:391-404.
- D-C3-5 (moyen) : un LN Büro sans numéro (projet sans lettre, état actuel de la prod) part sans « [LN …] » et sous « LN-<id>.pdf ». kern.js:158-163, lnMailRegeln.js betreffBauen, index.ts:123.
- D-C3-6 (moyen) : {Baustelle} vide pour les projets tels que créés en prod (pas de champ baustellen) → texte « (, G0115…) ». index.ts:81, lnMailRegeln.js:18.
- D-C3-7 (bas) : un Testmail en panne passagère (503, délai) met une adresse « ok » à « abgelehnt ». index.ts:373-374, 20261203001200_ln_mail.sql:509-520.
- D-C3-8 (bas, PROUVÉ) : le Verlauf ne montre ni l'adresse expéditrice ni le message-id. LnVersandSchirm.jsx:311-315 ; lnVersandDaten.js:40 (message-id non lu).
- D-C3-9 (moyen, PROUVÉ au niveau source) : « ajuster le texte de cet envoi » n'a aucun chemin à l'écran. LnVersandSchirm.jsx:269, :287 (le serveur accepte « text », banc vert).
Soupçons sans banc :
- « Jetzt versenden » après un échec répond « Keine freigegebenen LN » : index.ts:403.
- « erneut » embarque aussi des LN jamais partis, qui repartent au Termin suivant : index.ts:403 + :104.
- CC/BCC du projet ignorés si le projet n'a pas de To : kern.js:62-66.
- Envoi en plusieurs parties : seule la conversation de la partie 1 est relue : kern.js:126-129, index.ts:166.
- Échec du jeton au Testmail affiché « Adresse nicht freigegeben » : index.ts:373.
- Commentaire périmé (Vault = clé service_role) : index.ts:11.
Ce qui tient (banc vert) : aucun repli vers une autre boîte sur 403, MS_SENDER_MAILBOX jamais lu, reprise dans la même boîte sans double envoi, règle d'or rejugée, destinataires comptés et hachés, numéro identique objet/fichier/journal.

FAITS INVISIBLES SUR LE DISQUE
- Dans le décor, graph.gesendet() compte aussi les tentatives échouées ; graph.postfach = messages réellement partis.
- gesendet_am vient de l'horloge réelle de PGlite, l'horloge JS est figée au 21.12 : une cloche « erinnerung » apparaît au 2e tic (sans effet sur les assertions).
- Au-delà de 11 LN l'objet ne porte que le 1er numéro + « (+n) » (voulu par le code ; semaine type = 21 LN).
- Périmètre : lnVersand/** et l'edge ln-mail sont à M12 ; toute correction de C5 se vérifie par git merge-tree contre sa branche.
- Aucun fichier temporaire à moi à supprimer.
- Sources NON lues en entier : docs/NACHTRAG-TRACKER-SPEC.md lignes 536-869 ; docs/schalter/projekte-nachtrag-tracker.md ; ANFORDERUNGEN-WORTLAUT (grep seul : aucune section sur l'e-mail du LN) ; CMP-PAIE-1122 (entrées 1196-1327 seulement).

5. QUESTIONS
- Propriétaire/M3 : D-C3-5 — refuser l'envoi d'un LN sans numéro, ou l'envoyer avec avertissement ?
- Propriétaire : D-C3-6 — la Leitung saisit la Baustelle (Bahnhof) de chaque projet, ou le texte standard s'adapte ?
- M3 : la trace doit-elle aussi entrer dans le Verlauf du document LN lui-même (« LN per E-Mail versendet ») ? La migration ne touche pas state:dokumente (20261203001200:30).
- M3 : D-C3-8 — expéditrice et message-id attendus à l'écran, ou le journal en base suffit ?
