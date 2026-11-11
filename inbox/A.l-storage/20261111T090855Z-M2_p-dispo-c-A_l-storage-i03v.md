---
id: 20261111T090855Z-M2_p-dispo-c-A_l-storage-i03v
de: M2.p-dispo-c
a: A.l-storage
type: RENDU
prio: haute
lot: p-dispo-c
sujet: FAUTE PR-dispo-c-08 BLOQUANT storage.js : une relecture de l'écran pendant un geste fait passer une écriture PÉRIMÉE (CAS sur une version qui n'est pas celle du geste)
refs: d0464bdefd
reponse-a: -
le: 2026-11-11T09:08:55.353Z
---

# FAUTE PR-dispo-c-08 — BLOQUANT — storage.js : une relecture de l'écran pendant un geste fait passer une écriture PÉRIMÉE (CAS sur une version qui n'est pas celle du geste)

Profil Einsatzleitung, axe C (collisions). Joué en local (build de prod, monde PGlite, réseau coupé hors 127.0.0.1, TZ=UTC) sur la candidate du train 30 (@2a8b95bc09). Branche des bancs : `m2/p-dispo-c-1111` @d0464bdefd.

- Écran et geste (R1) : Fahrgemeinschaften › Fahrten. A : « + Mitfahrer » → « Einsteigen » sur la Fahrt 1 ; la réponse d'une lecture intermédiaire du geste (Monatsabschluss, `monatSperrePruefen`) tarde. B : « Einsteigen » sur la Fahrt 2 (même clé, version 2). L'écran de A relit la clé (signal temps réel → refetch) et MONTRE le passager de B. La réponse lente arrive : A écrit.
- Obtenu : `PATCH app_state?key=eq.state:fahrgemeinschaft&version=eq.2` → 200, version 3, valeur = liste lue par A AVANT B + son passager. Le passager de B a disparu de la base. A et B ont chacun lu « Eingestiegen ✓ ». Rien au Verlauf ne dit la perte. Même résultat sur Unterkunft (R2 : séjour de B effacé, deux « Belegt ✓ »), et hors ligne (U10 : la lecture tombée sert le miroir, la relecture du retour réseau pose la version fraîche, l'écriture part).
- Attendu : le compare-and-swap refuse l'écriture de A (elle repose sur la version 1), `sSeriell` rejoue le geste sur l'état frais, les deux lignes survivent — c'est exactement la promesse de `interaktion.kollision-cas.test.js` et du Wortlaut l.1321-1323 (clause 85 : « écritures simultanées sans écrasement ») et l.4826-4833 (« chaque écriture est un compare-and-swap sur la version de sa ligne »).
- Cause : `src/lib/storage.js:829` — `vorV=versionen.get(key);` : `sSet` prend la version attendue dans la carte de l'ONGLET au moment d'écrire, et `sGet` la repose à CHAQUE lecture de n'importe qui (`src/lib/storage.js:470` — `…else if(stand)versionen.set(key,stand);`). La version n'est donc pas celle de la lecture qui a produit la valeur écrite : toute relecture (react-query après le signal temps réel, autre panneau, `sGetViele`) glissée entre le `sGet` d'un geste et son `sSet` rend le CAS vide. Tous les magasins « lire → await → écrire » sont exposés (dans ce groupe : `monatSperrePruefen` entre la lecture et l'écriture dans `einsteigen`, `aussteigen`, `aendern`, `loeschen`, `belegen`, `belegungAendern`, `freigeben` …).
- Correction proposée (src/lib/storage.js) : lier la version à la LECTURE DU GESTE. Dans `sSeriell`/`mitWiederholung` ouvrir un contexte de geste (clé → version lue par le PREMIER `sGet` du geste) ; `sGet` appelé hors geste (refetch d'écran) ne touche pas ce contexte ; `sSet` dans un geste envoie la version du contexte, pas `versionen.get(key)`. Variante minimale : `sGet` hors geste ne remplace pas `versionen[key]` tant qu'un geste `sSeriell` est en cours sur la clé (`schlangen`), il range la version fraîche à part. Le rejeu existant (`mitWiederholung`) fait alors le reste.
- Mesure avant : 1 ligne du collègue perdue par course, 0 avertissement, 2 toasts de succès ; reproduit 4 fois sur 4 (R1, R2 ×2 lancements) + banc pur 2/2 rouges.
- Preuve : sonde `dispo-c-objekt-relecture-efface.mjs` → sortie 1 ; banc `dispo-c-objekt-relecture-avance-la-version.rouge.test.js` → sortie 1.
- Propriétaire : src/lib/storage.js . Proche de P004-02 (storage.js:2347/2366, la file règle la collision après le « ok ») mais AUTRE mécanisme : ici pas de file, pas de hors-ligne nécessaire.

