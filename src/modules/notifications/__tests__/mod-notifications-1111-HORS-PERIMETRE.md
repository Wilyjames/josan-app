# mod-notifications 1111 — fautes HORS périmètre (à corriger par la fenêtre propriétaire)

## H1 · `public/sw.js:349-351` — le clic sur une notification du téléphone recharge l'app ouverte
- Cas : l'app est ouverte, une saisie est en cours (formulaire non enregistré) ; le doigt touche la notification.
- Obtenu : `w.navigate(url)` recharge la page sur `/?notif=<id>` — la saisie est perdue.
- Attendu : l'app passe au premier plan, la cloche s'ouvre sur l'avis, rien n'est rechargé.
- Correction proposée : remplacer `w.navigate(url).then(focus)` par
  `w.postMessage({ typ: "glocke-oeffnen", id: <id tiré de url> })` puis `w.focus()` ;
  garder `openWindow(url)` quand aucune fenêtre n'existe. Côté cloche
  (`NotificationBell.jsx`, périmètre notifications) : écouter ce message et appeler le même
  chemin que le lien profond (`tieflinkMeldung` → `oeffne`). Les deux moitiés se livrent ensemble.

## D3 · dates au format ISO dans le texte des cloches — NON CHANGÉ (tranché)
`zielAdresseNotif.js:27`, `ereignisse.js` (Ziel, Aufgabe « Frist: 2026-11-15 », Entscheidung vertagt) :
le texte fait partie de la signature d'une cloche ; le changer réémettrait toutes les cloches déjà
posées (elles sonneraient de nouveau, lues ou non). Le plus prudent est de ne pas y toucher.
