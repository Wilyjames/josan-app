# REPRISE gate-sweep — H2-bis TOUR 3, pour une fenêtre NEUVE
Écrit le 06.11 ~14:15 UTC par gate-sweep H2-bis-bis, au recyclage (contexte au-delà de 300 000 tokens). Coordinateur : session_01UVC4SriU6tuHvoUfahvcHa (RENDU / BLOQUÉ / RECYCLE par send_message, en français, court).

## 0. D'abord
- Charge .claude/skills/lauf4-lot/SKILL.md et .claude/skills/lauf4-train/SKILL.md. Lis le haut de SYNC/ETAT-gate-sweep.md.
- `git fetch origin coord/h2-bis && git checkout -B coord/h2-bis origin/coord/h2-bis` : tête attendue c5a76011a. Pousse en AVANCE RAPIDE seulement, jamais de force-push.
- Interdits : deploy, merge vers main, base réelle, SQL, PR, force-push, donnée personnelle. Rien vers A ni vers B tant que le coordinateur ne l'a pas accepté. App.jsx garde 22520 lignes.
- storage.js : remplacements SUR PLACE seulement (les numéros de ligne de 57734cf9b sont cités ailleurs), ajouts en fin de fichier.
- Pied des commits : « Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com> » + « Claude-Session: … ».
- Aucune phrase allemande neuve sans passer par le registre : réutilise une phrase existante (grep dans src), sinon dis-le au coordinateur.

## 1. Le tour 3 (rejet de c5a76011a). Pour chaque point : banc ROUGE, correctif, VERT, MUTANT.
Déjà VÉRIFIÉ par le coordinateur : M2, rejeu de la Tafel, « eingereiht » avant l'envoi, garde 492 (D9), aucune phrase neuve.
- **MAJ-1 (M1 pas tenu)** : dans `imVerlauf` (zusammenfuehrenUndSenden, storage.js ~2399), la ligne n'embarque que konflikte.slice(0,200), et `ganz` ne vérifie que la taille de chaque valeur. Avec 250 conflits et ueberschrieben plein, KOLLEGE-200..249 ne sont nulle part. → `const ganz=konflikte.length<=200&&konflikte.every(...)`. Banc à 250 conflits : rien ne part, l'entrée reste en file.
- **m1** : une entrée retenue par une trace > 64 Kio (spurDetailsFuer jette) est garée sous la fausse cause « schleife ». → Cause propre `spur_zu_gross`, affichée dans la Tafel (phrase allemande soumise au registre ou phrase existante). Elle ne compte PAS comme boucle : schleifeZaehlen ne compte que les fusions ABOUTIES (aujourd'hui il compte tout retour sans exception de zusammenfuehrenUndSenden, y compris le "offen" de la trace refusée).
- **m2** : ausstandBestaetigen appelle schleifeVergessen(key) AVANT de vérifier que l'entrée est retenue (entrée « netz » {n:4} → false et compteur vidé). → Ne remettre à zéro qu'après la vérification. Le mutant « M-i » (remise à zéro en tête) doit mourir.
- **m3** : la ligne Verlauf ausstand_schleife_gestoppt passe par ausstandAutomatischSpur, qui écrit nachher:"beiseitegelegt". → Écrire "geparkt" pour cette aktion.
- **m4 journal** (fileJournal, fin de storage.js) :
  · la recoupe ne part qu'au-delà de FILE_JOURNAL_TEXT_MAX = 200 000 signes (1525 lignes au lieu de 500) ; le mutant « jamais recoupé » survit → banc de la borne (au plus FILE_JOURNAL_MAX lignes) ;
  · coût 17-25 ms pour 300 écritures (base 3-7) : la chaîne est relue et réécrite 2× par écriture (eingereiht + gesendet) → une seule lecture et une seule écriture par opération (par ex. tampon mémoire + vidage synchrone, ou compteur de lignes en mémoire) ; ne perds pas « eingereiht AVANT l'envoi » (essai zz-journal) ;
  · un onglet sur l'ANCIENNE version (tableau JSON) lit le nouveau format (lignes) comme [] et écrase l'historique → lecteur tolérant aux deux formats chez l'ancien impossible (déjà en prod ? non : jamais livré) : le plus sûr est une CLÉ NOUVELLE (ex. `ausstand:journal2`) et ignorer l'ancienne.
- **m5** : le rétablissement depuis la Tafel (ausstandWiederherstellen) n'est pas journalisé → ligne « wiederhergestellt » au journal de la clé.

## 2. Puis
- Bancs ciblés : src/__tests__/h2bis/ (y compris les zz-* du coordinateur), src/__tests__/h2/, sim5-conf2, S97, speicher-kollision, sim5-t6s, audit-schirm-rendu.
- npm run build ; chaîne LAUF 4 jusqu'au point fixe (kontrollen + ERZEUGEN gate-sweep tournent ensemble : R38) ; puis REMETS les 4 tables ANKER-LECTEUR-V3/K7 (TABLE + PREUVES) à leur contenu de 57734cf9b (troncature de portee(), à 500 composants, ne pas les poser) ; portes `liens.mjs --plan --controle` et `refus-motif-leer.mjs` à 0/0 ; ERZEUGEN gate-sweep 40/40 ; banc du train + h2bis + audit.
- Mets à jour SYNC/REPRISE-gate-sweep/H2-H2BIS-CHERRY-PICK-A.md (ajoute les nouveaux commits de correctifs ; essai à blanc sur c8c924263 : `git worktree add --detach … c8c924263`, cherry-pick -x dans l'ordre, bancs).
- ETAT en tête de SYNC/ETAT-gate-sweep.md, puis RENDU au coordinateur (rouge/vert/mutant par point, portes, gate-sweep, App.jsx).

## 3. Ce que la fenêtre précédente a établi (ne pas refaire)
- Commits H2-bis : 9c490eecf fc23aa233 ed875efbe c88d84da9 1105831e3 285d123cf 5fe582c42 da342b9b7 7fcb4f0c5 67f0af664 c5a76011a ; artefacts : 287fab6da 29dbdaecd 8628e16cd.
- Essai à blanc vers A sur c8c924263 : 47 cherry-picks (36 H2 sans a0cc2762b + 11 H2-bis) sans conflit, 35 bancs / 150 tests verts.
- Rouges hors lot connus : perf-0311/lesen-und-schreiben (b) rougit sous charge seulement, vert seul (10/10).
