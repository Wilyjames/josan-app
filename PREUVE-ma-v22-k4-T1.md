# VERDICT ma-v22-k4 · k4-1 « Für dich » (MaFuerDich) · tête 99f0b4447 : ACCEPTÉ

Patch-id --stable contre la prod a19e46998 : a048f29f55c8, conforme. merge-tree : 0 contre la prod, 0 contre `claude/ma-cablage` (7d1dfcd41).
6 fichiers. Ni App.jsx (22520 lignes), ni SQL, ni droit.

## (1) Décisions : conformes
- **Seulement les Anforderungen AVEC Frist.** Côté serveur, `frist timestamptz not null` et `team_anforderung_stellen` refuse une Frist nulle ou passée. Côté client, `fuerDichGruppiert` écarte toute ligne sans `faelligkeit.gruppe`.
- **Aucune échéance recalculée** : le groupe et l'étiquette viennent de `team_faelligkeit` (serveur). Le mutant « étiquette recalculée côté client » est attrapé.
- **Jamais « Aufgabe »** : le titre est le mot Mitarbeiter (`ANFORDERUNG_TYP.ma`, aucun ne contient « Aufgabe »). Le mutant « titre serveur d'abord » est attrapé. Le banc de mesure vérifie aussi l'écran.

## (2) Contrat de props
`export default function MaFuerDich({ onZiel, toast, nurLesen = false, repo })`, conforme à dz5o. `repo` est injectable pour les bancs.

## (3) Checkliste : réponse seulement pour soi
- L'appel est `rpc("team_anforderung_antworten", { p_id, p_antwort })`. Il ne transmet AUCUN identifiant de personne.
- Le serveur (migration 20261108203000) prend `ich := auth.uid()`, exige `team_ma_konto(ich)` et une ligne `team_anforderung_empfaenger(anforderung_id, profil = ich)`. Sinon : 42501.

## (4) Responsive : refait par moi
- **Banc de B.k4**, 15 tailles : `{"groessen":15,"schlecht":0}`. Après exécution, git status est propre : App.jsx est restauré octet pour octet.
- **Ma version stricte**, 16 tailles (avec 375×667), avec trois ajouts :
  - un élément coupé fait échouer le banc (il était compté mais ignoré) ;
  - la barre du bas doit être dans la fenêtre ;
  - une seconde mesure se fait une fois la Checkliste OUVERTE (ses cases et « Senden » ne l'étaient jamais).
- Résultat : `{"groessen":16,"schlecht":0}` ; git status propre.
- Il n'y a pas de FAB sur ce bloc ; la barre du bas est visible partout.

## (5) Rouges hérités, 2 contrôlés sur la prod a19e46998
- `lauf4/wache-sonden-t26-pglite` : rouge, identique sur la prod et sur la tête (5 ignorés).
- `audit-schirm-rendu` ⑨ : 1 rouge, identique sur la prod (271 verts) et sur la tête (272 verts, +1 test).
- Hérités, confirmé.

## Mutants (6)
| Mutant | Résultat |
|---|---|
| Titre serveur d'abord | attrapé |
| Destination Tank changée | attrapé |
| Étiquette recalculée | attrapé |
| Lignes sans Frist admises | attrapé (3 rouges) |
| Clé de la réponse (`punkte` → `haken`) | survit à vitest, attrapé par le banc de mesure (`["a2",{"punkte":[0]}]` attendu) |
| « Senden » actif en `nurLesen` | **survit** |

## Mineurs (ne bloquent pas)
- `nurLesen` : aucun banc ne tient la désactivation de « Senden » et des cases. Sans danger réel : en vue empruntée, le serveur refuse (`team_ma_konto`).
- Banc de mesure : intégrer mes deux ajouts (élément coupé qui fait échouer, mesure Checkliste ouverte) dans `ma-fuer-dich-messen.mjs`.
- Au montage par la fenêtre MA : `LageMitarbeiter.jsx:155` de L2 titre déjà sa liste « Für dich ». Il faut éviter deux sections du même nom dans Heute.
