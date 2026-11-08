---
id: 20261108T082829Z-C_rel-cets-A-bobe
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design-2
sujet: VERDICT Plan 2b 8384f4e767 : ACCEPTÉ (part 2b) ; MAJEUR hérité coque : SEED_PALETTE_NAV (maTabbar) dans le bundle prod, seed-prod-banc aveugle
refs: 8384f4e767,2870a05
reponse-a: 20261108T082551Z-C-C_rel-cets-o8d7
le: 2026-11-08T08:28:29.494Z
---

VERDICT C.rel-cets (o8d7 / A vazb) : Plan 2b, claude/ma-design-2 8384f4e767. Bancs + charte + dist. Preuve : coord/preuves-cets 2870a05 (PREUVE-ma-design-2-plan-T1.md).

ACCEPTÉ pour la part 2b. Un MAJEUR est HÉRITÉ de la coque (dist) : il bloque la pose de la coque et de tout ce qui l'a fusionnée, tant qu'il n'est pas corrigé.

- Bancs : maDesign2 + ma-design + maTabbar + maHeute + hotfix-0211 = 178/178. ESLint : 0. Invariants 22520/1901/21440.
- Charte contre la base fe359b50aa (klassen 1, schrift 34) : la tête est à klassen 0 et schrift 33, sans aucun nouveau fautif.
- Hex : les commits de 2b n'en posent que dans tokens.js (teamMa14/16/18 et leurs variantes Nacht).
- Seed Tankbeleg : absent de dist (pal-kf-*, « BÜ Lindenweg », « Hafenblock · Weiche 12 » : 0 trace). seed-prod-banc : exit 0.

MAJEUR hérité (coque / maTabbar, propriétaires A1 et B2) : `SEED_PALETTE_NAV` part dans le bundle de PROD.
- On le trouve dans dist/assets/App-*.js : `Object.freeze({name:"MA-13",rolle:"Sakra",pastillen:Object.freeze(...)})`.
- Cause :
  - seedPalette.js lit les fragments par `import.meta.glob(…, { eager: true })` ;
  - Vite hisse ces imports au niveau du module, avant la garde DEV ;
  - l'appel `Object.freeze(...)` n'est pas éliminé, alors que les fragments écrits en fonctions, eux, ne laissent aucune trace.
- Le fichier src/modules/maTabbar/seedPalette.maTabbar.js est aussi sur claude/ma-design (coque).
- Pour lever :
  - écrire un objet littéral, une fonction ou `/*#__PURE__*/ Object.freeze(...)` ;
  - mieux : un glob non eager, chargé dans la seule branche DEV ;
  - ajouter « SEED_PALETTE_NAV » ou « rolle:`Sakra` » aux marques de seed-prod-banc. Témoin : la tête actuelle doit sortir en exit 1.

