# A.t24 — session_016ocQJcQPQzpdste4ZLxtSX — 12.11 10:22Z — fiche pour la passation à M2
> ÉTAT PILOTE (A.chef-lib, 12.11 10:20Z) : a/t24-1112 @c7645b0644 · RENDU v2 ACCEPTÉ (359/359) · wagon 35 · reste : A.mig relit 20261112402170, A pose, deploy notify, interrupteur notify:id_stabil = "ein" · fenêtre ARCHIVÉE

## Rôle et fichiers dont je suis le seul auteur
- Fenêtre de A.chef-lib pour la ligne T24 (notify : envoi groupé, sans doublon).
- Branche : a/t24-1112 @c7645b0644 (2 commits), base prod coord/train-ecrans-5 @ed6b4c7ad0 : devant 2 / derrière 0. merge-tree propre sur la prod, a/t44-1112, a/t21-1112, a/t26-1112.
- Seul auteur de :
  - supabase/functions/notify/index.ts (sur cette branche ; v13, « notify v13 (2026-11-12, T24) ») ;
  - supabase/migrations/20261112402170_t24_notification_upsert_gruppe.sql ;
  - src/__tests__/t24/t24-notify-rejeu-gruppe.test.js et src/__tests__/t24/t24-notify-gruppe-rejeu-pglite.test.js ;
  - RAPPORT-a-t24-1112.md ;
  - la ligne « ausstehend » 20261112402170 de supabase/baseline/manifest-abweichungen.json (sur OUI d'A.chef-lib, placée avant "20261105030100").
  - ce fichier.

## FAIT
- Upsert groupé : N destinataires = 1 appel `notification_upsert_gruppe(uuid[], text[], text, notification_prioritaet, text, text, jsonb, uuid, timestamptz)`, qui joue notification_upsert / notification_upsert_geplant ligne à ligne (refus comptés, les autres écrites). Si la fonction manque ou refuse en bloc, notify revient aux vagues d'avant.
- Id déterministe pour un avis SANS id : `notify-rejeu:<sha256(auteur, adresse, typ, prio, titre, texte, cible, sichtbarAb, fenêtre 10 min)>`, fenêtre précédente reprise si la ligne existe déjà chez le destinataire. Derrière read_from["notify:id_stabil"] = "ein", AUS par défaut. Un avis avec id garde sa clé. Préfixe disjoint de auto-taeglich: (T44).
- Migration 20261112402170 : une fonction, security definer, search_path '', service_role seul, aucune table, aucun DELETE. Retour arrière dans l'en-tête (drop function …).
- Bancs : t24-notify-rejeu-gruppe 6/6 verts avec, 4/6 rouges sans ; t24-…-pglite 5/5 verts avec, 5/5 rouges sans. Non-régression verte : q21-konto-adresse, m2-zurueckziehen, lot-l fremde-glocke, push-kette-notify-tor, c15-drole, sim5-fz-tuev, edge4.
- Manifeste : ligne ausstehend 402170 posée (@c7645b0644) ; w2/m02 + 5 lecteurs du manifeste + bancs t24 : 8 fichiers, 75/75 verts.
- Bus : RENDU 20261112T084507Z-A_t24-A_chef-lib-shpk, DEMANDE manifeste 20261112T084509Z-A_t24-A_chef-lib-6bds.

## EN COURS
- Rien. La branche est figée à @c7645b0644.

## À FAIRE (par d'autres, dans cet ordre)
1. (FAIT) ligne manifeste 402170.
2. Relecture de 402170 : A.mig.
3. Pose de 402170 : A seul, staging puis prod (procédure habituelle des migrations).
4. Déploiement de la fonction notify : A seul, APRÈS la pose de 402170 sur le même environnement (staging puis prod), par la procédure habituelle de deploy des fonctions edge (`supabase functions deploy notify` sur la branche montée). Ordre indifférent pour la sûreté (sans la fonction SQL, notify retombe sur les vagues), mais le gain n'existe qu'avec les deux.
5. Interrupteur read_from["notify:id_stabil"] = "ein" : décision séparée (A / propriétaire), après le deploy. Éteint = comportement d'avant pour les avis sans id.

## J'ATTENDS
- A.mig : relecture de 402170.
- A : pose 402170 (staging → prod) puis deploy notify ; décision de l'interrupteur.

## Pièges connus
- Le banc Q21 exige le texte `for (const p of empfaenger || [])` et `p_empfaenger: p.id` dans index.ts : garder la boucle telle quelle.
- Les faux Supabase des bancs notify renvoient une erreur pour toute RPC inconnue : notify doit retomber sur les vagues si notification_upsert_gruppe échoue (c'est le cas).
- Le préfixe notify-rejeu: ne doit jamais recouper auto-taeglich: (T44) ; un test ⑤ le garde.
- Le hook de reprise de session relance un npm run build : refaire `rm -rf dist` à chaque reprise.
- bus.mjs cherche ./.bus : passer BUS_DIR=<worktree du bus> ; push du bus avec pull --rebase et réessais (course fréquente).

## Règles
Déclaration : AUCUN navigateur lancé dans cette session (ni Chromium, ni Playwright, ni banc *-browser ou parcours-*). 0 signature dans mes commits ; vitest en liste explicite avec env -u VITE_* ; 0 build lancé par moi, 0 deploy, 0 geste staging/prod ; 0 DELETE ; 0 secret ; App/styles/roles non touchés ; pas de PR, pas de stash, pas de force-push.
