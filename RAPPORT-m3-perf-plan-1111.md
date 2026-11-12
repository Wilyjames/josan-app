# RAPPORT m3/perf-plan-1111 — Wochenplan Dispo (M3.perf-plan)

Poste : le Wochenplan (view:plan) s'ouvrait 2× plus lentement pour la Dispo que pour Büro/GF.
Banc : boot-bank (`git show origin/m3/perf-mesure-1111:scripts/r33/boot-bank/bank.mjs`, non commité),
`--rollen einsatzleiter --cpu 4 --vor-klick-ms 10000 --pfad view:plan`, préliminaire master par défaut, RTT 250 ms.

## Causes trouvées (traces de pile dans un build non minifié)
| requête en trop | appelant | fichier | qui |
|---|---|---|---|
| `GET state:monatsabschluss` + `rpc app_state_eigen_lesen[state:monatsabschluss]` (en série, queue de la chaîne) | `rueckRepository.abwesenheitAbgleichen` relit la clé APRÈS `istGeschlossen`, même sans aucun conflit | src/modules/bestaetigung/repository.js | **M3, corrigé** |
| `rpc verlauf_seite` ×2 | `RichtigstellungMarke` (fenêtre entière, p_domaene null) + `PlanEdit` style (`verlaufListe("plan")`) au même rendu ; `von` à 1 ms d'écart → le partage « en vol » existant ne joue pas | src/lib/verlaufTabelle.js (`tabelleLesen`) | **FAUTE à A** |
| chunk `AssistentFrage` 64 Ko gz | hôte « Frage an Josan » de PlanEdit monte le vrai composant pour un champ vide | src/legacy/App.jsx l. 700 et 11214 | **FAUTE à A** (coquille livrée ici) |
| `GET (…monatsabschluss…)` puis `eigen_viele_lesen[monatsabschluss+fuelreq]`, `(tankbeleg,planungsfaelle,conf2)` puis `eigen_viele_lesen[tankbeleg+conf2]` | cause commune ligne puis part | src/supabase.js, src/lib/kvEigen.js | M3.perf-double (pas touché) |
| tâche longue la plus grosse | `zeigeAktiv` (ref-callback, ZentraleBand.jsx:30) : `getBoundingClientRect` dans le commit React → mise en page forcée de tout l'écran, 213 ms propres (CPU×4) | src/modules/gemeinsam/ZentraleBand.jsx | M3.perf-rendu (pris avant moi, même diagnostic ; mon essai rAF : max 549 → 324 ms, retiré) |

## Livré sur la branche
1. `bestaetigung/repository.js` : `state:monatsabschluss` lu seulement s'il existe un conflit candidat (le filtre « mois clos » ne fait qu'enlever ; PS-05 inchangé).
   Banc `src/modules/bestaetigung/__tests__/perf-plan-1111-monatsabschluss-nur-bei-konflikt.test.js` : ROUGE sur la prod (1 échec : lu sans conflit), VERT ici (3/3).
2. `assistent/components/AssistentFrageSpaet.jsx` (nouveau) : même DOM que AssistentFrage au repos ; vrai composant au survol/focus/premier geste ; texte, focus, « Entrée » et micro rejoués. Aucun changement visible → pas d'interrupteur.
   Banc `src/modules/assistent/__tests__/perf-plan-1111-assistent-spaet.test.jsx` : DOM identique (2 cas), pas d'import statique — VERT.
   Vérifié au navigateur (boot-bank Dispo) : chunk AssistentFrage absent à l'ouverture, chargé au focus ; focus dans le vrai champ ; « Wer kann morgen » + Entrée → réponse dans le fil.
3. Banc de la FAUTE perf-plan-1 : `src/__tests__/perf-plan-1111/assistent-wochenplan-spaet.test.js` (vert avec le patch App.jsx). Le banc de perf-plan-2 (`verlauf-seite-domaene-aus-ganzer-lesung`) est sorti de ce wagon le 12.11 et remis à A.chef-lib, porteur de src/lib/verlaufTabelle.js.

## Chiffres (même machine, même scénario ; temps = médiane de 3)
| arbre | clic→dernier octet ms | requêtes | doublons | chunks à l'ouverture | nœuds |
|---|---|---|---|---|---|
| prod 32m (avant) | 1980 / 1909 / 1966 → **1966** | 12 | verlauf_seite ×2 | AssistentFrage 64 + PlanungsPanel 9 Ko gz | 1087 |
| cette branche seule | 1514 / 1507 / 1599 → **1514** (−452) | 10 | verlauf_seite ×2 | idem | 1087 |
| branche + 2 FAUTES de A (local) | 1383 / 1379 / 1410 → **1383** (−583) | 9 | 0 | coquille 1 + PlanungsPanel 9 Ko gz (−63) | 1087 |
Le 3e chiffre se date de la fonte des FAUTES. Reste vers ≤ 1,2 s : les deux `eigen_viele_lesen` en série après le GET groupé (M3.perf-double) et la mise en page forcée de `zeigeAktiv` (M3.perf-rendu).
Note banc : sans le préliminaire master (`--vorlauf nein`), l'entrée « Disposition » de la Dispo ouvre Baustellen-Postfach (compteur > 0, `zentraleZiel`) et non le Wochenplan — le scénario du chef (avec préliminaire) ouvre bien le Wochenplan.

## Contrôles
eslint (fichiers touchés) 0 ; `npm run build` OK ; gate-sweep 40/40 ; kontrollen.mjs code 0 (fichiers générés remis) ; src/modules/diagnose, src/__tests__/wortlaut-*, src/__tests__/hotfix-*, src/modules/assistent, src/modules/einsatzsteuerung : 2272/2272 ; v10.loi + design.klassen-existieren 12/12 ; src/modules/bestaetigung vert. Rouges : les 2 `.rouge` ci-dessus seulement (attendus).
wc -l : App.jsx 22520, styles.js 21440, roles.js 1901 (inchangés ; patch App.jsx = 2 lignes remplacées).

## POINT D'ARRÊT
Branche fusionnée avec la prod a6d314d568. RENDU FAUTE à A posé (patch des 2 fichiers). Reste : (a) quand m1/ba-07-gf-1111 (platzhalterFrageId(liste, kontext.drole), src/modules/assistent/platzhalter.js) est en prod, la coquille AssistentFrageSpaet prend la même règle de texte d'aide (sinon il change au premier survol) + banc DOM identique rejoué par profil ; (b) VERDICT de A sur les FAUTES ; ensuite remesurer l'arbre fusionné (3 courses) et passer les 2 bancs `.rouge` en `.test.js`.

## RÈGLE NAVIGATEUR (M3, 12.11 …8eg9) — notée par M3.chef-perf
Les mesures de ce wagon ont tourné sur boot-bank (m3/perf-mesure-1111), en local. L'app y est servie sous bank.staging.localhost, avec un double local. Toute requête non locale est coupée : route → abort, et `fremd` = 0. Tout WebSocket est intercepté. Aucun navigateur lancé par cette fenêtre après 11.11 23:35Z. À la prochaine mesure, utiliser boot-bank @520fca042c ou plus récent. Cette version met des clés PROD bidon au build et refuse de servir un build qui porte un hôte Supabase réel.
