# P96 — L'écran à contrôler AVANT d'allumer la Plansperre

14.11.2026 · train 42 · couloir C-PLAN-a. Dépend de P3 P40 (déjà livré).

Les trois interrupteurs s'allument au train 43, dans cet ordre et pas un autre :
`funktion.code_normalisieren`, puis `plansperre.je_funktion`, puis `plan.sperre_serveur`.
Condition commune donnée par le propriétaire : **contrôle visuel de l'écran et de la
navigation avant chaque allumage**. Cette fiche dit ce qu'il faut regarder, et ce qui
doit être vrai pour que l'allumage soit permis.

Rappel de la règle du propriétaire : **aucun droit n'est retiré sans sa décision.**
Allumer n'enlève rien à personne. C'est seulement quand la Verwaltung durcit une case
(par exemple « Prüfungsschein Helfer → sperrt auch wenn fehlt ») que des personnes
deviennent non planifiables — et l'écran doit alors les nommer AVANT.

## 1. Les écrans et les ancres

| ce qu'on ouvre | ancre | fichier |
|---|---|---|
| Verwaltung › « PLANSPERRE — JE FUNKTION » | `verwaltung.plansperre-je-funktion` (`data-testid="plansperre-je-funktion"`) | `src/modules/verwaltung/components/PlansperreJeFunktion.jsx` |
| Wochenplan, refus d'une personne fermée | toast / bandeau « nicht planbar » | `src/data/repositories/planung.js` (`PLAN_TABELLEN_REFUS.nicht_planbar`) |
| Papierkorb du plan, restauration refusée | motif « nicht planbar » | `src/modules/papierkorb/logic.js` (`PAPIERKORB_GRUND.nicht_planbar`) |
| Qui tient la fonction (Lage) | la même question que la porte | `src/modules/verwaltung/plansperreLage.js` (`lageFuerFunktion`) |

## 2. Ce qu'il faut voir, interrupteurs ÉTEINTS (l'état d'aujourd'hui)

1. L'écran « PLANSPERRE — JE FUNKTION » s'ouvre en **lecture seule** : chaque fonction
   avec ses types de documents et leur niveau, et la phrase « kein Dokument sperrt diese
   Funktion » là où rien ne ferme.
2. Aucune case n'est modifiable, et aucune personne n'est annoncée comme fermée.
3. Le Wochenplan planifie comme aujourd'hui : aucun refus « nicht planbar » n'apparaît.
4. Le Papierkorb restaure comme aujourd'hui.

## 3. Ce qu'il faut voir, une fois allumé (contrôle d'allumage)

1. `funktion.code_normalisieren` d'abord : les codes de fonction se lisent pareil partout
   (c'est lui qui rend les deux écrans d'accord ; sans lui, une même fonction peut porter
   deux codes et la case ne tombe pas sur la bonne personne).
2. `plansperre.je_funktion` ensuite : chaque case (fonction × type de document) devient
   choisissable entre « nicht verlangt », « Hinweis », « sperrt », « sperrt auch wenn
   fehlt ». **Un durcissement NOMME d'abord les personnes qui seront fermées** : c'est le
   point à vérifier en premier, sur une case qui touche peu de monde.
3. `plan.sperre_serveur` en dernier : le serveur refuse ce que l'écran refuse déjà. Le
   refus arrive en phrase allemande entière, jamais en code nu :
   « Mitarbeiter nicht planbar (Plansperre: Nachweis fehlt oder abgelaufen) … ».
4. L'homme **sans aucune fonction** est jugé comme Helfer, des deux côtés (F-PLAN-02) :
   l'écran « qui est fermé » et la porte doivent donner la MÊME liste. S'ils diffèrent,
   on n'allume pas.

## 4. Les tailles et les thèmes (contrôle visuel, nav37)

À 390 px et à 1280 px, en clair et en sombre :
- l'écran « PLANSPERRE — JE FUNKTION » : aucune case coupée, aucun texte tronqué, la
  liste des personnes fermées lisible en entier avant de confirmer ;
- le refus du Wochenplan : la phrase tient dans le toast sans être rognée ;
- au clavier seul : on atteint chaque case et le bouton de confirmation, et l'ordre de
  tabulation suit l'ordre visible.

## 5. Ce qui doit être posé avant d'allumer

- P3 P40 (livré) : la part client — case posée sur le type ÉCRIT au magasin (F-PLAN-01),
  sans fonction = Helfer (F-PLAN-02), retour arrière d'une Zuordnung de Rechnung
  (F-PLAN-08, part M3.lnp3), kiFluss au jour de Berlin (T-04), refus en phrase allemande.
- La part Verwaltung de P40 (`repository.js`, `plansperreFunktion.js`,
  `PlansperreJeFunktion.jsx`) : couloir C9, demandée par le bus.
- La ligne de `src/supabase.js` (le refus jugé « nicht_planbar » ne doit pas être pris
  pour une absence de part) : M4 SOCLE-RESEAU. **Sans elle, le motif se perd sur la voie
  KV** : le banc `m2-plansperre-client-2-1111/kv-nicht-planbar-bout-en-bout-pglite` le
  mesure et reste rouge tant qu'elle n'est pas posée.

## 6. Le comptage des « sans fonction »

Le propriétaire veut **le nombre de personnes sans fonction avant l'allumage**. Ce
comptage se fait en LECTURE SEULE et par qui a le droit de lire la prod : ce n'est pas
fait ici (aucune fenêtre de couloir ne lit la prod). La question que compte
`lageFuerFunktion` est la même que celle de la porte ; c'est elle qu'il faut poser sur
les données réelles, fonction par fonction, avant de durcir une case.
