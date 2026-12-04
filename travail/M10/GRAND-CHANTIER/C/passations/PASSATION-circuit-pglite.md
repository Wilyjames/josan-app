PASSATION C1 (circuit-pglite) — donnée par l'ancien agent Fable 5.2 à 13:2x UTC, recopiée telle quelle par M10.

Rien n'est livré : aucun commit, aucun push, aucun rapport, aucune entrée dans DEFAUTS.md. Depuis l'ordre « n'écris rien », je n'ai rien écrit ni lancé (lecture seule du résultat de ma dernière sonde).

**1. Fichiers** (worktree `/home/user/wt/c-circuit-pglite`, branche `m10/c-circuit-pglite-1204` sur ecb654f141, tout en non suivi)
- `src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-pglite-welt.js` : écrit en entier (monde + gestes), mais avec trois erreurs connues :
  - `lnGebaeren` passe par `neuesDokument`, qui ne garde pas `lnProjekt` / `lnSchicht`. La fiche arrive au serveur sans projet, donc `mailLns` rend `[]` et rien ne part. Il faut les reposer sur la fiche, comme le fait la vraie porte (`ablage.js`, non lue sur ce point).
  - `planSchreiben` : la porte répond `kv:"client"` et `plan:week:<tag>` n'existe pas en KV. Il faut soit écrire la copie KV comme le client, soit lire les tables.
  - `kvSchreiben` rend le code maison `KEIN_TREFFER` quand la RLS ne laisse écrire aucune ligne ; ce n'est pas un SQLSTATE.
- `src/__tests__/offenbach-circuit-1204/_sonde.test.js` : sonde temporaire, à supprimer.
- Pas commencés : `offenbach-circuit-1204-pglite.test.js` (circuit avec assertions), `offenbach-circuit-1204-pglite-defauts.test.js` (bancs rouges), `/home/user/rapports/C/circuit-pglite.md`, les entrées de `/home/user/rapports/C/DEFAUTS.md`.

**2. Bancs lancés** (TZ=UTC seulement, jamais Berlin)
- `TZ=UTC flock /tmp/m10-banc.lock npx vitest run src/__tests__/offenbach-circuit-1204/_sonde.test.js --maxWorkers=1`, trois passages, 1/1 chacun. C'est une sonde sans assertion : « passed » ne prouve rien.
- Durée ≈ 21 s, mais 10 à 30 min d'attente au verrou.
- Résultat du dernier passage : `/tmp/claude-0/s/978880248723/scratchpad/c1-diag.txt`. L'agent de remplacement a pu le réécrire en relançant la sonde.

Ce que la sonde a montré :
- Garde Leitung : projektmanager qui pose `ln_modus` ou `nachtragModell` → 42501 ; chefin passe. Lettre « ff » → 22023 ; « F » passe.
- `ln_nummer_ziehen` sans lettre → P0002. Avec lettre, sous einsatzleiter → 1, soit F-2026-0001 ; `ln_nummer_zuordnen` → true ; le journal porte `ln_id`.
- `dokument_setzen` accepte naissance (EL), correction, signature et Freigabe (lnb).
- Client : Freigabe refusée avant la signature bureau (`unterschrift_vor_freigabe`), permise après ; EL refusé sur la zone `ln_management` ; correction après signature refusée (`inhalt_unterschrieben`).
- `ln_mail_lns` : `freigegeben` false avant la Freigabe, true après, avec `datei_id` ; `zustand` reste « Entwurf ».
- `verlauf_anhaengen` sous lnb → `{neu:1}`.
- Réglages mail : chefin écrit ; période vue le lundi 21.12 = 2026-W51.
- `modellStand` : 17 positions, `ln: []`. Un Abruf saisi par projektmanager est accepté et sort « RE fehlt ».
- Jamais exercés : l'envoi (faux Graph), la file `ln_mail_versand`, l'idempotence, les Nachträge.

**3. Reste à faire, dans l'ordre**
1. Corriger les trois erreurs du fichier welt.
2. Écrire le banc circuit : projet → plan → naissance + numéro → correction → signature → Freigabe → `ln_mail_lns` → file `ln_mail_versand` (laeuft → gesendet) → idempotence → Verlauf → modèle Nachtrag / LV & Lose (Abruf RE fehlt → RE offen → Bezahlt ; Nachtrag eingereicht → genehmigt, gardes 42501 et 23514).
3. Écrire le fichier des bancs rouges, un par défaut ci-dessous.
4. Passer UTC et Berlin sous verrou.
5. Supprimer `_sonde.test.js`, commit M10-C1 fichier par fichier, push.
6. Ajouter les défauts en fin de DEFAUTS.md, puis le rapport.

**4. Défauts — aucun n'a encore de banc rouge**
- D1, constaté à la sonde : aucun pont LN freigegeben → `los.abrufe`. La ligne ne naît que par saisie manuelle (`NachtragModellPanel.jsx:278`, `LvLosePanel.jsx:169`) ou par import (`lvImport.js:66`). Le lnb ne peut pas écrire `state:projekte` (RLS), donc pas saisir le LN dans le Los.
- D2, lu, non éprouvé : le serveur ne juge pas la signature `ln_management`. `ln_mail_lns` (`20261203001200_ln_mail.sql:294`) et `ln_mail_versand_beginnen` (`:360`) ne la regardent pas ; la garde est au client seul (`ablage.js:1028`).
- D3, serveur constaté, client lu : le numéro n'est tiré qu'à la naissance (`LnwTab.jsx:341`, `planFolger.js:306`). `lnNummerNoetig` (`lnNummerKern.js:76`) n'a aucun appelant. Un LN né avant la pose de la lettre reste sans numéro ; d'après le journal des poses, les 4 projets prod n'ont pas de lettre.
- D4, constaté à la sonde : `{Baustelle}` du message standard est vide. `supabase/functions/ln-mail/index.ts:81` lit `p.baustellen`, champ absent des projets posés.
- D5, lu : sans `lnProjekt` sur la fiche, le repli se fait par A-Nummer seulement (`lnGehoertZuProjekt` dans `supabase/functions/ln-mail/kern.js`). Les projets prod ont `anrs: []`, et `ln_mail_lns` ne rend pas le `pnr` : un tel LN ne part jamais. À vérifier d'abord : la vraie naissance pose-t-elle toujours `lnProjekt` ?
- D6, lu : l'edge ln-mail n'appelle jamais `verlauf_anhaengen`. La trace d'envoi vit seulement dans `ln_mail_versand`. Écart à la spec OF-2 (« Verlauf : LN per E-Mail versendet »), à recouper avec C3.
- D7, latent : `ln_mail_lns` lit le texte `app_state` de `state:dokumente` (`20261203001200_ln_mail.sql:304`). Si `dokumente:blob = nachzug` s'allume un jour, ce texte a jusqu'à 1 min de retard, y compris pour une Freigabe retirée. ETAT-CIBLE le donne AUS en prod ; non vérifié (lecture prod interdite).

Autres faits invisibles sur le disque :
- Le scratchpad est partagé entre agents. J'ai fait une fois `rm -f` sur `scratchpad/sonde.txt`, qui portait peut-être la sortie d'un autre agent (lignes de type C4). Mes lignes y sont préfixées READ_FROM / FN / KEYS / DOM / RP / PROFILES.
- Fichiers temporaires à supprimer : `_sonde.test.js`, `scratchpad/c1-diag.txt`.
- Monde PGlite après migrations : `read_from` ne porte que `planung`, `schreib_zeile.plan_week`, `schreib_zeile.plan_index`. `state:dokumente` n'existe pas (le fichier welt le crée vide). Le droit `sonder.ln_mail_senden` et les revoke/grant de 001200 sont à rejouer (le fichier welt le fait).
- Non lu en entier : `ANFORDERUNGEN-WORTLAUT.md` (lu : clauses 107, 233, 238, 257, 263, 314, 337 ; section du 05.08 Projekte & Nachträge par grep seulement), `CMP-PAIE` (150 dernières lignes), fiches nachtrag-autor-glocke / g24 / glocken, `ablage.js`, `planFolger.js`, la fin de `index.ts`.

**5. Questions ouvertes**
- Propriétaire : le LN freigegeben doit-il entrer seul dans le Los (quantités par position), ou la saisie reste-t-elle manuelle, et par qui ?
- Propriétaire / M3 : la signature bureau doit-elle être jugée aussi au serveur avant l'envoi ?
- Propriétaire / M3 : un LN né avant la lettre doit-il recevoir son numéro après coup ? Sinon, poser F/K/L/M avant toute planification du 14.12.
- M12 / M3 : source de `{Baustelle}` pour ces projets ; faut-il un repli par Projekt-Nr quand `lnProjekt` manque ?
- M3 : état réel en prod de `dokumente:blob` et de `schreib_zeile.dokumente`.
