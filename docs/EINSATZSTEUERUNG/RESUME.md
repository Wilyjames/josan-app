# CAPSULE — Einsatzsteuerung 360°

**E1 : les 5 unités sont CLOSES** · **Curseur → CLÔTURE E1, puis E2**
Prochain défaut libre : **n154**

## Acquis
**E0 CLOSE** — U0.1 (**n152**) · U0.2 (**G1**) · U0.3. Revue : 6 trouvailles,
2 graves. Sécurité OK. G1 + G8 rejouées à l'écran.

**E1 — 5 unités closes** :
| unité | verdict | preuve |
|---|---|---|
| U1.1 | PASS-MESURE | `befund`, 3 couches jamais fondues |
| U1.2 | **PASS-JOUE** | **G11** — frappe 10,7 ms médiane, réseau 59→59 delta 0 |
| U1.3 | **PASS-JOUE** | **n153** — tiroir caché dans un panneau replié |
| U1.4 | **PASS-JOUE** | `3 × BÜP-Schein`, `8 × >10h`, `5 × <11h Ruhe`, 0 % |
| U1.5 | PASS-MESURE | D3 prouvé par balayage sérialisé (9 mots interdits) |

Build prod : `Dpo57ILz`. Suite : **378 fichiers / 6508 tests / 0 échec**.

## À FAIRE MAINTENANT — CLÔTURE E1 (ETAPE_CLOSE), puis entrer en E2
1. `Skill{code-review}` sur le diff d'étape : `git diff 594b38a..HEAD -- src/`
2. `Skill{simplify}` seulement si la revue rapporte des points qualité
3. `Skill{security-review}`
4. **rejouer les gardes G1, G8, G11** à l'écran
5. table d'étape au journal · commit « etape E1 close — … »
6. **entrer en E2 immédiatement** (U2.1 : `kandidatScore` rend ses
   contributions nommées ; le scalaire reste dispo ; AUCUN poids ne change)

## DETTES INSCRITES (à ne pas maquiller)
· **U1.5 non joué à l'écran** : la vue Mitarbeiter n'a pas répondu aux clics
  (`MITARBEITER-ANSICHT ›`). Reprendre en **ouvrant la barre latérale
  d'abord**. Lire « Meine Angaben — N unvollständig ».
· **U1.5 partiel par conception** : Scheine et absences non affichés au
  Mitarbeiter — `qualis`/`antraege` ne sont pas chargés dans son app. Les y
  amener = changement d'ACCÈS AUX DONNÉES, hors I1. La logique existe et est
  testée.
· `shots/` est **vide** : le volet navigateur masqué empêche les captures PNG.

## Pièges déjà payés (14.08)
· Banc qui **s'excuse en commentaire** de ne pas déclencher la règle
  (`maPlanbar` veut `typ.pflicht`, `dok.pruefung:{status}`).
· Dépendance injectée « par le contexte » = oubliable en silence.
· Vérifier la famille sur le cas FACILE et conclure sur tous.
· eslint « import inutilisé » peut cacher une **collision de nom**.
· Tout texte JSX brut casse `i18n.coverage` — même un `×`.
· **i18n : VÉRIFIER QU'UNE CLÉ N'EXISTE PAS avant de l'insérer.** Prépender à
  l'aveugle crée un doublon ; la dernière écrase la première en silence.
· Volet navigateur masqué : `requestAnimationFrame` et captures PNG gelés.
· `planung.test.js` fragile sous charge — relancer seul avant de conclure.

## Navigateur
Onglet `seed`, `https://josan-cockpit.de`, connecté (`wilfried_r@yahoo.fr`).
Profil `master` — JAMAIS changé. Mode démo : **éteint**.
Démo = `sessionStorage.josan_demo="1"` + reload · Kasten = cliquer le texte
du titre · congé Teddy Noumsi **2026-08-20** (démo).
Aucun objet `P-*` en production.

## Tâches de fond
Aucune. Arbre propre au commit `622893d`.

## Trois derniers commits
622893d E1 U1.5 : Meine Angaben — ses faits, jamais son rang
680251d E1 U1.4 : le bandeau compte, il ne pourcente pas
0d53420 E1 U1.3 : le tiroir, et le defaut n153
