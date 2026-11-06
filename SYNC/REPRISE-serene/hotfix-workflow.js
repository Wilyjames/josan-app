export const meta = {
  name: 'hotfix-kaskade-baustelle',
  description: "HOTFIX priorité 1 : cascade de suppression d'une Baustelle fermée en cas d'échec (verrou des mois de paie illisible = arrêt) et sans reprise destructive automatique (avis visible, reprise explicite avec aperçu et plan inchangé), avec le lot H1 de l'audit de la prod (droit de l'acteur courant, Vorprüfung fermée, chats jamais vidés sur lecture ratée) ; base ca85b48a4, puis a1af85c58 et ed9777fb2",
  phases: [
    { title: 'Correctif', detail: 'test rouge, correctif, mutants, un commit sur ca85b48a4' },
    { title: 'Relecture', detail: 'deux relectures adverses, regards distincts' },
    { title: 'Reprise', detail: 'au besoin, un tour de correction et une relecture' },
    { title: 'Abandon', detail: 'lot séparé accordé : archiver une cascade ouverte (« abandonnée »), sur le commit du hotfix' },
    { title: 'Relecture abandon', detail: 'une relecture adverse du lot abandon' },
    { title: 'Portage', detail: 'les deux commits sur a1af85c58 et ed9777fb2' },
    { title: 'Vérification', detail: 'vérification de chaque portage' },
  ],
}

// BASCULE 548 (décision 9 de serene, 06.11) : les agents finis restent tels quels (cache) ;
// chaque autre agent tourne en claude-opus-5, avec la trace vraie dans ses commits.
const FAITS_548 = new Set(["hotfix:ca85"])
const NOTE_548 = "\n\nMODÈLE (clause 548 de Wilfrid : « Sonnet 5 et Opus 5, jamais 5.5 ») : tu tournes en Opus 5 (claude-opus-5). Tes commits finissent donc par ces deux lignes exactes, À LA PLACE de celles écrites plus haut :\nCo-Authored-By: Claude Opus 5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01CJuqpkV89sd4AC71H9msmg\nUn worktree que ta mission te fait REPRENDRE (par exemple W du hotfix, avec du travail non commité), tu ne le retires JAMAIS avant ton commit. Si un worktree que ta mission te fait CRÉER existe déjà, c'est celui d'un agent arrêté à l'instant (bascule de modèle ou consigne neuve), sans faute de sa part : regarde s'il contient quelque chose (git status, git log) ; si oui, sauvegarde-le d'abord sous le scratchpad (diff et tar) ; puis retire-le et recrée le tien."
const agent548 = (p, o = {}) => (FAITS_548.has(o.label) ? agent(p, o) : agent(p + NOTE_548, { ...o, model: 'claude-opus-5' }))

const S = args.scratch
const BASE = args.base
const B_REFONTE = args.refonte
const B_RETOUR = args.retour

const REGLES = `Dépôt git /home/user/josan-app (app React/Vite ; textes de l'app en ALLEMAND ; commentaires, bancs et commits en français).
INTERDITS ABSOLUS (règles du propriétaire et gel du staging) :
- aucune écriture, lecture ni requête vers une base réelle, le staging ou la prod : tout se joue en local, en mémoire (pglite, bouchons). La serrure réseau des bancs (setup-netzsperre.mjs) doit rester en place ;
- aucune suppression de données, aucun droit retiré ni changé, aucun fichier serveur (supabase/, fonctions), aucune migration, aucun SQL ;
- ni deploy (npm run deploy*, wrangler, deploy-guard), ni push, ni branche, ni PR, ni stash ;
- aucune donnée personnelle de paie : données d'essai inventées seulement ;
- ni l'aspect ni la coque : pas de CSS, pas de classe neuve ; la SEULE chose visible neuve permise est l'avis « Löschung unterbrochen – prüfen » et son bouton de reprise explicite, avec des classes qui existent déjà ;
- fichiers à compte de lignes fixe : src/legacy/App.jsx 22520, src/styles.js 21440, src/lib/roles.js 1901, LohnBereich.jsx 2807, NachweisTab.jsx 644, src/modules/lohn/nachweis.js 1373, src/lib/lohn.js 1441. Tu n'y touches PAS. Si l'avis exigeait une ligne d'App.jsx, ne commite rien et rends nature « besoin-app-jsx » avec la ligne exacte : le coordinateur doit le savoir d'abord ;
- jamais d'identifiant de modèle dans un commit ou un fichier.
Ne touche JAMAIS au worktree principal /home/user/josan-app : un autre agent y travaille. Tu n'y fais que des commandes git en lecture, plus \`git worktree add/remove\`, \`git sparse-checkout\` et \`git update-ref refs/serene/...\`.
Ton worktree est clairsemé, sous ${S}/hotfix/<ton dossier>/W : \`git -C /home/user/josan-app worktree add --no-checkout --detach <dossier> <rev>\`, puis \`git -C <dossier> sparse-checkout set --cone src scripts public\`, puis \`git -C <dossier> checkout --detach <rev>\`, puis un lien symbolique node_modules vers /home/user/josan-app/node_modules. N'ajoute docs/AUTOPILOT/V10, docs/AUTOPILOT/VT2609, docs/TEST-ULTIME ou supabase (lecture) QUE pour la chaîne LAUF 4 ou un banc qui les lit : le disque est compté. À la fin : retire le lien, puis \`git worktree remove --force\`.
Tests : un fichier à la fois, \`TZ=Europe/Berlin npx vitest run <fichier> --maxWorkers=1\`. La machine est chargée : un banc qui dépasse son délai se rejoue avant d'être compté.`

const CONSTAT = `LE DÉFAUT (trouvé par l'incident du staging de cette nuit, vérifié dans le code de la prod ${BASE}) :
(a) src/lib/baustelleCascade.js:889-904, kaskadeLohnmonateGesperrt(plan) : une erreur de lecture (\`error\` rendu par supabase.rpc("baustelle_lohnmonate_gesperrt")), une exception (catch vide), une réponse qui n'est pas un tableau, ou un client absent (\`!supabase || typeof supabase.rpc !== "function"\`) donnent [] : « aucun mois verrouillé ». La cascade continue alors et purge les données KV d'une Baustelle aux mois de paie clos. Le serveur ne protège que les TABLES ; les KV ne sont pas protégées.
(b) src/lib/baustelleCascade.js:2286, baustelleKaskadenWiederaufnehmen : la reprise automatique d'une cascade restée ouverte part au premier geste de toute session qui écrit \`plan\`. Le chemin : src/components/OfflineLeiste.jsx (kaskadenNachholenJetzt, vers la l.166, kaskadenNachholen → kaskadenVormerken), src/lib/kaskadeNachholen.js (kaskadenVormerken, kaskadenGeste), puis kaskadenWiederaufnahme (lib/kaskade-journal.js). Elle RECALCULE le plan depuis les semaines ACTUELLES (\`baustellenLoeschplan(await wochen(), { baustellen: namen })\`), puis baustelleSidecarsLoeschen(plan, { wiederaufnahme: true }). Sur le staging, elle a ré-indexé des données positionnelles (anwesen, ist, durchfuehrung, conf, conf2, psaq, rechnungzuordnung, lnanfragen, ln_postfach, planungsfaelle) sur de mauvais Kästen, vidé environ 60 chat:konv et détruit 5 photos. L'ENQUÊTE DE GATE-SWEEP, à lire en entier d'abord : SYNC/ETAT-gate-sweep.md, sections du 01:35 UTC (analyse) et du 01:45 UTC (plan de rétablissement), \`git -C /home/user/josan-app show origin/coord/sync-fenetres:SYNC/ETAT-gate-sweep.md\`. Ce qu'elle établit :
- le chemin : OfflineLeiste.jsx l.140-180 (kaskadenVormerken au montage, puis pointerdown/keydown isTrusted, une fois par onglet ; minuteur de la file toutes les 10 s, l.209) → kaskadeNachholen.js → baustelleKaskadenWiederaufnehmen (baustelleCascade.js l.2286) → baustelleSidecarsLoeschen (l.949), qui vérifie kaskadeVorpruefung puis kaskadeLohnmonateGesperrt (l.890), puis les branches : chat (l.1454 : chat:konv des Kästen retirés mis à null, ceux des Kästen suivants déplacés à l'indice décalé), dateien (l.1729 : sSet("file:"+id, null), le binaire quitte le bucket), dateiindex (fileindexZeilenEntfernen → d9_index_setzen), tabellen (l.1866 : baustellen_loeschlauf_oeffnen puis baustelle_tabellen_loeschen ; en cas d'erreur ou de refus, divergenz_setzen et la cascade CONTINUE), speicher (l.1999 : lotSchreiben d'une trentaine de state:* purgés ou ré-indexés ; en reprise, les semaines du plan ne sont PAS réécrites, \`!wiederaufnahme\` l.1966) ; la file : ausstandMerken (storage.js l.1099), ausstandSenden (l.1418) ;
- LA CORRUPTION : en reprise, le plan est recalculé sur des semaines qui portent TOUJOURS les Kästen de la Baustelle (elles n'ont pas été réécrites), et la ré-indexation positionnelle (anwesen, ist, durchfuehrung, conf, conf2, psaq, rechnungzuordnung, lnanfragen, ln_postfach, planungsfaelle, erinner, warueck, lnklaerung, chat:konv) a décalé les données du Kasten n+1 sur le Kasten n ;
- le serveur a REFUSÉ baustelle_tabellen_loeschen (Lohnmonat clos), mais la cascade a continué vers speicher ;
- le verrou des mois a été avorté par le harnais de test (une lecture non reconnue), et kaskadeLohnmonateGesperrt a laissé passer.
LE CORRECTIF DEMANDÉ (par le coordinateur, test rouge d'abord) :
1. FERMÉ EN CAS D'ÉCHEC : une erreur, une exception, une réponse illisible ou un refus de lecture du verrou des mois, pour L'UN QUELCONQUE des noms, ARRÊTE la cascade avec KASKADE_LOHNMONAT_ZU ou un refus nommé (une constante exportée, en allemand). Elle ne continue jamais. Cela vaut pour TOUS les appelants (baustellenLoeschplanAlle → plan.stopp, la suppression directe, la reprise) et AVANT toute première écriture, y compris celle de l'intention au journal. Le mode DEMO (DEMO, istGlobalDemo()) garde son comportement. Sans client Supabase hors DEMO : arrêt aussi (on ne peut pas lire, donc on ne supprime pas).
2. PAS DE REPRISE DESTRUCTIVE AUTOMATIQUE. La reprise ne part plus seule, ni au démarrage, ni au retour du réseau, ni au premier geste. Une cascade ouverte devient un AVIS visible, « Löschung unterbrochen – prüfen », pour la session qui a le droit de la reprendre (kaskadenNachholenErlaubt). La reprise ne se fait qu'à la demande explicite, après l'APERÇU (ce qui serait supprimé, par branche). Elle REFUSE (refus nommé) si le plan recalculé diffère du plan enregistré à l'ouverture de l'intention, et aussi si l'entrée n'a pas de plan enregistré (toutes les entrées d'avant le correctif). Si l'intention n'enregistre pas encore son plan, enregistre-le à l'ouverture (une empreinte stable du plan normalisé, ou le plan lui-même s'il est petit) : c'est un AJOUT de champ, rien n'est supprimé.
1 bis. Un REFUS ou une erreur du serveur à la branche tabellen (Lohnmonat clos ou autre refus) ARRÊTE la cascade avant la branche speicher. divergenz_setzen reste posé comme aujourd'hui. DÉCISION DU COORDINATEUR (01:33 UTC) : on NE réordonne PAS les branches dans ce correctif (le réordonnancement, avec toutes les gardes du serveur avant la première écriture destructive, part dans un lot à part au train 22). DÉCLARE en limite, dans le bloc « non couvert » du banc et dans le message, ce qui est déjà écrit quand tabellen refuse (chat, dateien, dateiindex passent AVANT tabellen), preuve à l'appui.
2 bis. Une reprise ne refait JAMAIS de ré-indexation positionnelle sur des semaines qui portent encore les Kästen de la Baustelle. Une reprise ne rejoue que ce qui est sûr, d'après l'état réel : les semaines réécrites ou non, et les branches déjà finies (erledigt). Sinon, elle refuse avec un refus nommé. C'est ce que gate-sweep attend : « reprise sans ré-indexation positionnelle ».
3. Aucune suppression de données dans le correctif, aucun droit retiré.
4. (§5 de gate-sweep, à VÉRIFIER) À 00:58:39-49Z, une écriture est arrivée au journal des cascades (state:kaskade_journal) et à la table kaskaden (updated_at 00:58:49.883 : reprises « alles », B07 et B05). C'était pendant une passe de test « --nur-lesen », qui dit 0 écriture transmise et 64 avortées. Hypothèse : une RPC, ou une requête que le client ou le harnais tient pour une LECTURE, écrit côté serveur. Fais l'inventaire de chaque appel réseau du chemin démarrage → geste → reprise (rpc, GET/POST PostgREST, storage). Pour chacun : comment le client le classe (lecture ou écriture : file, mode lecture seule, nurLesen ; storage.js et la liste qui décide), et ce que fait sa fonction côté serveur (lis supabase/migrations EN LECTURE : INSERT, UPDATE, upsert sur kaskaden ou app_state). Si une « lecture » écrit, c'est CONFIRMÉ : le correctif la classe en ÉCRITURE dans la garde du client, avec un test rouge d'abord. Aucune migration : si le serveur devait changer, ne le fais pas, dis-le dans ton rendu. Si ce n'est pas confirmé, dis exactement ce que tu as écarté et comment.
5. L'outil qui marque une cascade ouverte « abandonnée » est ACCORDÉ par le coordinateur, mais en LOT SÉPARÉ, fait juste après toi sur ton commit : ne le construis pas ici.
LOT H1, ajouté par le coordinateur à 02:26 UTC, d'après son audit de la prod.
- Il se fait DANS ce correctif, dans le même commit, avec les mêmes règles : test rouge d'abord, mutants, fermé en cas d'échec, pas de réordonnancement des branches.
- Lis la section H1 de SYNC/AUDIT-PROD-ca85b48a4.md, en lecture seule : \`git -C /home/user/josan-app fetch -q origin coord/sync-fenetres\`, puis \`git -C /home/user/josan-app show FETCH_HEAD:SYNC/AUDIT-PROD-ca85b48a4.md\`.
H1.1 (majeur, baustelleCascade.js:100).
- Le défaut : darfKaskade accepte un rôle absent (ok:true, grund « rolle_nicht_erklaert »), et la reprise passe le rôle du JOURNAL (eintrag.drole || null) au lieu du droit de l'acteur COURANT.
- Le correctif :
  - refuser par défaut (ok:false) quand aucun rôle n'est connu ;
  - quand l'appelant n'en passe pas, prendre le rôle de l'acteur courant (verlaufAkteur().drole), DANS baustelleCascade.js, sans toucher les appelants d'App.jsx ;
  - la reprise explicite vérifie le droit de l'acteur COURANT (darfKaskade, sonder.baustelle_ueberall_loeschen), jamais eintrag.drole.
- Aucun rôle ni droit n'est créé, retiré ou changé : roles.js reste intouché, on applique le droit qui existe. Si un appelant devait changer dans un fichier fixe (App.jsx), ne commite rien : rends la nature « besoin-app-jsx », avec la ligne exacte.
H1.2 (mineur, baustelleCascade.js:871).
- Le défaut : kaskadeVorpruefung est ouverte en cas d'échec de la RPC app_state_probe. Le catch et error donnent urteil = null, c'est-à-dire « pas d'objection ».
- Le correctif : la fermer en cas d'échec. Une erreur, une exception ou un data qui n'est pas une chaîne ARRÊTENT la cascade avant l'intention et avant toute écriture, avec un refus nommé : une constante exportée, en allemand, « Vorprüfung nicht möglich, nichts gelöscht ».
- Même règle qu'au point 1 : DEMO inchangé, et sans client hors DEMO, arrêt.
H1.3 (majeur, baustelleCascade.js:1486).
- Le défaut : la ré-indexation des chats met la source chat:konv à null même si sa lecture a échoué. sGet rend alors son défaut null, et les clés de chat n'ont pas de miroir. La conversation est détruite au lieu d'être déplacée : c'est la cause des chat:konv perdus au staging.
- Le correctif : distinguer « absente » de « lecture ratée » SANS toucher storage.js, supabase.js ni planung.js (ils sont au lot H2 de gate-sweep : n'y touche PAS).
  - Sers-toi de ce que storage.js expose déjà (leseFehler, version garée…) ; à défaut, tiens pour incertaine toute lecture qui rend le défaut alors que chatindex dit le fil présent.
  - Si UN fil à déplacer n'est pas lu avec certitude : la branche chat s'arrête AVANT sa phase 1, avec un refus nommé ; chatindex reste inchangé ; zweigFertig("chat") n'est PAS posé, pour qu'une reprise explicite puisse la rejouer.
  - Une source n'est mise à null qu'APRÈS l'écriture réussie de son contenu à la cible, ou si le serveur la confirme absente.
- Ne touche pas chat/repository.js : c'est le lot H3, au train 22.
Pour chaque point H1 : un test rouge d'abord sur la base, et au moins 2 mutants. Par exemple :
- le refus par défaut retiré ;
- eintrag.drole remis en reprise ;
- le catch de Vorprüfung qui rend null ;
- error ignoré ;
- la source mise à null malgré une lecture ratée ;
- zweigFertig("chat") posé malgré l'arrêt ;
- chatindex réécrit malgré l'arrêt.
RAPPEL DU COORDINATEUR (01:30 UTC) : des cascades sont OUVERTES sur le staging (B03 et B06 partiraient au premier clic d'un rôle plan). N'ouvre JAMAIS l'app du staging, ni en lecture, ni par un build local branché sur sa base, ni pour un contrôle d'écran : vitest seulement. Ton correctif doit fermer ce cas : une cascade ouverte ne repart JAMAIS d'elle-même.`

const FIX = {
  type: 'object',
  properties: {
    hash: { type: 'string', description: 'commit complet, ou vide' },
    nature: { type: 'string', enum: ['correctif', 'besoin-app-jsx', 'aucun'] },
    fichiers: { type: 'string', description: 'fichiers changés, avec le compte de lignes avant/après' },
    tests_rouges_avant: { type: 'string', description: 'les tests neufs et leur rouge sur la base, assertion par assertion' },
    mutants: { type: 'string', description: 'chaque mutant sur 1 et 2, et son rouge' },
    voisins: { type: 'string', description: 'bancs voisins joués, verts' },
    chaine: { type: 'string', description: 'chaîne LAUF 4 et portes' },
    non_couvert: { type: 'string' },
    rpc_lecture_qui_ecrit: { type: 'string', description: 'le point 4 : confirmé ou non, avec quelle RPC, le fichier:ligne côté client et côté serveur, et ce que le correctif en fait' },
    ordre_des_branches: { type: 'string', description: 'le point 1 bis : ce qui est déjà écrit quand tabellen refuse' },
    h1: { type: 'string', description: 'le lot H1 : pour H1.1, H1.2 et H1.3, ce qui change (fichier:ligne), le test rouge, les mutants et leur rouge, ce qui reste non couvert' },
    patch: { type: 'string' },
    resume: { type: 'string' },
  },
  required: ['hash', 'nature', 'fichiers', 'tests_rouges_avant', 'mutants', 'voisins', 'chaine', 'non_couvert', 'rpc_lecture_qui_ecrit', 'ordre_des_branches', 'h1', 'patch', 'resume'],
}
const VERDICT = {
  type: 'object',
  properties: {
    verdict: { type: 'string', enum: ['accepte', 'rejete'] },
    problemes: { type: 'array', items: { type: 'object', properties: {
      gravite: { type: 'string', enum: ['bloquant', 'mineur'] }, description: { type: 'string' }, preuve: { type: 'string' } }, required: ['gravite', 'description', 'preuve'] } },
    resume: { type: 'string' },
  },
  required: ['verdict', 'problemes', 'resume'],
}

const consigneCorrectif = (base, dossier, ref, extra) => `${REGLES}

${CONSTAT}

TA MISSION : le correctif, en UN commit sur ${base}, HEAD détachée, dans ton worktree ${S}/hotfix/${dossier}/W.${extra || ''}
1. Lis en entier : kaskadeLohnmonateGesperrt et tous ses appelants (grep), baustellenLoeschplanAlle, baustelleSidecarsLoeschen (où s'écrit l'intention, où commencent les écritures KV), baustelleKaskadenWiederaufnehmen, kaskadenWiederaufnahme et le format d'une entrée du journal (lib/kaskade-journal.js), kaskadeNachholen.js, OfflineLeiste.jsx, et les bancs existants de la cascade et du journal (grep : baustelleCascade, kaskade, Wiederaufnahme, nachholen, OfflineLeiste, Lohnmonat). Cherche TOUS les chemins qui déclenchent une reprise (démarrage, retour du réseau, geste, visibilité, service worker, autres modules).
2. TESTS ROUGES D'ABORD, sur ${base}, dans un fichier de banc neuf (nom en français, préfixe du dépôt), sans réseau, avec des bouchons :
   - verrou illisible, pour chaque forme (error rendu, exception, data non tableau, client absent hors DEMO, un seul nom en échec sur plusieurs) : la cascade s'arrête avec le refus nommé, et AUCUNE écriture (ni KV, ni table, ni intention au journal) n'a lieu ;
   - verrou lisible et vide : la cascade se fait comme avant (témoin) ; verrou lisible avec un mois clos : arrêt KASKADE_LOHNMONAT_ZU comme avant (témoin) ; DEMO inchangé (témoin) ;
   - cascade ouverte au journal : démarrage, retour du réseau et premier geste ne déclenchent AUCUNE suppression ni réécriture ; l'état de l'avis « Löschung unterbrochen – prüfen » est produit pour une session qui a le droit, et pour elle seule ;
   - reprise explicite : refus nommé si le plan recalculé diffère du plan enregistré (semaines changées depuis), refus nommé si l'entrée n'a pas de plan enregistré, reprise faite si le plan est identique, et l'aperçu est rendu avant ;
   - reprise sur des semaines qui portent encore les Kästen : AUCUNE ré-indexation positionnelle (rejoue le cas du staging : semaines intactes, Kästen B02 présents, données anwesen/ist/conf du Kasten suivant : elles ne bougent pas) ;
   - refus du serveur à la branche tabellen : aucune écriture speicher ensuite ;
   - si le point 4 est confirmé : la RPC fautive classée en écriture (rouge d'abord) ;
   - le lot H1 : H1.1, H1.2 et H1.3 (voir plus haut), chacun rouge d'abord.
   Montre chaque test ROUGE sur ${base}, avec son assertion.
3. Le correctif minimal, dans src/lib/baustelleCascade.js, src/lib/kaskade-journal.js si besoin, src/lib/kaskadeNachholen.js et src/components/OfflineLeiste.jsx (l'avis et le bouton de reprise explicite, avec des classes existantes). Les textes neufs en allemand. Commentaires en français, datés, qui disent la cause (l'incident du staging) sans promettre plus que ce qui est vérifié. Tous les tests VERTS ensuite.
4. MUTANTS, appliqués puis annulés, chacun doit rougir : sur 1 (le catch rend [] de nouveau ; error ignoré ; client absent → [] ; un seul nom en échec ignoré ; l'arrêt placé APRÈS l'écriture de l'intention) et sur 2 (la reprise rebranchée au geste, au démarrage, au retour du réseau ; la comparaison de plans neutralisée ; l'entrée sans plan acceptée ; l'aperçu sauté ; la ré-indexation positionnelle permise en reprise ; tabellen refusé qui laisse passer speicher). Au moins 12, plus au moins 2 par point H1.
5. Bancs voisins (tous ceux que le grep du point 1 trouve), un par un : verts. Les wortlaut/design qui épinglent des textes : si l'avis neuf en exige l'enregistrement, fais-le selon la règle du dépôt.
6. Chaîne LAUF 4 (echtzeit-karte, leser-anker-poser, liens, liens --plan, wortlaut-abdeckung, kontrollen jusqu'au point fixe ; il te faudra les dossiers docs : ajoute-les seulement pour cette étape) et les deux portes (liens.mjs --plan --controle, refus-motif-leer.mjs) : 0 et 0. Si la chaîne réécrit des tables, elles vont dans le même commit.
7. Comptes de lignes des fichiers fixes, inchangés.
8. UN commit, message en français : la cause (les deux défauts, l'incident et le lot H1 de l'audit de la prod), la preuve (rouge avant, vert après, mutants), ce qui change, ce qui reste non couvert. Il finit par ces deux lignes exactes :
   Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
   Claude-Session: https://claude.ai/code/session_01CJuqpkV89sd4AC71H9msmg
   Protège-le : \`git -C /home/user/josan-app update-ref ${ref} <hash>\`. Patch : \`git format-patch -1 <hash> -o ${S}/hotfix/${dossier}/\`. Rends le hash complet et le chemin du patch.
9. Si tu n'arrives pas à une correction sûre : ne commite rien, nature « aucun », avec ton diagnostic.`

const REPRISE_H1 = `

REPRISE : un premier agent a travaillé CE correctif de 01:35 à 02:30 UTC, avant le lot H1. Il a été arrêté pour qu'on y ajoute H1, pas pour une faute. Il en était à la lecture du code et aux bancs de référence ; il n'avait rien modifié.
- Son worktree ${S}/hotfix/ca85/W (sur ${BASE}) est propre : vérifie-le d'abord avec \`git status\`.
- Un second worktree, ${S}/hotfix/ca85/B (sur ${BASE}), lui servait aux bancs de référence.
- Ses notes et outils sont sous ${S}/hotfix/ca85/ : outils/bancs.sh, outils/bancs2.sh et outils/lese-inventar*.json (l'inventaire des appels du point 4) ; base-voisins/ et base-extra/ (les bancs voisins joués sur la base, avec resume.txt) ; voisins-*.txt, grep-voisins.txt, essai/.
- Sers-t'en, mais ne crois rien sur parole : rejoue ce sur quoi tu t'appuies.
- Son journal (JSONL, lecture seule ; tail ou grep, pas en entier) : /root/.claude/projects/-home-user-josan-app/b01d57db-6dac-5126-bca0-65666101f4b5/subagents/workflows/wf_12c60431-544/agent-a9961ad12f36d703f.jsonl.
- Il avait noté que n454 et s33 épinglent l'ancienne reprise automatique et « tabellen refusé, la cascade continue ». Ta décision les contredit : adapte ces bancs, et dis-le dans le message.
Avant ton commit, retire le worktree B et tout fichier temporaire.`

const REGLE_TABLES = `RÈGLE DU COORDINATEUR (06:11 et 06:15 Berlin). Elle l'emporte sur toute consigne contraire, plus haut ou plus bas : le commit contient les sources et les bancs, plus la seule retouche d'ancre de INVARIANTEN-LAUF-4.json décrite ici.
- PAS les tables que la chaîne réécrit (LIENS-LAUF-4.json, LIENS-PLAN.json) : la chaîne du train les refait à chaque fusion ; sinon, elles entrent en conflit.
- SURTOUT PAS le drehbuch (docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-27.kontrolle.json) : c'est un fichier de gate-sweep, et on ne le prend jamais. Le coordinateur transmet lui-même sa citation (baustelleCascade.js:2484 → :2827) à gate-sweep.
- INVARIANTEN-LAUF-4.json, la chaîne ne le refait pas, et invarianten-register en dépend : garde DANS le commit la retouche de l'ancre KASKADE-NICHT-HALB, et SEULEMENT ces lignes (« was », « zeile », « anker » : +3 −3), pour que le commit soit vert à lui seul.
- Avant le commit : \`git checkout -- docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json docs/AUTOPILOT/VT2609/LAUF-4/LIENS-PLAN.json docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-27.kontrolle.json\`. Sous docs/, \`git status\` ne doit plus montrer que INVARIANTEN-LAUF-4.json, avec ces seules lignes.
- La chaîne LAUF 4 et les deux portes se jouent quand même, pour la preuve, sur l'arbre du commit avec les tables réécrites, AVANT de les remettre. Leur résultat va dans le message de commit. Sur le commit seul, une porte qui compare les tables LIENS au code peut rougir : c'est attendu, ce n'est pas un défaut.
- invarianten-register et les autres lecteurs du registre doivent être verts sur le commit seul. Si un banc rougit sur le commit SEULEMENT parce qu'une table remise (LIENS) ne suit plus le code, déclare-le exactement, dans le message et dans ton rendu (fichier:ligne), pour que le coordinateur le refasse à la pose.`
const REGLE_TABLES_RELECTURE = `Le commit ne contient, à dessein, ni les tables LAUF 4 que la chaîne réécrit (LIENS-LAUF-4, LIENS-PLAN) ni le drehbuch 27.11. C'est la règle du coordinateur (06:11 et 06:15 Berlin) : le train refait ces tables à chaque fusion, et le drehbuch est un fichier de gate-sweep. Ne compte pas leur absence comme un défaut. INVARIANTEN-LAUF-4.json, lui, y est pour la seule retouche de l'ancre KASKADE-NICHT-HALB (+3 −3) : vérifie qu'il n'y a rien d'autre, et que invarianten-register et les lecteurs du registre sont verts sur le commit seul. Joue la chaîne et les deux portes sur l'arbre du commit : elles doivent atteindre le point fixe et sortir 0/0 une fois les tables réécrites (ne commite rien). Une porte qui rougit sur le commit seul, parce que les tables LIENS ne suivent pas le code, est attendue. Un banc rouge seulement à cause d'une table remise doit être déclaré exactement dans le message : vérifie-le.`

phase('Correctif')
let fix = await agent548(consigneCorrectif(BASE, 'ca85', 'refs/serene/hotfix-kaskade-ca85', REPRISE_H1), { label: 'hotfix:ca85', phase: 'Correctif', schema: FIX }).catch(() => null)
// 06.11, 05:04 UTC : hotfix:ca85 s'est arrêté AVANT son commit (passe finale des voisins), le travail entier dans W.
// Un agent de FIN (Opus 5, clause 548) le finit sans rien refaire de ce qui est prouvé.
if (fix && !fix.hash && fix.nature === 'correctif') {
  const fin = await agent548(`${REGLES}

${CONSTAT}

TA MISSION : FINIR le hotfix de la cascade (avec le lot H1), pas le refaire.
Un agent précédent l'a écrit et prouvé dans le worktree ${S}/hotfix/ca85/W (HEAD détachée ${BASE}), de 02:31 à 05:04 UTC. Il s'est arrêté AVANT son commit, pendant la passe finale des voisins, sans faute de code connue. Son travail n'existe QUE dans W : 26 fichiers modifiés et 1 neuf, non commités.
- AVANT TOUT, sauvegarde-le dans ${S}/hotfix/ca85/essai/sauvegarde-fin/ : la sortie de \`git status --porcelain\` et de \`git diff --binary HEAD\` dans W, et une archive tar des fichiers non suivis. Ensuite, dans W, aucun checkout, reset, restore, clean ni stash qui y perdrait quoi que ce soit avant ton commit. Ne retire W qu'à la toute fin, une fois le commit, le ref et le patch vérifiés.
- ${S}/hotfix/ca85/essai/sauvegarde-fin/ et sauvegarde-fin-2/ existent déjà : ce sont les sauvegardes de deux agents de fin arrêtés à 05:10 et 05:13 UTC, chaque fois pour une consigne neuve du coordinateur, sans faute de leur part ; W n'a pas bougé depuis (vérifié à 05:14 UTC). Garde-les, fais la tienne à côté (sauvegarde-fin-3/), et vérifie que W n'a pas bougé (même diff). Une autre sauvegarde est sous ${S}/hotfix/ca85/sauvegarde-serene-0510/ : n'y touche pas.
- Son rendu complet est à la fin de ce message. Sers-t'en, mais ne crois rien sur parole : rejoue ce sur quoi tu t'appuies.
- Son journal (JSONL, lecture seule ; tail ou grep, pas en entier) : /root/.claude/projects/-home-user-josan-app/b01d57db-6dac-5126-bca0-65666101f4b5/subagents/workflows/wf_12c60431-544/agent-a6af212556fe6c796.jsonl.
- Ses outils et ses traces sont sous ${S}/hotfix/ca85/ : outils/ (dont kette3.sh), final/ (la passe finale des voisins : un journal par fichier, et resume.txt avec une ligne rc=… par fichier joué), kette/, mutants/, essai/ (dont commit-msg.txt et sha-vor-final.txt), apres-1/ à apres-3/, base-voisins/. Le worktree ${S}/hotfix/ca85/B est la base intacte, pour comparer les rouges.

CE QUI RESTE, dans cet ordre (sa propre liste, que tu vérifies) :
1. Vérifie W : son \`git status\` montre bien 26 fichiers modifiés et 1 neuf ; le banc neuf src/lib/__tests__/hotfix-kaskade-la-cascade-ouverte-ne-repart-jamais-seule.test.js est vert (60/60) ; les comptes de lignes fixes sont tenus ; App.jsx est intouché.
2. Finis la passe finale des voisins, sur la MÊME liste (retrouve-la dans outils/ ou final/). Ne rejoue pas un fichier qui a déjà sa ligne rc=0 dans final/resume.txt ; rejoue celui qui était en cours (son journal est incomplet). Un fichier à la fois : \`TZ=Europe/Berlin npx vitest run <f> --maxWorkers=1\`, dans W.
   Chaque rouge est rejoué dans B, sur la base :
   - rouge des deux côtés : c'est un rouge d'environnement ; déclare-le, avec la ligne et le message ;
   - rouge seulement avec le correctif : c'est une régression. Corrige-la au plus petit dans W (banc rouge d'abord, puis vert, et les mutants qu'elle touche rejoués). Si ce n'est pas sûr, ne commite rien.
   Bancs CIBLÉS (GO 04:42 du coordinateur) : cette liste, et rien de plus large.
3. Rejoue invarianten-register, invarianten-motor, heritage et d2-zeitraum-der-leser-des-abends (retrouve leurs fichiers). invarianten-register a été rouge à cause du correctif ; le registre a été corrigé depuis, sans que ces bancs soient rejoués.
4. La chaîne LAUF 4, une seule fois, sur l'arbre final : \`bash ${S}/hotfix/ca85/outils/kette3.sh\` (troisième tour ; les codes de sortie sont écrits en clair dans kette3/codes.txt). Remets WORTLAUT si seul son horodatage change. Revérifie ensuite essai/sha-vor-final.txt : INVARIANTEN-LAUF-4.json change à dessein, rien d'autre ne doit bouger. Les deux portes (liens.mjs --plan --controle, refus-motif-leer.mjs) : 0 et 0, lus en clair.
5. Remplis les blancs {{VOISINS}}, {{CHAINE}} et {{ROUGES_ENV}} de essai/commit-msg.txt avec les résultats VRAIS. Relis le message entier : il ne promet rien de plus que ce qui est vérifié, et il dit ce qui reste non couvert.
6. Trace du commit : le code vient de l'agent précédent, qui tournait en Opus 5.5 ; toi, tu le finis et tu le commites. Le message garde donc la ligne « Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> », juste AVANT les deux lignes finales que fixe la note sur le modèle, plus bas. C'est la trace vraie.
7. Retire B et les fichiers temporaires (pas W). Remets les tables et le drehbuch selon la RÈGLE DU COORDINATEUR ci-dessous, puis fais UN commit sur ${BASE} dans W : les sources et les bancs seulement.
   Puis \`git -C /home/user/josan-app update-ref refs/serene/hotfix-kaskade-ca85 <hash>\` et \`git format-patch -1 <hash> -o ${S}/hotfix/ca85/\`.
   Vérifie que le patch s'applique sur ${BASE} et redonne le même arbre (index temporaire, ou worktree jetable retiré ensuite).
8. Retire le lien node_modules de W, puis W (\`git -C /home/user/josan-app worktree remove\`).

${REGLE_TABLES}

Rends le schéma complet et À JOUR : chaque champ dit ce qui est vrai à la fin. Voisins : la passe entière, avec ses rouges d'environnement. Chaîne : les codes de kette3. Patch : le chemin et son contrôle. Dans « resume », sépare ce que tu as fait de ce que l'agent précédent avait fait.
Si tu n'arrives pas à un commit sûr : ne commite rien, nature « aucun », avec le diagnostic et ce qui reste. W reste alors en place.

LE RENDU DE L'AGENT PRÉCÉDENT :
${JSON.stringify(fix, null, 1)}`, { label: 'hotfix:ca85-fin', phase: 'Correctif', schema: FIX }).catch(() => null)
  if (fin) fix = fin
}
if (!fix || !fix.hash || fix.nature !== 'correctif') return { etat: fix && fix.nature === 'besoin-app-jsx' ? 'besoin-app-jsx' : 'sans-correctif', fix }

const LENTILLES_DEUX = [
  { key: 'ferme', titre: "fermé en cas d'échec et intégrité des données", texte: `Ton regard : les points 1, 1 bis, 4 et l'intégrité. Pour le point 4 : refais toi-même l'inventaire des appels du chemin démarrage → geste → reprise et lis leurs fonctions serveur (supabase/migrations, en lecture) ; la conclusion de l'auteur tient-elle ? Chaque forme d'échec de lecture du verrou (error, exception, data illisible, client absent hors DEMO, échec d'un seul nom parmi plusieurs, promesse rejetée, délai) ARRÊTE-t-elle la cascade AVANT toute écriture, y compris l'intention au journal ? TOUS les appelants sont-ils couverts (grep de kaskadeLohnmonateGesperrt et de ce qui supprime des KV de Baustelle) ? Existe-t-il un autre chemin de suppression des KV d'une Baustelle qui ne lit pas le verrou du tout ? Le correctif supprime-t-il ou réécrit-il une donnée, ou retire-t-il un droit ? Regarde aussi le lot H1 :
- H1.2 : la Vorprüfung est-elle fermée pour chaque forme d'échec, avant toute écriture ?
- H1.3 : un chat:konv peut-il encore être mis à null sans lecture certaine ni écriture réussie à la cible ? Si la branche chat s'arrête, chatindex reste-t-il inchangé, et la branche reste-t-elle non finie ?
- storage.js, supabase.js et planung.js (lot H2 de gate-sweep) et chat/repository.js (H3) sont-ils restés intouchés ?
Écris toi-même 8 mutants ou cas neufs.` },
  { key: 'reprise', titre: 'pas de reprise automatique, avis et reprise explicite', texte: `Ton regard : les points 2 et 2 bis. Rejoue le cas du staging (semaines intactes, Kästen encore présents) : une reprise peut-elle encore décaler une donnée positionnelle ? Cherche TOUS les déclencheurs possibles d'une reprise (démarrage, online, visibilitychange, focus, geste, service worker, autres modules, tests qui l'appellent) : en reste-t-il un automatique ? L'avis « Löschung unterbrochen – prüfen » est-il visible pour la bonne session, et pour elle seule ? La reprise explicite montre-t-elle l'aperçu AVANT ? La comparaison du plan recalculé au plan enregistré est-elle robuste : ordre, doublons, normalisation des noms, semaines changées, entrée sans plan ? Un double clic ou deux onglets peuvent-ils lancer deux reprises ? Seul l'avis est-il visible de neuf, sans CSS ni classe neuve, sans toucher App.jsx ? Les textes sont-ils en allemand ? Regarde aussi le lot H1.1 :
- la reprise vérifie-t-elle le droit de l'acteur COURANT, jamais eintrag.drole ?
- darfKaskade refuse-t-il par défaut un rôle absent, pour TOUS les appelants (grep) ?
- un appelant qui ne passe pas de rôle prend-il celui de l'acteur courant ?
- aucun droit ni rôle n'a-t-il été changé (roles.js et App.jsx intouchés) ?
Écris toi-même 8 mutants ou cas neufs.` },
]
// GO 04:42 du coordinateur : une seule relecture adverse par lot, sauf rejet ; bancs ciblés.
// Exception accordée à 05:35 Berlin pour ce hotfix P1 : un 2e relecteur indépendant après l'acceptation du premier.
const LENTILLES = [{ key: 'complet', titre: 'les deux angles, fermé en cas d\'échec et reprise', texte: `Tu es le PREMIER relecteur de ce lot (GO 04:42 Berlin du coordinateur : une relecture adverse par lot, sauf rejet, et des bancs ciblés ; pour ce hotfix P1, un 2e relecteur indépendant passera après toi si tu acceptes, décision du coordinateur de 05:35 Berlin). Tu couvres donc les DEUX angles ci-dessous. Écris au moins 10 mutants ou cas neufs en tout, dont au moins 4 par angle. Bancs CIBLÉS : le banc neuf, les fichiers touchés et leurs voisins directs ; la chaîne LAUF 4 et les deux portes une seule fois, sur le commit. Le commit relu porte du code écrit par un agent en Opus 5.5, fini et commité par un agent en Opus 5 : ses lignes « Co-Authored-By: Claude Opus 5.5 » puis « Co-Authored-By: Claude Opus 5 », suivies de Claude-Session, sont la trace vraie et attendue.\n\nANGLE 1 — ${LENTILLES_DEUX[0].titre}.\n${LENTILLES_DEUX[0].texte}\n\nANGLE 2 — ${LENTILLES_DEUX[1].titre}.\n${LENTILLES_DEUX[1].texte}` }]
const relecture = (fx, l, tour) => agent548(`${REGLES}

${CONSTAT}

TA MISSION : relecture ADVERSE du correctif ${fx.hash} (parent ${BASE}), tour ${tour}. Dans le doute, conclus « rejete », avec la preuve.
Rendu de l'auteur : fichiers ${fx.fichiers} ; tests rouges avant : ${fx.tests_rouges_avant} ; mutants : ${fx.mutants} ; voisins : ${fx.voisins} ; chaîne : ${fx.chaine} ; non couvert : ${fx.non_couvert}.
${l.texte}
Pour tout ce que tu affirmes, une preuve exécutée (test, mutant, sortie) dans ton worktree ${S}/hotfix/relecture-${l.key}-${tour}/W. Vérifie aussi : le message de commit et les commentaires ne promettent rien de plus que ce qui est vérifié ; les deux lignes finales exactes ; les comptes de lignes fixes ; aucune requête réseau réelle. ${REGLE_TABLES_RELECTURE}
Retire ton worktree à la fin.`, { label: `relecture:${l.key}#${tour}`, phase: tour === 1 ? 'Relecture' : 'Reprise', schema: VERDICT }).catch(() => null)

// Décision du coordinateur (05:35 Berlin) : pour ce hotfix P1, un 2e relecteur indépendant, après l'acceptation du premier.
const INDEPENDANT = { key: 'independant', titre: 'deuxième relecture, indépendante', texte: `Tu es le DEUXIÈME relecteur, INDÉPENDANT (décision du coordinateur, 05:35 Berlin : pour ce hotfix P1, un 2e relecteur après l'acceptation du premier). Le premier relecteur a accepté ce commit. Tu ne vois pas son rapport, à dessein : forme ton propre jugement, sans t'y fier.\nTa méthode diffère de la sienne. AVANT de lire le rendu de l'auteur, dresse, depuis le CONSTAT et le diff, TA liste d'au moins 12 façons dont cette cascade peut encore détruire, décaler ou perdre une donnée, ou agir sans droit. Vérifie ensuite chacune par une preuve exécutée.\nCherche surtout ce qu'une relecture par angles laisse passer :\n- les interactions entre les points (verrou fermé, reprise explicite et H1 dans un même parcours) ;\n- la concurrence : deux onglets, double clic, reprise pendant une cascade en cours, cascade lancée pendant une reprise ;\n- le réseau coupé au milieu d'une branche ; un journal écrit à moitié ou illisible ;\n- une entrée sans plan, ou avec un plan d'une autre forme (écrit par une version plus ancienne du code) ;\n- les données du staging (semaines intactes, Kästen encore présents) ;\n- un rôle absent, un acteur qui change entre l'aperçu et la reprise, le mode DEMO.\nCouvre aussi les points 1, 1 bis, 2, 2 bis et 4, et H1.1 à H1.3 du CONSTAT.\nÉcris au moins 10 mutants ou cas neufs. Rends la liste de ceux qui font rougir le banc et de ceux qui survivent, chacun avec sa commande.\nBancs CIBLÉS (GO 04:42) : le banc neuf, les fichiers touchés et leurs voisins directs ; la chaîne LAUF 4 et les deux portes une seule fois, sur le commit.\nLe commit relu porte du code écrit par un agent en Opus 5.5, fini et commité par un agent en Opus 5 : ses lignes « Co-Authored-By: Claude Opus 5.5 » puis « Co-Authored-By: Claude Opus 5 », suivies de Claude-Session, sont la trace vraie et attendue.` }
const bloquantsDuVerdict = (v) => (v ? (v.problemes || []).filter((p) => p.gravite === 'bloquant') : [{ description: 'relecture absente' }])
const relireTour = async (fx, tour) => {
  const premier = { angle: LENTILLES[0].key, v: await relecture(fx, LENTILLES[0], tour) }
  if (bloquantsDuVerdict(premier.v).length) return [premier]
  return [premier, { angle: INDEPENDANT.key, v: await relecture(fx, INDEPENDANT, tour) }]
}

let tour = 1
let verdicts = await relireTour(fix, tour)
const historique = [{ tour, fix, verdicts }]
const bloquantsDe = (vs) => vs.flatMap(({ angle, v }) => (v ? (v.problemes || []).filter((p) => p.gravite === 'bloquant').map((p) => ({ angle, ...p })) : [{ angle, description: 'relecture absente', preuve: '-' }]))
let bloquants = bloquantsDe(verdicts)
while (bloquants.length && tour < 3) {
  tour++
  const neu = await agent548(consigneCorrectif(BASE, `ca85-t${tour}`, 'refs/serene/hotfix-kaskade-ca85', `

REPRISE (tour ${tour}) : le commit ${fix.hash} sur ${BASE} (ref refs/serene/hotfix-kaskade-ca85) a été fait par les agents précédents. Pars de lui, corrige chacun des problèmes BLOQUANTS ci-dessous ou réfute-le par une preuve exécutée, et refais UN seul commit sur ${BASE} (\`git reset --soft ${BASE}\`, puis commit). Mets le ref à jour.
${bloquants.map((p, i) => `${i + 1}. [${p.angle}] ${p.description}\n   preuve : ${p.preuve}`).join('\n')}
${REGLE_TABLES}
Trace : le code de départ vient en partie d'un agent en Opus 5.5. Garde la ligne « Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> » juste avant les deux lignes finales que fixe la note sur le modèle.
Mineurs, à corriger s'ils sont sûrs et bon marché :
${verdicts.flatMap(({ angle, v }) => (v && v.problemes || []).filter((p) => p.gravite === 'mineur').map((p) => `- [${angle}] ${p.description}`)).join('\n') || '(aucun)'}`), { label: `hotfix:reprise#${tour}`, phase: 'Reprise', schema: FIX }).catch(() => null)
  if (!neu || !neu.hash || neu.nature !== 'correctif') return { etat: 'echec-reprise', bloquants, historique }
  fix = neu
  verdicts = await relireTour(fix, tour)
  historique.push({ tour, fix, verdicts })
  bloquants = bloquantsDe(verdicts)
}
if (bloquants.length) return { etat: 'bloquants-restants', fix, bloquants, historique }

const ABANDON = `LE LOT « ABANDON » (accordé par le coordinateur à 01:33 UTC, lot SÉPARÉ, sur le commit du hotfix) :
- dans l'avis « Löschung unterbrochen – prüfen » posé par le hotfix, un bouton qui ABANDONNE la cascade ouverte, avec un libellé ALLEMAND conforme aux règles de libellé du dépôt (par exemple « Löschung aufgeben » ; dis ton choix et pourquoi) ;
- réservé à la session qui a le droit (kaskadenNachholenErlaubt, le droit plan), avec une confirmation explicite qui nomme l'entrée (Baustelle, ouverte quand et par qui, branches finies) ;
- l'entrée du journal est ARCHIVÉE, pas supprimée : un statut « abandonnée » (une valeur stable dans le code), qui, quand, et le plan enregistré GARDÉ ; rien n'est supprimé, aucune donnée métier n'est touchée, AUCUNE écriture hors de kaskade_journal. Si la maison exige une trace au Verlauf pour tout acte (logEreignis), ne l'écris pas : dis-le dans ton rendu, le coordinateur tranchera ;
- une entrée abandonnée ne repart JAMAIS (ni automatique, ni explicite) et ne fait plus d'avis ; elle reste lisible dans le journal ;
- test rouge d'abord, mutants (abandon sans confirmation ; entrée supprimée au lieu d'archivée ; autre clé écrite ; entrée abandonnée encore reprenable ou encore en avis ; bouton visible sans le droit ; plan perdu à l'archivage), bancs voisins, chaîne et portes, comptes de lignes fixes tenus, App.jsx intouché.`

phase('Abandon')
let abandon = null, abandonVerdict = null
for (let t = 1; t <= 2; t++) {
  const a = await agent548(`${REGLES}

${CONSTAT}

${ABANDON}

TA MISSION : le lot « abandon », en UN commit au-dessus du hotfix ACCEPTÉ ${fix.hash} (parent ${BASE}, ref refs/serene/hotfix-kaskade-ca85), HEAD détachée, dans ton worktree ${S}/hotfix/abandon-ca85-t${t}/W (\`git checkout --detach ${fix.hash}\`).${t > 1 && abandonVerdict ? `

REPRISE (tour ${t}) : ton commit précédent ${abandon && abandon.hash} a été REJETÉ. Pars de lui, corrige chacun de ces problèmes ou réfute-le par une preuve exécutée, et refais UN commit au-dessus de ${fix.hash} :
${(abandonVerdict.problemes || []).map((p, i) => `${i + 1}. [${p.gravite}] ${p.description}\n   preuve : ${p.preuve}`).join('\n')}` : ''}
${REGLE_TABLES}
Mêmes exigences que le hotfix : test rouge d'abord sur ${fix.hash}, correctif minimal, mutants (au moins 6), voisins, chaîne LAUF 4 et portes, message en français qui finit par les deux lignes exactes :
   Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
   Claude-Session: https://claude.ai/code/session_01CJuqpkV89sd4AC71H9msmg
Ref : \`git -C /home/user/josan-app update-ref refs/serene/abandon-kaskade-ca85 <hash>\`. Patch : \`git format-patch -1 <hash> -o ${S}/hotfix/abandon-ca85-t${t}/\`. Les champs rpc_lecture_qui_ecrit et ordre_des_branches : « sans objet » sauf si ton lot les touche.`, { label: `abandon:ca85#${t}`, phase: 'Abandon', schema: FIX }).catch(() => null)
  if (!a || !a.hash || a.nature !== 'correctif') { abandon = a; abandonVerdict = null; break }
  abandon = a
  abandonVerdict = await agent548(`${REGLES}

${CONSTAT}

${ABANDON}

TA MISSION : relecture ADVERSE du lot « abandon », commit ${a.hash} (parent ${fix.hash}, le hotfix accepté, lui-même sur ${BASE}). Dans le doute, conclus « rejete », avec la preuve.
Rendu de l'auteur : fichiers ${a.fichiers} ; tests rouges avant : ${a.tests_rouges_avant} ; mutants : ${a.mutants} ; voisins : ${a.voisins}.
Vérifie par des preuves exécutées, dans ton worktree ${S}/hotfix/relecture-abandon-${t}/W : rien n'est supprimé (l'entrée est archivée, son plan gardé) ; aucune écriture hors de kaskade_journal (espionne les écritures) ; une entrée abandonnée ne repart jamais et ne fait plus d'avis ; le bouton n'existe que pour la session qui a le droit ; la confirmation est obligatoire ; deux onglets ou un double clic ne cassent rien ; le libellé est en allemand ; pas de CSS ni de classe neuve ; App.jsx et les comptes fixes intouchés ; les deux lignes finales exactes. Écris toi-même 5 mutants ou cas neufs. Retire ton worktree à la fin.`, { label: `relecture:abandon#${t}`, phase: 'Relecture abandon', schema: VERDICT }).catch(() => null)
  const bl = abandonVerdict ? (abandonVerdict.problemes || []).filter((p) => p.gravite === 'bloquant') : [{ description: 'relecture absente' }]
  if (abandonVerdict && abandonVerdict.verdict === 'accepte' && !bl.length) break
}
const abandonOk = !!(abandon && abandon.hash && abandonVerdict && abandonVerdict.verdict === 'accepte' && !(abandonVerdict.problemes || []).some((p) => p.gravite === 'bloquant'))
log(`lot abandon : ${abandonOk ? 'ACCEPTÉ ' + abandon.hash : 'NON accepté'}`)
const COMMITS = abandonOk ? `${fix.hash} (hotfix) puis ${abandon.hash} (lot abandon, au-dessus)` : `${fix.hash} (hotfix seul ; le lot abandon n'est pas accepté)`
const PICK = abandonOk ? `${fix.hash} ${abandon.hash}` : `${fix.hash}`

phase('Portage')
const PORTS = [
  { key: 'a1af', base: B_REFONTE, ref: 'refs/serene/hotfix-kaskade-a1af', nom: "a1af85c58 (refonte de K3 + train 20, base de l'option B)" },
  { key: 'ed97', base: B_RETOUR, ref: 'refs/serene/hotfix-kaskade-ed97', nom: "ed9777fb2 (train 20 sans la refonte, base de l'option A)" },
]
const portages = await pipeline(PORTS,
  (p) => agent548(`${REGLES}

${CONSTAT}

TA MISSION : porter les commits ACCEPTÉS ${COMMITS} (sur ${BASE}) sur ${p.nom}, en autant de commits, dans le même ordre, au-dessus de ${p.base}, dans ton worktree ${S}/hotfix/port-${p.key}/W.
1. \`git cherry-pick ${PICK}\`. S'il y a conflit (OfflineLeiste.jsx peut porter des classes de la refonte sur a1af85c58) : garde les classes et l'aspect de la base, et le comportement du correctif, à l'identique. Aucune classe ni CSS neuve.
2. Joue le banc neuf du correctif et ses voisins, un par un, sur ton commit : verts. Montre aussi le banc neuf ROUGE sur ${p.base} sans le correctif.
3. Chaîne LAUF 4 et les deux portes, pour la preuve, selon la RÈGLE DU COORDINATEUR ci-dessous : les tables réécrites ne vont PAS dans le commit. Comptes de lignes fixes inchangés.
${REGLE_TABLES}
4. Le message reprend celui de ${fix.hash}, avec une ligne « Porté sur ${p.base} » et les conflits résolus s'il y en a. Les lignes Co-Authored-By du message d'origine restent : c'est la trace de ses auteurs. Il finit par les deux lignes exactes :
   Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
   Claude-Session: https://claude.ai/code/session_01CJuqpkV89sd4AC71H9msmg
   Refs : \`git -C /home/user/josan-app update-ref ${p.ref} <hash du hotfix porté>\`${abandonOk ? ' et \`git -C /home/user/josan-app update-ref ' + p.ref.replace('hotfix-kaskade', 'abandon-kaskade') + ' <hash du lot abandon porté>\`' : ''}. Patchs : \`git format-patch ${p.base}..HEAD -o ${S}/hotfix/port-${p.key}/\`. Dans « hash », rends le hash du DERNIER commit porté ; dans « resume », les deux hash dans l'ordre.
Bancs CIBLÉS (GO 04:42) : le banc neuf et ses voisins directs, la chaîne et les portes une fois. Prouve aussi que le diff porté est celui du commit accepté : même patch-id fichier par fichier, ou, pour un fichier en conflit, le diff exact de la résolution. Commence « resume » par « CONFLIT RÉSOLU : <fichiers> » si tu as dû résoudre un conflit, sinon par « SANS CONFLIT ».
Si le portage n'est pas sûr, ne commite rien : nature « aucun », avec ton diagnostic.`, { label: `port:${p.key}`, phase: 'Portage', schema: FIX }).catch(() => null),
  (pf, p) => (!pf || !pf.hash) ? { port: p.key, pf, verdict: null } : (!/CONFLIT RÉSOLU/.test(pf.resume || '') ? { port: p.key, pf, verdict: { verdict: 'accepte', problemes: [], resume: 'sans conflit : pas de relecture séparée (GO 04:42, une seule relecture par lot) ; patch-id et bancs ciblés prouvés par le porteur' } } : agent548(`${REGLES}

${CONSTAT}

TA MISSION : vérification ADVERSE d'un portage. Les commits acceptés ${COMMITS} (sur ${BASE}) ont été portés sur ${p.nom} : tête ${pf.hash}, au-dessus de ${p.base} (${pf.resume}). Dans le doute, conclus « rejete ».
1. Le comportement est-il identique à ${fix.hash} ? Compare les diffs, hors des tables de la chaîne et des classes de la base.
2. Joue le banc neuf ROUGE sur ${p.base} et VERT sur ${pf.hash}, puis ses voisins. Applique 4 mutants (2 sur le point 1, 2 sur le point 2) : chacun doit rougir.
3. Aucune classe ni CSS neuve ; comptes de lignes fixes tenus ; les deux lignes finales exactes.
${REGLE_TABLES_RELECTURE}
Worktree ${S}/hotfix/verif-${p.key}/W, retiré à la fin.`, { label: `verif:${p.key}`, phase: 'Vérification', schema: VERDICT }).catch(() => null).then((v) => ({ port: p.key, pf, verdict: v }))))

return { etat: 'fini', fix, historique, abandon, abandonVerdict, abandonOk, portages }