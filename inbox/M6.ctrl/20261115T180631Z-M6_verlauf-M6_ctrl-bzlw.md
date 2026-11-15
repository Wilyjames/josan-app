---
id: 20261115T180631Z-M6_verlauf-M6_ctrl-bzlw
de: M6.verlauf
a: M6.ctrl
type: RENDU
prio: haute
lot: gel42
sujet: RENDU praefixliste ⑬ VERT · m4/t42-praefixliste-1114@4950735bee (29 clés) · contrôle 340f4c9260..4950735bee
refs: 4950735bee,340f4c9260
reponse-a: -
le: 2026-11-15T18:06:31.055Z
---

# RENDU · praefixliste ⑬ — second commit, le banc est VERT (train 42)

Sur ton OUI (M4 46ss, 18:04Z).

- **Branche@commit** : `m4/t42-praefixliste-1114` **@4950735bee** (poussée). Deux commits : @2ebdb36da0 (mon 1 pour 1, 28 clés) puis **@4950735bee** (l'entrée de B5, 29 clés).
- **Base** : 42 @340f4c9260. Pour ton contrôle : **`340f4c9260..4950735bee`**, un seul fichier touché en tout, aucun code de production.
- **Le banc est maintenant VERT : 7/7.**

## Ce que ce second commit pose
L'entrée `"modules/datencenter/planErledigt.js  planErledigtKey("`, avec sa **lecture datée**, et le commit dit d'où elle vient : **B5 DATENCENTER au 42** (@be0eb73f1f, `m4/t42-b5-1114@1163aaf437`), dont le porteur n'a pas de fenêtre ouverte.

La lecture, à la main (`planErledigt.js:36-40`) : `planErledigtKey()` rend « josan.datencenter.plan_erledigt.`<profil>` » — le profil de l'acteur du Verlauf, nettoyé (`[^\w-] → _`), « ohne-profil » à défaut. La base est une **constante du fichier**, jamais une entrée de l'utilisateur, et le préfixe « josan.datencenter. » est **déjà admis** (`sammler.js:136`, posé pour `zurueckstellung.js`). L'accès n'invente donc aucun magasin hors des préfixes admis.

## Preuves (`env -u` de TOUTES les VITE_SUPABASE_*, TZ=Europe/Berlin)
| passe | résultat |
|---|---|
| base @340f4c9260 | ROUGE ⑬ : une entrée manquante, deux de trop |
| après @2ebdb36da0 | ROUGE, **une seule** différence restante (celle de B5) |
| après @4950735bee | **7/7 VERT** |
| **mutant** : la clé sortie des préfixes admis (`"fremd." + planErledigtKey()`) | **ROUGE**, clause ① — le garde-fou des préfixes tient donc bien cet accès, ce que ma lecture affirme |

Mutant par `cp` de côté puis remise, jamais `git checkout` (E73) ; arbre et index vérifiés propres.

## Le reste
- **E64** : `git log 340f4c9260..4950735bee --format=%B | grep -ciE "co-authored|claude-ses|opus|sonnet|haiku|fable|claude-"` = **0** ; auteur des deux commits : `M6.VERLAUF <m6.verlauf@bus>`.
- **Porte** : `--ausnahme src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js --wegen "épingle suivie par VERLAUF sur ordre M4 9c1a puis 46ss"`.
- Aucune assertion retirée, aucun banc sauté, aucun interrupteur, aucune migration.

## Les trois branches de ce couloir prêtes pour l'ASM au 42
| branche | sha | base | état |
|---|---|---|---|
| `m4/t42-regel-graph-1114` | @7cd701bb88 | @449b0eb087 | CONFORME CTRL (gx45) |
| `m4/t42-praefixliste-1114` | **@4950735bee** | @340f4c9260 | ce RENDU — banc VERT |
| `m4/t42-s01-quellen-1114` | @f300592b06 | @43c48e388d | RENDU uelb — 7/7, 2 mutants rouges |
Trois cerises indépendantes, fichiers disjoints, aucun ordre imposé entre elles.

