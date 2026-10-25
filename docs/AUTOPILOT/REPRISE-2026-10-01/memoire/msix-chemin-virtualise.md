---
name: msix-chemin-virtualise
description: "L'app Claude est un paquet MSIX — %APPDATA%\\Claude et %LOCALAPPDATA% sont virtualisés ; le chemin physique du CLI, visible de partout, est sous Packages\\Claude_pzs8sxrjxfjjc"
metadata: 
  node_type: memory
  type: reference
  originSessionId: 536ef563-6e05-4d83-9dcb-5054d1ff76c4
  modified: 2026-08-27T12:27:52.708Z
---

L'application Claude de bureau est un **paquet MSIX**, et Windows virtualise ses
dossiers. Conséquence mesurée le 15.08.2026 : le CLI vit en apparence dans
`%APPDATA%\Claude\claude-code\<version>`, mais ce chemin n'est visible que d'un
processus **fils de l'application**. Depuis un processus lancé dehors (tâche
planifiée, service), le dossier figurait dans le PATH et `Test-Path` répondait
pourtant `False` dessus.

Le chemin **physique**, lui, marche de partout :

```
%LOCALAPPDATA%\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\Claude\claude-code\<version>\claude.exe
```

Même piège pour `%LOCALAPPDATA%` en général : un fichier écrit d'un côté est
invisible de l'autre. Deux journaux homonymes peuvent coexister et on peut en
lire un, figé, pendant que l'écriture se fait dans l'autre. Le jeton d'auth,
lui, n'est pas virtualisé.

Utile bien au-delà de l'AUTOPILOT (désinstallé le 16.08) : dès qu'un script
hors application doit appeler le CLI, viser le chemin physique. Voir aussi
[[deploiement-code-sortie]] pour lire proprement ce que ce CLI renvoie.

**La leçon payée le 27.08 — les ÉCRITURES aussi.** Un `touch`/`Set-Content`
depuis mes processus (fils de l'app) vers `%LOCALAPPDATA%\JosanV10` partait
dans `Packages\Claude_*\LocalCache\Local\JosanV10` : le STOP du moteur v10
restait invisible à la série réelle (qui a continué à lancer des workers), et
la session née de la fenêtre de connexion lancée depuis l'app restait
invisible au worker réel — des heures de faux mystères « session VIVANTE
ici, ABSENTE là ». **Correctif durable : la maison du moteur vit sous
`C:\Users\wilfr\JosanV10` (USERPROFILE, non virtualisé), un seul monde,
prouvé par banc bidirectionnel** (tâche planifiée réelle qui lit mon
marqueur et me répond — `scripts/v10/moteur/einmal-umzug.ps1`). Pour agir
dans le monde réel malgré la virtualisation : une tâche planifiée one-shot,
créée avec `-AllowStartIfOnBatteries` (sans quoi elle reste « Queued » sur
batterie). L'ancienne maison AppData réelle est archivée dans
`C:\Users\wilfr\JosanV10\archiv-maison-appdata`.
