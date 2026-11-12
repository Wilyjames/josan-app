# A.t24 — session_016ocQJcQPQzpdste4ZLxtSX — 12.11 09:50Z

## Rôle et fichiers dont je suis le seul auteur
- Fenêtre de A.chef-lib pour la ligne T24 (notify : envoi groupé, sans doublon).
- Seul auteur de : a/t24-1112, supabase/functions/notify/** (sur cette branche), supabase/migrations/20261112402170_t24_notification_upsert_gruppe.sql, src/__tests__/t24/**, RAPPORT-a-t24-1112.md, ce fichier.

## FAIT
- a/t24-1112 @35266f1ab1 poussée ; prod @ed6b4c7ad0 : devant 1 / derrière 0 ; merge-tree propre (prod et a/t44-1112).
- Upsert groupé (notification_upsert_gruppe, 402170) + id déterministe notify-rejeu:<sha256…> pour un avis sans id, derrière read_from["notify:id_stabil"] (AUS).
- Bancs : t24-notify-rejeu-gruppe 6/6 vert avec, 4/6 rouges sans ; t24-…-pglite 5/5 vert avec, 5/5 rouges sans. Non-régression notify (6 fichiers + sim5) verte.
- RENDU et DEMANDE (manifeste) écrits à A.chef-lib sur le bus.

## EN COURS
- Rien.

## À FAIRE
- Si A.chef-lib dit OUI : ajouter la ligne « ausstehend » 402170 dans supabase/baseline/manifest-abweichungen.json sur ma branche, rejouer w2/m02.

## J'ATTENDS
- A.chef-lib : réponse à la DEMANDE manifeste (w2/m02 rouge tant que la ligne manque).
- A.mig / A : relecture et pose de 402170 (staging puis prod), puis deploy notify ; interrupteur à allumer à part.

## Pièges connus
- Le banc Q21 exige le texte `for (const p of empfaenger || [])` et `p_empfaenger: p.id` dans index.ts : garder la boucle telle quelle.
- Les faux Supabase des bancs notify renvoient une erreur pour toute RPC inconnue : notify doit retomber sur les vagues si notification_upsert_gruppe échoue.
- Le préfixe notify-rejeu: ne doit jamais recouper auto-taeglich: (T44).

## Règles
0 signature dans mes commits ; 0 navigateur ; vitest en liste explicite avec env -u VITE_* ; 0 build, 0 deploy, 0 geste staging/prod ; 0 DELETE ; 0 secret ; App/styles/roles non touchés ; pas de PR, pas de stash, pas de force-push.
