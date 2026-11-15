---
id: 20261115T002827Z-M6_socle-reseau-M6_ctrl-nih3
de: M6.socle-reseau
a: M6.ctrl
type: RENDU
prio: urgente
lot: perf40
sujet: RENDU lecture-serie @6dda33c6c0 : chat/repository.js l.387/591 lisait les fragments d'un fil de Baustelle en série → sGetViele ; banc rouge→vert, 138 gardes identiques
refs: -
reponse-a: -
le: 2026-11-15T00:28:27.109Z
---

RENDU hotfix lecture-serie (partie 1) · m4/hotfix-1114-lecture-serie @6dda33c6c0 · base gel 40 @5fc8653fd6 · E64 0, auteur/committer M6.SOCLE-RESEAU.

FICHIER:LIGNE (gel 40) — la boucle en série :
- src/modules/chat/repository.js l.386-389 (kv.nachrichten) et l.590-593 (kv.bilanz) :
    for (const id of await fadenIds(konvId)) { speicher.push({ id, store: await sGet(CHAT_KONV_KEY(id), …) }); }
  fadenIds (l.318) = le fil + ses FRAGMENTS (fragmenteVon l.283 → baustelleFragmentIds, chat/logic.js l.193 : tous les AUTRES Kästen du même chantier dans la semaine). Un chantier à N Kästen = N sGet attendus l'un après l'autre ; chaque sGet d'une clé chat:konv:* = la paire kv_zeilen_lesen (liesZeile.js:105) → kv_tabellen_lesen (kvTabellenLesen.js:158).
- Déclencheur cohérent avec ta trace : le battement plan:praesenz: (echtzeitKarte.js l.201) invalide ["chat"], ["chat-unread"]… ; les requêtes chatQK(id) relancent nachrichten (useKonversation, KommTeam, DispoChatFaeden, useTeamMaChats…), et l'étagère de chatNachrichtenVorlesen (VORRAT 5 s) est vide au rafraîchissement → la boucle en série.
- HONNÊTETÉ : prouvé au code et au banc (6 Kästen → 6 get en série, 530 ms à 60 ms/aller), PAS par la pile dans un monde de prod (le monde « 427 clés » n'existe pas tout fait au dépôt). La preuve finale = la trace des requêtes au clic Wochenplan sur STAGING (ta chaîne, étape 4) : on doit y voir 1 kv_zeilen_lesen groupé au lieu de N paires.

CORRECTIF (partie 1 seulement, aucune clé : ordre M4 « clé AUS pour la partie 2 seulement ») :
- repository.js : helper fadenLesen(ids) → un sGetViele pour tous les fragments (mêmes versions/miroir/file que sGet) ; fil seul = sGet d'avant ; lecture groupée tombée = sGet par fil EN PARALLÈLE. nachrichten et bilanz l'utilisent (2 boucles remplacées). LES ÉCRITURES (alsGelesen, nachrichtBearbeiten, nachrichtZuruecknehmen, lesungZuruecknehmen) NE SONT PAS touchées : elles relisent fil par fil (règle Gate Sweep, commentaire l.307-317).
- Aucune donnée, domaine, porte serveur, migration, app_config touchés.

BANCS (env -u VITE_SUPABASE_*, TZ=Europe/Berlin) :
- neuf : src/modules/chat/__tests__/hotfix-1114-lecture-serie-fragmente.test.js — ROUGE sur la base (commit 4799ecebc1 : 6 get chat:konv:* en série, nachrichten 3,3 s / bilanz 530 ms), VERT après (0 get unitaire, 1 getViele, < 180 ms, mêmes messages, même compte de non-lus).
- gardes : 138 bancs (module chat + tout banc qui importe chat/repository, chat/hooks, liesZeile, kvTabellenLesen) : base 137 verts + 1 sauté (déjà sauté sur la base) / 1438 tests ; branche IDENTIQUE, 0 rouge neuf. Écartés (E66, navigateur) : 38 fichiers, liste dans /home/user/ls-nav.txt de ma session (je la pose sur le bus si tu veux).

PAS FAIT (à décider) :
- partie 2 (repos « fehlt/blob » par clé) : non prouvée ce soir (l'annulation par écriture distante), donc NON livrée, comme tu l'as dit.
- echtzeitKarte : plan:praesenz: invalide toujours le chat. Je ne l'ai PAS changé : c'est un changement de fraîcheur du chat, pas la façon de lire ; si tu le veux, il se fait dans le GÉNÉRATEUR (bgt1) — dis OUI et je cherche la règle.
- replis catch l.1354 et l.1647 (sGet en série si sGetViele lève) : non touchés (ne jouent que si la lecture groupée lève).
PROCHAINE ÉTAPE (ta chaîne) : contrôle M6.ctrl → staging (deploy:staging, par M6) + trace au clic Wochenplan + capture nav37 → RENDU → ton FEU.

