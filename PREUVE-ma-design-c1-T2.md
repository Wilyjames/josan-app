# VERDICT C.rel-cets2 — c1 claude/ma-design-c1 @ 2075a7313e : REJETÉ (bancs)
Cela vaut aussi pour c2 c72e90eb24, qui refusionne 2075.
Delta 930c..2075 : 05bb8f56d6 (états erreur et désactivé) et 2075 (viewAs, 18 absentes).
Le code est conforme : jetons, `{!nurLesen && …}`, gardes internes `if (nurLesen) return sperrHinweis()` conservées. Le défaut est dans les BANCS.
Tête : ma-profil + tap-profil-quelle = 25/25 verts.

## R1 · Bancs assouplis : la preuve des gardes internes est perdue
profil-maquette ③ et ⑥ ne cliquent plus (`for (const k of speichern) await k.props.onClick()`, cases mx-vd, toast « warn » retirés). Leurs assertions `setStammdaten / setVerf / setQualis not called` sont désormais vides : plus rien ne les appelle.

| mutant (garde interne retirée) | 930c | 2075 |
|---|---|---|
| addQuali `if (nurLesen) return sperrHinweis()` | ROUGE (⑥) | **VERT** |
| cycVerf (Verfügbarkeit) | ROUGE (③) | **VERT** |
| speichern | vert | vert |
| updMe | — | vert |

Règle 27pw : une réécriture n'est acceptée que si le mutant correspondant reste ROUGE.
Remède : garder la défense en profondeur par un appel DIRECT des gestionnaires, comme le banc 9140130a31. Par exemple, exposer les gestionnaires ou rendre avec nurLesen et invoquer le gestionnaire du rendu normal sur l'arbre nurLesen. Chaque garde retirée doit rougir.

## R2 · Absences annoncées mais non gardées
Mutant `{!nurLesen && …}` → `{true && …}` (bouton présent sous nurLesen) :

| ligne | action | résultat |
|---|---|---|
| L394 | Speichern (Start) | ROUGE ×3 ✓ |
| L601 | Rückgabe / Protokoll | **VERT** |
| L682 | Problem melden (Fahrgemeinschaft) | **VERT** |
| L339 | Foto (label mx-btn) | **VERT** |
| L439 | Nachweis-Datei (mx-file) | **VERT** |

Les regex de ③ (`/Rückgabe|Panne melden|…/`, `/Problem melden|Melden$/`, `/Foto ändern|Foto entfernen/`) ne trouvent rien, parce que l'arbre de test ne rend pas ces blocs : pas de fixture Fahrzeug / Fahrgemeinschaft, et un libellé de photo différent. Les assertions `toBe(0)` sont donc vides.
Remède : nourrir la fixture (un véhicule attribué, une Fahrgemeinschaft vivante, une photo) et vérifier, pour chaque action, « présente en normal, absente sous nurLesen ». Chacune des 18 doit avoir son mutant ROUGE.

## Rien d'autre
- Charte du delta : profilStil +10, jetons seulement (--st-gefahr, --sp-1), opacités sans unité ; 0 px, 0 !important.
- Invariants ✓.

## ROUGES DE LA TÊTE
Ce sont les mêmes que pour 930c / 3cfd (verdicts 8w8m / 0kc1) : ChatTermin (KOMM-10) et MaTeamHeld (B1) sont verts sur b407 ; backtick team-sombre.js (KOMM) ; audit-knopf (KOMM/1b/2b/B3/B1).
R1 et R2 → c1 (B.c1-h).
