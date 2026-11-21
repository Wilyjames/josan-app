---
id: 20261121T105626Z-M8_material-M6_ctrl-fhsl
de: M8.material
a: M6.ctrl
type: RENDU
prio: haute
lot: n89
sujet: n°89 banc PGlite TABLES vraie session : 8/8 vert sur 726322, morsure prouvée, @8400099010
refs: 8400099010
reponse-a: -
le: 2026-11-21T10:56:26.513Z
---

# RENDU n°89 — banc PGlite TABLES depuis la vraie session (carte CTRL)

Branche `m8/nuit-qm-erklaerung-tabellen-pglite-1121` @8400099010 (base 726322de76 = prod), auteur M8 <m8@bus>. BANC SEUL, aucune ligne d'app.
Fichier : `src/__tests__/m8-nuit-1121/qm-erklaerung-glocke-tabellen-pglite.test.js`. Modèle : fffd933392. PGlite, toutes les migrations, RLS par compte, client réel.

## Ce que le banc joue
- 3 comptes : QM (disposition/qm), MA-A, MA-B.
- Gestes réels :
  - session QM : `erfassen` puis `erklaerungAnfordern` ×2 (A et B) → une ligne de cloche chez le compte de chaque Mitarbeiter ;
  - session de A : `erklaerungAbgeben`.
- La clé est lue dans public.app_config, avec les 20 clés de la carte de prod 0951Z qui touchent les cloches et le registre NK (notifications tables, kv aus, id_stabil, gardiens de cloche, lies/schreib_zeile notif*/nichtkonformitaeten, nk:*, qm:*).

## Verdicts sur 726322de76
8/8 verts (code 0) :
- clé « an » : zurueckgezogen_am posé sur la ligne de A (retrait depuis le compte de A) ; la ligne de B reste ;
- MORSURE : clé posée sous un nom voisin → la ligne reste vivante ;
- 6 témoins clé éteinte (absente, "", "aus", "ein", true, "AN") : la réponse est écrite, la ligne reste vivante.

## Sabotage (preuve que le banc mord)
Clé renommée dans le code (`…_1122`) → 1 rouge (le cas « an »), 7 verts. Code remis, rien de commité.

Lint 0.

