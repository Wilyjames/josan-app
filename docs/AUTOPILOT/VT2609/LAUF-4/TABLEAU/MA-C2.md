# MA-C2 — Einreichen, ses formulaires, panneaux du bas sans onglet

Module : src/modules/ma-einreichen/. Référence : palette (maquettes/palette, classes mx-, style de A1 via claude/ma-design, fusionné jusqu'à d9e6c94e82).

| Écran | État | Captures |
|---|---|---|
| Feuille « Anträge & Belege » | ACCEPTÉE (C.rel-k4 5e3z, mineurs traités 4698b4f877) ; TK-03 Tankbeleg → onglet Tank | RAPPORTS/MA-C2/einreichen-{320,390,1440}.png |
| Formulaires Krank, Gespräch, Sonstige, Vorschuss | branchés (logique AntragModal.ok à l'identique), App.jsx L99 + L20066 avec repli | RAPPORTS/MA-C2/{sonstige,gespraech}-390.png |
| Problem melden par catégorie (EI-07/FZ-05) | branché sur les gestes existants (65f2e44315), RENDU 62jx / 8wfv | RAPPORTS/MA-C2/problem-390.png |
| Urlaub, Tausch | restent sur AntragModal (repli, DÉCIDÉ accepté) | — |
| NO-06 | FAIT (jetons A foho L19728 + L99) : eingangMelden après dépôt accepté, EINGANG_ART, banc ⑧ | — |
| EI-10, EI-03 | MANQUE SERVEUR → A (aucun écrivain MA : réponse à une Rückfrage, AU après coup) ; L21556 non touchée | — |
| T1 responsive (C.rel-css 1fch) | B1/M1/M2 corrigés 08e2d7ccaf ; banc scripts/css-mobil/ma-c2-t1-senden-tastatur.cjs 0 rouge (9 tailles × 3 formulaires) | RAPPORTS/MA-C2/krank-t1-320.png |
| Feuille Suche (MaSearch) | module ma-suche, Tor + repli, maSuchTreffer partagé ; jetons L20059 + L99 demandés (bus alfi) | — |
| Panneaux du bas sans onglet | relevé MaApp : NotificationBell (en-tête A1), MaSearch (C2), MaC2Antrag (fait), FirstLogin (NW-06 → C1), JosanKnopf (bouton) | — |

## Passation (RECYCLE)
- Outils : scripts/maquette/klassen-mx-c2.cjs + ecrans/ma-c2-mx.json (classes c2- → mx-) ; conversion brute db39c76af7 (team.html#ma, script retiré).
- Hôte : ma-c2-host.css = mise en page seule ; cadre fixe en style local (pas de portail : liste n°301 close) ; un onClick par bouton (audit-gesten).
- Bancs : src/modules/ma-einreichen/__tests__/ma-c2-einreichen.test.jsx (7 cas). Rouges hérités de claude/ma-design (audit-gesten, audit-schirm, charte4b, klassen-existieren, schrift-einheitlich, r355, r3638) : pas de C2.
- Capture locale : `npx vite --port 5173`, `?dev=ma&mid=dorian-hellmann`, onglet Team, `[data-anker="ma-einreichen"]`.

Dernier état : 2026-11-08 05:5xZ — tête 08e2d7ccaf (+ ce commit). En attente : jetons alfi.

Dernier état : 2026-11-08 — fusions base 8af76ac805 puis coque bb8e336ce4 faites ; M9 (banc mx-prof-* + mutant) vert ; M22 (px bruts → jetons --mx-px-N, banc + mutant) vert ; M23 toléré. M2 BLOQUÉ (voir RENDU à B).
