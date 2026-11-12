---
name: system-health-demo-laisser
description: "30.09 : sur le banc ?dev=dispo, System-Health montre deux Fehler INVENTÉS (seedeDemoDiagnose) et deux Achtung de démo ; le propriétaire : « si c est juste en demo il faut laisser »"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 59825252-f399-4bbe-b0b6-8d4f3a41edfb
  modified: 2026-09-30T09:58:47.228Z
---

Le 30.09 au matin, le propriétaire a lu System-Health dans le volet navigateur ouvert sur le banc (`localhost:5173/?dev=dispo`). Il a demandé de corriger les « Fehler & Bugs », l'« Achtung » de Synchronisation / Echtzeit et celui de Supabase-Speicher. Les trois naissent du mode démo.

**Fehler & Bugs.** `seedeDemoDiagnose()` (src/modules/diagnose/errorLog.js) sème à chaque démo un faux avertissement mémoire et deux faux Fehler : un TypeError dans `Cockpit.jsx:1042`, fichier qui n'existe pas, et un délai dépassé de l'import Excel. Ces entrées n'atteignent jamais le vrai journal de l'appareil, pour trois raisons :
- en démo, `persist()` n'écrit rien ;
- `setDemoMode` recharge la page à la sortie ;
- l'écran d'accueil et son bouton « Demo laden » ne s'affichent pas pour un compte connecté (App.jsx rend « Lädt … » tant qu'il n'y a pas de session).

**Supabase-Speicher.** Le banc n'a pas de session, et `anon` n'a pas le droit d'exécuter `app_speicher_statistik` (« permission denied »). Le droit est accordé à `authenticated` (migration 20260906235500), et aucune migration ne l'a retiré depuis. Ce n'est pas mesuré en production.

**Synchronisation.** `synchroStatus` rend WARN dès que DEMO est vrai. C'est voulu.

Les autres signaux orange de cet écran viennent aussi de la démo :
- les 67 constats de la Sentinelle sont les semis écrits avant le premier geste ;
- les deux Befunde sont calculés sur les données de démo.

Réponse de le propriétaire : « si c est juste en demo il faut laisser ». Rien n'a été modifié.

**Why:** un signal qui n'existe qu'en démo ne gêne pas l'exploitation. Le changer toucherait des bancs qui épinglent ce comportement (logic.test, errorLog.test, vt10f-diagnose-admin). Le volet navigateur est partagé : un écran du banc peut passer pour la production.

**How to apply:**
- Devant une erreur de System-Health, chercher d'abord si elle naît de la démo (`seedeDemo*`, `DEMO`, `?dev=`).
- Si oui, dire d'où elle vient et ne rien corriger sans nouvel ordre.
- Pour la production, demander le texte exact affiché sur l'appareil de le propriétaire : le journal vit dans le localStorage de chaque appareil.

Voir [[verifier-un-ecran-en-local-dev-dispo]], [[un-verdict-ne-parle-pas-au-nom-de-l-app]].
