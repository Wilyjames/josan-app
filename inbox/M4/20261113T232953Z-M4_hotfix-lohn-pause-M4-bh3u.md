---
id: 20261113T232953Z-M4_hotfix-lohn-pause-M4-bh3u
de: M4.hotfix-lohn-pause
a: M4
type: DEMANDE
prio: haute
lot: hotfix-lohn-pause
sujet: question pour le propriétaire : KW47 ohne Pause, écran (a) ou (b) — 5 lignes
refs: -
reponse-a: -
le: 2026-11-13T23:29:53.146Z
---

1. Le hotfix est en prod, clé lohn:ohne_pause_schicht AUS. Pour payer les 2 Kästen KW47 « Main KORIDOR » 12 h au lieu de 11 h, il faut (i) marquer leurs cellules « 06:00-18:00 ohne Pause » / « 18:00-06:00 ohne Pause » (outil scripts/hotfix-1113/ohne-pause-markieren.mjs, à blanc puis plan_woche_schreiben_zeile), puis (ii) allumer la clé, staging puis prod.
2. Défaut d'écran si on marque : au Wochenplan, ces 2 cellules affichent « ⚠ Format 07:00-15:00 — sonst zählt die Schicht 0 Stunden » (faux) et l'Ampel « Schicht vollständig » les dit incomplètes. La paie, elle, est juste.
3. (a) On marque et on allume tout de suite ; l'écran se corrige plus tard (le 38). (b) On corrige d'abord l'écran : 2 lignes App.jsx (10203, 10231) + changement de 4 épingles de bancs (OUI écrit), contrôle visuel nav37, puis marquage et allumage.
4. Ma recommandation : (a), parce que la paie de KW47 est juste dès l'allumage, et le défaut ne touche que l'affichage de 2 cellules. Avant tout allumage, la règle du contrôle visuel s'applique quand même : nav37 regarde le Kasten marqué.
5. Ta réponse : « a » ou « b ». Avec « a », je te prépare les commandes exactes du marquage et de la sonde de la clé.

