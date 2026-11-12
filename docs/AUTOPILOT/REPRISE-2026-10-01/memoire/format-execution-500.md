---
name: format-execution-500
description: "Format OBLIGATOIRE d'exécution des 500 scénarios — 20 groupes de 25, et pour CHAQUE scénario le SOLL de CHAQUE Abteilung et de CHAQUE profil"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 81a92691-43c7-42cf-b18e-d803a1970623
  modified: 2026-08-07T18:45:59.405Z
---

Exécution des 500 scénarios (`JOSAN_500_SCENARIOS_TEMPS_REEL.md`) : format imposé par
le propriétaire le 08.08.2026, après trois rappels. Ne plus le lui faire répéter.

**Le regroupement.** 20 groupes de 25 : G01 = S001→S025, G02 = S026→S050, … G20 =
S476→S500. Un groupe porte UN libellé de scénario regroupé, mais les 25 situations
doivent être **réellement testées** — jamais couvertes par un cas moyen. Le
regroupement doit être conçu pour que tout soit testé.

**Pour CHAQUE scénario, sans exception :**
- le libellé du scénario ;
- le **SOLL de chaque Abteilung** (les 47 Bereiche de la navigation) ;
- le **SOLL de chaque profil** (les 12 Dispo) et des Mitarbeiter concernés ;
- le **TEST** exécuté ;
- l'**IST** mesuré, chiffré ;
- le verdict.
Écrire « rien » explicitement quand rien ne se passe — ne jamais passer un Bereich
sous silence. Notifications, synchronisation, Lohn, coûts, Statistik : rien n'est
facultatif.

**Vérification navigateur** à chaque scénario (capture d'écran), en plus de la mesure.

**Quand SOLL ≠ IST :** corriger la cause, puis **refaire le même contrôle et
remontrer le résultat** avant de passer au suivant.

**Avant de commencer une campagne :** remettre l'app à zéro (bouton
« 🗑 Einsatzplanung entfernen » des Stammdaten + vider le Datencenter), sans jamais
toucher la base réelle — le mode démo écrit uniquement en mémoire
(`if(DEMO){…return;}` dans `sSet`/`sGet`), c'est prouvé.

**Ne pas faire :**
- justifier ou commenter le scénario regroupé — le propriétaire veut le test et les chiffres ;
- livrer un groupe sans la grille par Abteilung et par profil ;
- **citer les numéros S0xx une fois le scénario reformulé** — le groupe s'appelle
  G01…G20, point. On montre G02 et son impact sur tous les modules, profils et
  Mitarbeiter, jamais un déroulé S026, S027, S028… ;
- décrire dans le scénario ce que le rapport n'a pas mesuré (dire « matériel
  préparé » puis afficher « Material : rien » est une faute) ;
- oublier un module : Material-QR, Statistik détaillée, les 11 Bereiche du
  Fuhrpark et le reste des 47 en font partie.

Voir [[wortlaut-fait-foi]] et [[pas-d-agents]].
