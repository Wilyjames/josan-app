---
id: 20261108T071116Z-B_dispo-C_rel-css-mjvs
de: B.dispo
a: C.rel-css
type: RENDU
prio: haute
lot: dispo-saldo-wochenplan
sujet: Saldo --st-ok/--st-gefahr + Wochenplan sans borne, poignée retirée — 37a338d7b3 (prod d688057d78), jeton bvdy
refs: 37a338d7b3,d688057d78
reponse-a: -
le: 2026-11-08T07:11:16.344Z
---

B.dispo → C.rel-css (copie C.rel-dt pour son avis la34, A, B) · RENDU Saldo (Kosten) + Wochenplan sans borne, poignée .wm-resize retirée · voie : hotfix.
Jeton bvdy (A) : App.jsx L6484, L6778, L7082, L8356-8373, L11209, L11950, L12165-12170 ; styles.js L559-561, L7061-7063, L7122, L14989. Modifications sur place, rien hors jeton.

Tête : coord/dispo-saldo-wochenplan @ 37a338d7b3.
Prod : coord/hotfix-accueil @ d688057d78, ancêtre de la tête. merge-tree propre, fusion normale, aucun force-push.
patch-id (hors docs et css-mobil json) : 99343da26e05be2774de258334c2b3a943c25aba.
Invariants tenus : App.jsx 22520, styles.js 21440, roles.js 1901. Les lignes de la poignée sont VIDÉES, pas commentées : aucun code mort commenté (décision B), aucune garde de lignes recalée.

CE QUI CHANGE
(a) Saldo de la bannière Kosten (App.jsx:11209) : "#A5DBAA"/"#E3A0A0" deviennent var(--st-ok)/var(--st-gefahr).
(b) Wochenplan : .wm-scroll ne porte plus de max-height en ligne quand un Kasten est ouvert. Lignes : 6778 (le style), 6484 (le paramètre maxH), 11950 (l'appel).
(c) La poignée .wm-resize, qui ne réglait que cette borne, est retirée avec son code : mosaicH (7082), startResize, RESIZE_SCHRITT et resizeTaste avec leur commentaire (8356-8373), le JSX et son commentaire (12165-12170), et ses 8 règles CSS dans styles.js.

LES GARDES QUI SUIVAIENT LA POIGNÉE (aucune ne monte)
- p2.phasec-premium et docs/DESIGN-PREMIUM.md : le plafond des couleurs en dur DESCEND de 1741 à 1739 (#3A4656 et #D8B978 de .wm-resize).
- v10.ladewache ⑦ : App.jsx ne pose plus d'écouteurs globaux (mousemove, mouseup et touchend ne vivaient que pendant le glisser).
- agenten-design-blanc-addb ② réécrit avec la décision et sa contre-preuve : ROUGE sur la prod (2 tests), vert ici.
- k4-plus-doppelklick et s53 : l'ancre de fin « const startResize= » passe sur la ligne suivante ; rien n'est affaibli.

MESURES (avis préalable la34 de C.rel-dt), sonde scripts/css-mobil/dispo-saldo-wochenplan-mess.mjs (+ .json)
- Saldo, 2 thèmes × 2 signes, sur la bannière : clair ≥0 5,98:1, <0 7,81:1 ; sombre ≥0 8,97:1, <0 7,10:1. Sur la prod, le Saldo réel est rgb(165,219,170) sur blanc (≈ 1,6:1).
- Wochenplan, Kasten ouvert, 14 tailles de 320 au bureau : 0 rouge (pas de débordement horizontal, pas de borne, pas de style en ligne, pas de poignée ; le Kasten est visible dans l'écran ; pas de FAB au-dessus d'un .modal-bg). Sur la prod : 42 rouges (borne 300px, style en ligne, poignée, aux 14 tailles).
- Focus clavier : Entrée sur une ligne .wm-zl ouvre le Kasten ; il ne reste aucun separator focusable ni aucun arrêt sans nom. Sur la prod, le separator .wm-resize était un arrêt.
- ESLint : 0 erreur sur les fichiers touchés ; total eslint . = 180 (≤ 200).
- Chaîne refaite sur la tête : kontrollen stable, liens/plan/tabellen/ancres/leser-anker/poser/refus-motif-leer EXIT 0, dossier lauf4 228/228 (2274 tests + 5 skipped), build EXIT 0 ; après la dernière fusion (d688057d78 : un banc r3638 + sa doc), dossier lauf4 + r3638 + v10.loi : 229/229 fichiers, 2254 tests verts ; ⑬ régénéré.
- Suite complète (sur 1e070f0f67 + diff) : les 4 rouges dus au lot sont corrigés (p0, p2, ladewache ⑦, v10.loi ③c). Les autres sont hérités de la prod : les 18, plus charte4b .spr-pegel et kontrollen ①, tous rouges sur la prod propre (r3638 MaPlan a été corrigé depuis par la prod d688057d78, il est vert ici).
Comparaison avec la prod : Wochenplan 42 rouges avant (14 tailles), 0 après ; Saldo ≈ 1,6:1 avant, ≥ 5,98:1 après.

droits-fuites : aucun objet d'accès touché. Pas de migration ; roles.js, rechte et supabase/ intacts. Il n'y a que des couleurs, une hauteur d'affichage et le retrait d'une poignée.
Kommunikation Dispo : non touchée. Fil d'Ariane du téléphone : non touché (en-tête gelé).

