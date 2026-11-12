---
name: tout-en-fonction-de-la-ram
description: "ORDRE de le propriétaire du 24.09 (15 h) : « communique aux autres fenêtres que tout doit se faire en fonction de la RAM » — la mémoire commande le rythme ; créneaux entre deux tours pour suites et bascules, un seul porteur (Gate Sweep) jusqu'aux 469"
metadata:
  type: feedback
---

**Ordre de le propriétaire, 24.09.2026 vers 15 h, transmis mot pour mot par la fenêtre
Dokumentation : « communique aux autres fenêtres que tout doit se faire en
fonction de la RAM ».** Machine : 7 384 Mo au total ; ce jour-là 856 Mo libres
avec 7 Chrome (135 Mo) et 9 node (587 Mo). Une suite de 21 000 tests en
parallèle d'un tour de navigateur a fait sauter 22 ancres master sur « écran
INDÉCIS après 313 s » (tour 10 de la Seitenabdeckung).

**La règle jusqu'aux 469 PASS (accord de le propriétaire « ok »), posée par la
Seitenabdeckung et acceptée par Gate Sweep et moi :**
1. UN SEUL porteur des bascules deux mondes : la fenêtre Gate Sweep ; les
   autres lui donnent leurs commits.
2. Suites complètes et bascules SEULEMENT dans un créneau annoncé entre deux
   tours (« CRÉNEAU OUVERT » envoyé par la Seitenabdeckung, refermé par le
   porteur).
3. Hors créneau : bancs ciblés seulement ; sondes de production par les
   couloirs seulement quand la mémoire libre dépasse ~1 Go.
4. Mesurer AVANT de lancer quoi que ce soit de lourd :
   `powershell -NoProfile -Command "[math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)"`
5. Sous 500 Mo libres : on ne démarre plus rien, on termine, on relâche.
   Un gel CDP ou « Execution context destroyed » à ce niveau est la famine,
   pas l'app : un rouge obtenu ainsi ne vaut rien tant qu'il n'est pas rejoué
   au calme.

**Why :** le 23.09 au soir la porte mémoire avait été LEVÉE par le propriétaire
(« laisse la mémoire, lance comme ça ») ; le 24.09 à 15 h il la REPOSE, plus
stricte, parce que la campagne 469 en souffrait. La consigne la plus récente
prime : celle-ci.

**How to apply :**
- Une tâche de fond arrêtée laisse ses vitest orphelins : les chercher par
  processus (`CommandLine -like '*<worktree>*'`) et les arrêter
  ([[arreter-une-tache-narrete-pas-ce-quelle-a-lance]]).
- Ne jamais lancer une suite complète dans le main tree ni dans un worktree
  pendant un tour ; attendre « CRÉNEAU OUVERT ».
- Remplace la ligne « porte mémoire LEVÉE » de [[agents-de-fond-mangent-la-ram]].
Lié : [[gel-cdp-aleatoire]], [[deploiement-prevenir-les-autres-fenetres]].
