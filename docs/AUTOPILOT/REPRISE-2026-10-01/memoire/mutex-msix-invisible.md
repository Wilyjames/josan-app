---
name: mutex-msix-invisible
description: "20.08 — sonder un mutex nommé depuis une session lancée par l'app Claude rend toujours « absent » : le paquet MSIX isole les objets nommés ; détecter par PROCESSUS"
metadata: 
  node_type: memory
  type: reference
  originSessionId: 536ef563-6e05-4d83-9dcb-5054d1ff76c4
  modified: 2026-08-20T00:24:22.828Z
---

Troisième forme du piège MSIX, après les chemins ([[msix-chemin-virtualise]])
et les journaux en double : **les objets nommés du noyau — mutex, événements —
sont isolés entre l'intérieur et l'extérieur du paquet**.

Mesuré le 20.08.2026 : `[Mutex]::OpenExisting("JosanMarathonSupervisor-v6")`
appelé depuis une session lancée par l'application Claude rend **toujours**
« absent », alors que le superviseur tourne dehors et tient bien son mutex.
Conséquence réelle : un veilleur de remplacement a conclu « déjà mort », n'a
rien fait, et a rendu `SWAP=DEJA_MORT` — le plafond de 120 min n'est pas
entré en service et je l'ai annoncé à le propriétaire comme s'il l'était.

**La sonde qui traverse** : compter les PROCESSUS.

```powershell
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" |
  Where-Object { $_.CommandLine -match "run-marathon" }
```

Même famille que [[port-ouvert-navigateur-mort]] : la sonde testait le canal
(un objet nommé, visible seulement dans son propre monde) au lieu du service
(le processus, visible de partout). Vérifier l'existence d'un processus par
un objet nommé, à travers une frontière de paquet, ne prouve rien.

⚠ `status-marathon.ps1` porte encore cette sonde par mutex — elle est juste
quand le propriétaire la lance depuis un terminal ordinaire, fausse quand elle est
lancée depuis l'app. Voir [[marathon-v6]].
