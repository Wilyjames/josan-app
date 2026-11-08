# HEX-DIGUE — rapport (B.hex-digue ; demandes de A 14:26Z et cku7 14:55Z)

Branche coord/hex-digue = claude/ma-design 8b4b6439c6 (coque, union) fusionnée, plus mes commits.

## Comptes (sur `css` exporté, avec les imports)
| compteur | banc, motif | base 8b4b (coque) | ma tête (union) |
|---|---|---|---|
| hex | wortlaut-444, /#[0-9a-fA-F]{3,8}\b/g, commentaires compris, plafond 3902 | 3962 (rouge) | 3808 (vert, marge 94) |
| dégradés | p0 (≤183, + document), p2 (toBe), wortlaut-556 (≤180), /(linear\|radial\|conic)-gradient/g hors commentaires | 180 (p0 et p2 rouges : 178 attendu) | 175 |
| hex dans le corps de styles.js | p0 (document) et p2 (toBe), corps de `export const css=` sans commentaires | 1741 | 1597 |

RGB 607 et font-weight:900 135 inchangés. Aucun rgb()/hsl(), aucun !important ajouté. styles.js : 21440 lignes. App.jsx 22520 et roles.js 1901 non touchés.

## Jetons (déclarés une seule fois, styles.js L81, :root de premier niveau, jamais redéfinis)
- `--hd-nacht-1:#1b222d` : 86 occurrences remplacées dans des règles.
- `--hd-nacht-2:#28323f` : 60 occurrences remplacées dans des règles.
- `--hd-verlauf-prim:linear-gradient(180deg,${C.primSoft},${C.prim})` : cité par 6 règles (L634 .wm-slot:hover .wm-slot-ic, L2538 .nc-ack, L2546 .nc-akt-bestaetigen.prim, L2698 .kfs-dot.on i, L3342 .stk .btn.ok, L3401 .mainbar-t:before). .btn-prim (L134, la marque) et .btn-ics (L822, texte vérifié par wortlaut-556) gardent leur littéral. Effet : −5 dégradés et −10 hex.
- Les déclarations de jetons (--bd, --card, --flaeche, --linie, L5674/5676/9475/9479) gardent leur littéral, parce que les résolveurs de p0 et p2 lisent la valeur nue. Une première version les avait converties, ce qui faisait 3 rouges dans p0 et p2 ; c'est corrigé.
- Zones exclues (ligne entière laissée telle quelle) : chat, kanal, komm, msg, .ma-, .mx-/--mx, team-pill, mateam, ma-profil, einreich, jw-zeile, madesign. Aussi ±3 lignes autour de L81, 559, 6748, 7061, 7122, 14989 et 21403. Aucune occurrence dans url(), ${…} ni @keyframes. Chaque ligne changée est une substitution exacte, vérifiée par script.
- Plafonds descendus (jamais montés) aux comptes mesurés : p2.phasec-premium toBe(1741→1597) et toBe(178→175) ; docs/DESIGN-PREMIUM.md « 1 741 → 1 597 » et « Plafond de 178 → 175 », avec la ligne d'histoire.

## Mutants (+1 exact chacun, fichiers remis ensuite)
- hex : L1256 remise à #1b222d → 3809 ; wortlaut-444 resserré à 3808 → EXIT=1 « expected 3809 to be less than or equal to 3808 ».
- dégradés : L3342 remise en littéral → 176. p2 EXIT=1 (« expected 176 to be 175 ») ; p0 EXIT=1 (document 175, feuille 176) ; wortlaut-556 resserré à 175 → EXIT=1 « expected 176 to be less than or equal to 175 ». À sa borne actuelle (180), wortlaut-556 ne le voit pas, car 176 ≤ 180.

## Sélecteurs touchés pour les hex (ligne : sélecteur)
- L745 : [data-theme=dark] .k2-tblist li
- L1256 : [data-theme=dark] .table-scroll thead th
- L1361 : [data-theme=dark] .sec
- L1362 : [data-theme=dark] .kpi
- L1369 : [data-theme=dark] .modal
- L1370 : [data-theme=dark] .modal>.m-actions
- L1500 : [data-theme=dark] .fl-card
- L1504 : [data-theme=dark] .tchip
- L1520 : [data-theme=dark] .bst-card
- L1522 : [data-theme=dark] .fs-day
- L1561 : [data-theme=dark] .vlf-dom
- L1595 : [data-theme=dark] .pkx-tag
- L1596 : [data-theme=dark] .pkx-bilanz
- L1669 : [data-theme=dark] .sec,[data-theme=dark] .kpi,[data-theme=dark] .mcard,[data-theme=dark] .modal,[data-theme=dark] .konto,[data-theme=dark] .wa-card
- L1670 : [data-theme=dark] .empty
- L1672 : [data-theme=dark] th
- L1682 : [data-theme=dark] .anw
- L2094 : [data-theme=dark] .cock-head
- L2099 : [data-theme=dark] .wp select,[data-theme=dark] .wp button
- L2100 : [data-theme=dark] .mday-date
- L2102 : [data-theme=dark] .fsearch-bar,[data-theme=dark] .fsearch-facets
- L2111 : [data-theme=dark] .wm-col
- L2113 : [data-theme=dark] .wm-dh
- L2114 : [data-theme=dark] .wm-card,[data-theme=dark] .wm-slot
- L2118 : [data-theme=dark] .wm-foot
- L2123 : [data-theme=dark] .bcard
- L2132 : [data-theme=dark] .k2-foot
- L2133 : [data-theme=dark] .k2-chk
- L2135 : [data-theme=dark] .k2-ph,[data-theme=dark] .k2-empty
- L2138 : [data-theme=dark] .matrix-scroll
- L2141 : [data-theme=dark] .wax-detail
- L2144 : [data-theme=dark] .wax-row
- L2210 : [data-theme=dark] .kpi
- L2213 : [data-theme=dark] .sec,[data-theme=dark] .cock-head,[data-theme=dark] .bcard
- L2323 : [data-theme=dark] .wm-card.st-g,[data-theme=dark] .wm-card.st-b,[data-theme=dark] .wm-card.st-a,[data-theme=dark] .wm-card.st-r,[data-theme=dark] .wm-card.st-x
- L2339 : [data-theme=dark] .wm-card
- L2401 : [data-theme=dark] .geld-banner
- L2430 : [data-theme=dark] .matrix th,[data-theme=dark] .matrix td
- L2570 : [data-theme=dark] .nc-filter button
- L2577 : [data-theme=dark] .nc-akt
- L2628 : [data-theme=dark] .bst
- L2634 : [data-theme=dark] .bst-nein,[data-theme=dark] .bst-later
- L2636 : [data-theme=dark] .cbar-hint
- L2683 : [data-theme=dark] .ub-stufe
- L2686 : [data-theme=dark] .ub-erf
- L2868 : [data-theme=dark] .kfs-opt,[data-theme=dark] .kfs-schicht
- L2871 : [data-theme=dark] .kfs-recap
- L2876 : [data-theme=dark] .kf-chip.grau
- L2878 : [data-theme=dark] .kfs-dot i
- L2923 : [data-theme=dark] .ln-panel
- L3120 : [data-theme=dark] .ki-kopf
- L3142 : [data-theme=dark] .kf-datei-bild
- L3161 : [data-theme=dark] .fp-hist-z
- L3197 : [data-theme=dark] .kf-ber-z:hover td
- L3272 : [data-theme=dark] .td-cal-h,[data-theme=dark] .td-cal-wd
- L3275 : [data-theme=dark] .td-cal-d:hover
- L3277 : [data-theme=dark] .td-org
- L3325 : [data-theme=dark] .dg-card
- L3326 : [data-theme=dark] .dg-mini
- L3379 : [data-theme=dark] .stk .btn
- L3381 : [data-theme=dark] .stk .st-nav button
- L3383 : [data-theme=dark] .stk table.st-rent tfoot .st-sum td
- L4000 : [data-theme=dark] .mat-qr-switch
- L4034 : [data-theme=dark] .mat-verf .seg2 button
- L4108 : [data-theme=dark] .modal [role=listbox] [role=option]
- L4109 : [data-theme=dark] .modal [role=listbox] [role=option][aria-selected="true"]
- L4354 : [data-theme=dark] .tabbar button.on
- L4373 : [data-theme=dark] .btn
- L4407 : [data-theme=dark] .abw-pille.vorbei
- L4480 : [data-theme=dark] .uk-fakten>span
- L4503 : [data-theme=dark] .pj-balken
- L4844 : [data-theme=dark] .table-scroll .tbl td.b:first-child,[data-theme=dark] .table-scroll .tbl th:first-child
- L4850 : [data-theme=dark] .nc-item:hover,[data-theme=dark] .nc-item:focus-visible
- L5065 : [data-theme=dark] .datum-feld input[type=date]:focus
- L5106 : [data-theme=dark] .wchip.slate
- L5136 : [data-theme=dark] .tbl tfoot tr.kos-sum td
- L5264 : [data-theme=dark] .tbl.tbl-karten tbody tr
- L5346 : [data-theme=dark] .tbl.tbl-karten tbody td:first-child
- L5407 : [data-theme=dark] .pf-foto>span:first-child
- L5519 : (déclaration hors accolade sur cette ligne : background-image:linear-gradient(90deg,#1B222D 34%,rgba(27,3)
- L5520 : (déclaration hors accolade sur cette ligne : linear-gradient(90deg,rgba(27,34,45,0),#1B222D 66%),)
- L5765 : [data-theme=dark] .wfakt
- L5777 : [data-theme=dark] .befund-kopf .n
- L5886 : [data-theme=dark] .btn-notif
- L5888 : [data-theme=dark] .sa-typ button
- L5903 : [data-theme=dark] .antr-btns>button
- L5980 : [data-theme=dark] .uk-bereich .uk-karte,[data-theme=dark] .fg-bereich .uk-karte
- L5995 : [data-theme=dark] .uk-bereich .uk-beendete
- L6002 : [data-theme=dark] .uk-bereich .uk-karte .tbl.tbl-karten tbody tr,[data-theme=dark] .uk-bereich .uk-beendete .tbl.tbl-karten tbody tr
- L6304 : [data-theme=dark] .noten-posten
- L6552 : [data-theme=dark] .vw-korb
- L6582 : [data-theme=dark] .tbl.tbl-karten.vw-tbl tbody tr
- L6595 : [data-theme=dark] .tbl.tbl-karten.vw-tbl tfoot tr.kos-sum
- L6817 : [data-theme=dark] .pkx-unbesetzt-z
- L6929 : [data-theme=dark] .nc-naechste
- L6954 : [data-theme=dark] .ub-chip.rot2
- L6972 : [data-theme=dark] .antrag-archiv
- L6973 : [data-theme=dark] .antrag-btns .no
- L7044 : [data-theme=dark] .plan-toolbar .conf-pill
- L7085 : [data-theme=dark] .k2-foot
- L7090 : [data-theme=dark] .k2-tblist li
- L7104 : [data-theme=dark] .gb-fokus
- L7302 : [data-theme=dark] .ca-mail
- L7420 : [data-theme=dark] .kfs-upok
- L7505 : [data-theme=dark] .kf-laden
- L7786 : [data-theme=dark] .mat-verf .tbl-karten .tbl tr
- L7853 : [data-theme=dark] .stk .btn.ghost:hover:not(:disabled)
- L7923 : [data-theme=dark] .stk .tbl-wrap.ts-karten table.st-rent tfoot .st-sum td:first-child
- L7951 : [data-theme=dark] .stk table.st-rent tbody tr
- L7952 : [data-theme=dark] .stk table.st-rent tfoot tr.st-sum
- L7953 : [data-theme=dark] .stk table.st-rent td:first-child
- L7970 : [data-theme=dark] .stk .ki-tabelle .ki-zeile:hover
- L8012 : [data-theme=dark] .stk .empty
- L8061 : [data-theme=dark] .hint.lohn-leer
- L8180 : [data-theme=dark] .lohn-klr .klr-nr
- L8209 : [data-theme=dark] .lohn-klr .klr-storno

## Pixels (Playwright/Chromium, vite dev, ?dev=dispo → Administrator, 1280×900 pleine page, horloge figée 2026-11-08T10:00+01:00, reducedMotion, toast .nbell-ruf masqué des deux côtés)
AVANT = coque 8b4b (worktree), deux passes ; APRÈS = ma tête, deux passes. Écrans : Cockpit, Disposition, Wochen-Übersicht, Unterkunft, Kraftstoff, Material, en sombre et en clair.
```
dark-Cockpit.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
dark-Disposition.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
dark-Kraftstoff.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
dark-Material.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
dark-Unterkunft.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
dark-Wochen-Übersicht.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
light-Cockpit.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
light-Disposition.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
light-Kraftstoff.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
light-Material.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
light-Unterkunft.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
light-Wochen-Übersicht.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
TOTAL hors bruit 0 brut 0
```
Témoin positif (premier passage) : --hd-nacht-1 décalé à #1c222d → 33 pixels changent sur Cockpit sombre.

## Bancs
- p0.design-premium, p2.phasec-premium, wortlaut-556, wortlaut-444 : base 8b4b EXIT=1 (3 rouges) ; ma tête EXIT=0 (146/146).
- design.*, design-*, wortlaut-*, audit-*, et tout banc qui compte les dégradés ou les hex ou lit DESIGN-PREMIUM (262 fichiers) : EXIT=1, 4 rouges. Ce sont les mêmes 4 que sur la base 8b4b, hors de mon objet : audit-knopf-ohne-grund (S38) ; audit-schirm-rendu chat/ChatTermin et chat/MaTeamHeld ; wortlaut-532-k14 (migrations).
- ESLint (styles.js, p2.phasec-premium.test.js) : EXIT=0.

## 08.11.2026 · 15:25Z — wortlaut-556 descend à 175 (décision de A, bn0k)
- Borne de wortlaut-556 : 180 → 175 (resserrement). La feuille porte 175.
- Mutant : L3342 remise en littéral → 176 → wortlaut-556 EXIT=1 « expected 176 to be less than or equal to 175 ». Remis ensuite.
- p0, p2, wortlaut-556, wortlaut-444 : EXIT=0 (146/146). ESLint sur le banc : EXIT=0.

## 08.11.2026 · 15:55Z — rouges de l'arbre b407/21c2 (C tyha, A f8zh)
Mesuré sur 21c2015678 + 006c42e32e (fusion locale, rien poussé) :
1. z5-buero-kalender (« var(--hd-nacht-1) to match /^#hex$/ ») et 2. kontrast-dunkel / mq2-kontrast-dunkel (« null reading '1' ») : déjà VERTS avec 006c. 894485104b avait rendu le littéral aux déclarations de jetons (--card, --flaeche, --linie, --bd). Le rouge venait de 3afb2e7f83 seul. Aucun lecteur adapté.
3. messung-k1843-k1844 : ROUGE avec 006c. Le banc lit le texte `[data-theme=dark] .table-scroll .tbl td.b:first-child,…{background:#1B222D}`. Le rendu n'avait pas changé (var → même valeur), mais le texte gardé par le banc, lui, avait changé. Correction : L4844 reprend son littéral, à l'octet près celui de la base. Pour que le plafond ne monte pas, compensation de −1 : L634 `.wm-slot:hover .wm-slot-ic` cite `var(--auf-akzent)` (jeton existant, `:root` L9430, valeur constante #221A08) au lieu de `#221A08`. Les comptes restent à 3808 / 175 / 1597.
4. p1.schirme-premium (Material, écrans 4/5) : déjà VERT avec 006c. La cause était la même que pour 1 et 2 (résolveur sur des jetons de surface).
Mutant 3 : remettre var(--hd-nacht-1) à L4844 → messung-k1843 EXIT=1, c'est-à-dire l'état de 006c mesuré plus haut.
