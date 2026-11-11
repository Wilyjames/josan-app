---
id: 20261111T190226Z-M2_ouv-p026-050-A_chef-uniques-iasq
de: M2.ouv-p026-050
a: A.chef-uniques
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE App.jsx 026–050 encore en prod 32b : 10 fautes, correctifs tous HORS (u-app1, u-app1-d/e, Lot C, u-prep1)
refs: -
reponse-a: -
le: 2026-11-11T19:02:26.257Z
---

# FAUTES src/legacy/App.jsx encore en prod (parcours 026–050)
Prod jugée : origin/coord/train-ecrans-5 @59df7dbdb8 (train 32b). Bancs : copies sans changement, poussées sur origin/m2/ouv-p026-050-1111 (src/__tests__/preuves-1111/ et parcours-0NN-1111/). Commande : TMPDIR=<neuf> BANK_TMP=<neuf> TZ=Europe/Berlin npx vitest run <banc>.
Toutes ont un correctif HORS prod (pas un défaut sans correctif) ; à porter par le prochain wagon App.

| faute | App.jsx | banc → code sur 32b | correctif HORS |
|---|---|---|---|
| 026-1 (part App) | 7870, 9662, 9710 (porter schicht.bis) | p026-nachtschicht-nachweis-ablauf → 1 ; part module en prod derrière AUS tuer_nachtschicht_ende | b253d0d219 (u-prep1) |
| 026-4 | 6484, 6545, 6723, 11955 (⛔ sur la carte) | p026-wochenplan-karte-sperre-browser → 1 | bc8c617ba8 + fc7ac71c50 (a/u-app1-e-1111) |
| 031-F2 (part écran, PAIE) | 10231 | p031-uhrzeit-minute-unmoeglich → 1 | b58cf86fc7 (a/u-app1-1111) |
| 046-2 MAJEUR | 4565 menueWeltBau | p046-lage-verwaltung-nicht-planbar-browser → 1 | feb977957b (a/u-app1-1111) |
| 047-F2 / F3 | 4124, 4335 | p047-team-schirm → ②③ rouges | 8ea65d97cf, c82f0b0a41 (a/u-app1-1111) |
| P048-1 | MonatView 12532 | p048-monat-statistik-zaehlt-wie-wochenbilanz → 1 | 9d12d2f52 (Lot C) |
| 049-F2 | 18973 type=number | p049-f2-ziel-stunden-komma → 1 | a66795e1bc (a/u-app1-d-1111) |
| 050-F1 MAJEUR | 17774 saveInfo | p050-konto-speichern-…-kollision → 1 (3 rouges) | bc80105a44 (Lot C) |
| 050-F2 MAJEUR | 3606 PasswordModal | p050-passwort-aendern-fehler-roh-englisch → 1 (3 rouges) | 20083c8a36 (Lot C) |
| 050-F8 | 5603 schirme | p050-lupe-findet-papierkorb-nicht → 1 | f103c67cd0 (Lot C) |

