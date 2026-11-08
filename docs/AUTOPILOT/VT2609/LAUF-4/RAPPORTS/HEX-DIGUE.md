# HEX-DIGUE — rapport (B.hex-digue, demande de A 14:26Z)

Base : claude/ma-design a2ab0c2549 (tête de 1b). Branche : coord/hex-digue.

## Compte (banc wortlaut-444, `css` exporté, motif /#[0-9a-fA-F]{3,8}\b/g, commentaires compris)
- avant : 3987 (rouge, plafond 3902) · après : 3839 (vert, marge 63) · Δ = −148
- mutant : L1256 remise à #1b222d → 3840 (+1 exact) ; banc resserré à 3839 → EXIT=1 « expected 3840 to be less than or equal to 3839 » ; mutant et banc remis.
- RGB 607 (inchangé), font-weight:900 135 (inchangé). Aucun rgb()/hsl(), aucun !important ajouté.

## Jetons (déclarés UNE fois, styles.js L81, :root de premier niveau, jamais redéfinis)
- `--hd-nacht-1:#1b222d` — 88 occurrences remplacées
- `--hd-nacht-2:#28323f` — 62 occurrences remplacées (dont `--linie:#28323F` de [data-theme=dark])
- 150 remplacements − 2 déclarations = −148. Chaque ligne changée = substitution exacte hex → var() (vérifié par script : 0 ligne incohérente).
- Zones exclues (ligne entière laissée telle quelle) : chat, kanal, komm, msg, .ma-, .mx-/--mx, team-pill, mateam, ma-profil, einreich, jw-zeile, madesign ; ±3 lignes autour de L81, 559, 6748, 7061, 7122, 14989, 21403. Aucune occurrence dans url(), ${…} ni @keyframes.
- styles.js 21440 lignes (121 lignes modifiées sur place) ; App.jsx 22520 et roles.js 1901 non touchés.

## Sélecteurs touchés (ligne : sélecteur)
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
- L5674 : (déclaration hors accolade sur cette ligne : --bd:1px solid #28323F;--bd-soft:1px solid #242E3B;--bd-stro)
- L5676 : (déclaration hors accolade sur cette ligne : --card:#1B222D;--green:#8FD19E;)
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
- L9475 : (déclaration hors accolade sur cette ligne : --flaeche:#1B222D;)
- L9479 : (déclaration hors accolade sur cette ligne : --linie:#28323F;)

## Pixels (Playwright/Chromium, vite dev, ?dev=dispo → Administrator, 1280×900 pleine page, horloge figée 2026-11-08T10:00+01:00, reducedMotion)
Écrans : Cockpit, Disposition, Wochen-Übersicht, Unterkunft, Kraftstoff, Material — chacun en thème sombre et clair (12 captures).
Deux passes avant (avant/avant2) et deux passes après (apres/apres2). Bruit connu, identique avant/après : le toast .nbell-ruf (masqué) et l'ordre du menu latéral « Nach Nutzung ordnen » (zone 16..264 × 204..602, varie d'une passe à l'autre).
```
dark-Cockpit.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
dark-Disposition.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=28429 diff_hors_bruit=0
dark-Kraftstoff.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
dark-Material.png: brut=28661 instable(bruit avant/avant2 ∪ apres/apres2)=28661 diff_hors_bruit=0
dark-Unterkunft.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
dark-Wochen-Übersicht.png: brut=28429 instable(bruit avant/avant2 ∪ apres/apres2)=28429 diff_hors_bruit=0
light-Cockpit.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
light-Disposition.png: brut=28430 instable(bruit avant/avant2 ∪ apres/apres2)=28430 diff_hors_bruit=0
light-Kraftstoff.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=28950 diff_hors_bruit=0
light-Material.png: brut=28662 instable(bruit avant/avant2 ∪ apres/apres2)=28662 diff_hors_bruit=0
light-Unterkunft.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=28986 diff_hors_bruit=0
light-Wochen-Übersicht.png: brut=0 instable(bruit avant/avant2 ∪ apres/apres2)=0 diff_hors_bruit=0
TOTAL hors bruit 0 brut 114182
```
Témoin positif : --hd-nacht-1 décalé à #1c222d → 33 pixels changent sur Cockpit sombre (la capture voit ces couleurs). Remis.

## Bancs (vitest, design.*, design-*, wortlaut-*, audit-* : 202 fichiers)
- avant : EXIT=1, 5 rouges · après : EXIT=1, 4 rouges. Le mien (wortlaut-444 « la digue ») est corrigé : wortlaut-444 seul EXIT=0.
- Rouges préexistants, identiques avant et après, hors de mon objet : audit-knopf-ohne-grund (S38) ; audit-schirm-rendu chat/ChatTermin et chat/MaTeamHeld ; wortlaut-532-k14-kein-instant-ohne-zeitzone (migrations).
- ESLint src/styles.js : EXIT=0.
