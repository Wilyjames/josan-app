# `hotfix:glossar_1216` — un seul mot par chose (clé client)

FIX-COHÉRENCE (audit 4, point 3.4), écrit le 17.12 par C4. Clé client `read_from["hotfix:glossar_1216"]`.
Seul « an » allume ; toute autre valeur ou une carte illisible = AUS. Aucune migration, aucune donnée.

Le glossaire (`GLOSSAR`, `src/lib/kohaerenz1216.js`) : Ziel (pas « Soll ») · Schritt (maillon des heures, pas « Glied ») ·
Ablauf-Schritt · Wartezeit (pas « Totzeit ») · Zwilling-Steuerung (l'écran de réglage) · Leitstand · Durchspielen · der Zwilling.

| AUS (défaut) | AN |
|---|---|
| les titres d'hier | « Totzeit » → « Wartezeit » (KetteReste, Beobachter) ; « Regler & Simulation » et « Steuerung des Netzes » → « Zwilling-Steuerung » ; « Regler · Glieder » / « Jedes Glied » → « Schritte » / « Jeder Schritt » ; « Soll je Regelkreis » → « Ziel je Regelkreis » |

Première passe : les exemples cités par l'audit. Les ≈ 214 « Soll » et les autres noms (Probe, Übung, Szenario…) restent
à reprendre, écran par écran, sous la même clé.

Allumer : `read_from["hotfix:glossar_1216"] = "an"`. Retour : la remettre à « aus » (ou l'ôter) ; rien à nettoyer.

Banc : `src/__tests__/kohaerenz-1216/du-glossar-1216.test.js`. UTC et Europe/Berlin.
