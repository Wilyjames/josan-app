# Porte — pose 2, quart 2/4 (vitest --shard=2/4), tête ae22ad2560

Tête testée : z1/zwilling-fusion-1213 @ ae22ad2560. Elle contient la pose 1 7753802f0f et le correctif PGlite par fuseau. Bancs navigateur exclus. TMPDIR hors du dépôt.

| Fuseau | Fichiers | Tests | Verts | Échecs | Sautés |
|---|---|---|---|---|---|
| UTC | 2647 | 24728 | 24685 | 3 | 40 |
| Europe/Berlin | 2647 | 24728 | 24684 | 4 | 40 |

Chaque rouge a été rejoué seul, puis comparé à c3f1920597 (pose 1) :
- **NOUVEAU** — `src/__tests__/lauf4/leser-anker-poser.test.js` ⑬ : l'artefact `docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md` n'a pas été régénéré après la fusion de la pose 1 (6131 `data-anker` littéraux attendus, 6123 trouvés). Vert sur c3f1920597. À faire par FUSION : `node scripts/v10/lauf4/leser-anker-poser.mjs`.
- **NOUVEAU** — `src/modules/zwillingRegler/leitstand/__tests__/f2b-leitstand-1213.test.jsx`, test « Schalter » : `zwilling:bilanz_gemessen_1213` et `zwilling:plan_wirkung_1213` n'ont pas de fiche dans docs/schalter. Clés arrivées avec N2, 5ab1e10905.
- CHARGE — `l-storage-1111/off-c-01-rueckkehr-mit-erwartung-geht-allein` ⑤, en Berlin seulement : vert seul (6/6).
- Pas un rouge — `parcours-015-1111/garde-p015` « LE CAS RÉEL » : rouge hors lanceur (le conteneur porte des variables Supabase staging), déjà rouge sur c3f1920597, et 23/23 sous `scripts/profils-1111/lanceur-sur.sh`.

Passage précédent, sur d75bacf660 (sans la pose 1) : 17 rouges NOUVEAUX, triés et confiés (Q6 77abb666a1, Q2 a4966aa7aa, HF3 eb4c40f32e, d71397c5e0, F5b 95514f58ce, HF2/Q2, N3). Ils sont tous verts sur ae22ad2560.

Incident de la porte, réparé : `git bisect run` passe GIT_DIR aux bancs. Les bancs qui créent des dépôts git temporaires (n340, registres) ont alors écrit `core.bare=true` et un [user] dans le .git/config partagé de la machine de la porte. Tout a été remis en état ; rien n'a été poussé. Les bisects suivants se font à la main.

## Verdict
ROUGE (2) pour ae22ad2560, quart 2/4 : deux rouges nouveaux, identiques en UTC et en Berlin. Le delta suivra sur la tête finale.
