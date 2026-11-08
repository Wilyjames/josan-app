# MA-C2 — Einreichen, ses formulaires, panneaux du bas sans onglet

Module : src/modules/ma-einreichen/. Référence : palette (maquettes/palette, classes mx-, style de A1 via claude/ma-design, fusionné jusqu'à d9e6c94e82).

| Écran | État | Captures |
|---|---|---|
| Feuille « Anträge & Belege » | ACCEPTÉE (C.rel-k4 5e3z, mineurs traités 4698b4f877) ; TK-03 Tankbeleg → onglet Tank | RAPPORTS/MA-C2/einreichen-{320,390,1440}.png |
| Formulaires Krank, Gespräch, Sonstige, Vorschuss | branchés (logique AntragModal.ok à l'identique), App.jsx L99 + L20066 avec repli | RAPPORTS/MA-C2/{sonstige,gespraech}-390.png |
| Problem melden par catégorie (EI-07/FZ-05) | branché sur les gestes existants (65f2e44315), RENDU 62jx / 8wfv | RAPPORTS/MA-C2/problem-390.png |
| Urlaub, Tausch | restent sur AntragModal (repli, DÉCIDÉ accepté) | — |
| NO-06, EI-10, EI-03 | jetons demandés à A (bus 1qiq) : L19728 + L99 (NO-06), L21556 (EI-10, EI-03) ; diff prévu dans 1qiq | — |
| Panneaux du bas sans onglet (hors Fahrzeug/Unterkunft/FG → C.ma-c1) | à faire : relever la liste exacte dans App.jsx (montages hors `tab===`), dans l'ordre de cmp/INTERACTIONS.md | — |

## Passation (RECYCLE)
- Outils : scripts/maquette/klassen-mx.cjs + ecrans/ma-c2-mx.json (classes c2- → mx-) ; conversion brute db39c76af7 (team.html#ma, script retiré).
- Hôte : ma-c2-host.css = mise en page seule ; cadre fixe en style local (pas de portail : liste n°301 close) ; un onClick par bouton (audit-gesten).
- Bancs : src/modules/ma-einreichen/__tests__/ma-c2-einreichen.test.jsx (7 cas). Rouges hérités de claude/ma-design (audit-gesten, audit-schirm, charte4b, klassen-existieren, schrift-einheitlich, r355, r3638) : pas de C2.
- Capture locale : `npx vite --port 5173`, `?dev=ma&mid=dorian-hellmann`, onglet Team, `[data-anker="ma-einreichen"]`.

Dernier état : 2026-11-08 04:22Z — tête 4698b4f877 (+ ce commit), RECYCLE envoyé.
