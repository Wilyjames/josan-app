# V-C2-5 — Wochenplan au téléphone en sombre : compteurs de la barre des jours (04.12)

Branche `m9/plan-zaehler-kontrast-1204` @24e94a47d2, depuis la prod 6e93260ea5.

**Comment c'est capturé**
- L'app réelle (vite, `?dev=dispo`, Geschäftsführung), en Chromium, sur la carte des clés de prod.
- Wochenplan, 390×844 tactile.
- Données inventées.
- `vorher-*` = la prod 6e93260ea5 ; `nachher-*` = la branche.

| Défaut | Corrigé | Capture X |
|---|---|---|
| Le compteur de Schichten du jour (`.wm-tage-leiste i.wm-tag-zahl`) garde en sombre le C.slate du clair : 2,43:1 sur un jour de week-end, 2,76:1 sur un jour ordinaire | En sombre, hors jour ouvert, il prend le jeton `--tx-muted` : 5,59:1 et 6,34:1. Le jour ouvert et le clair ne changent pas (clair : 4,82 et 5,78) | `nachher-plan-tage-390-dunkel.png` (avant : `vorher-plan-tage-390-dunkel.png`) |

Banc : `src/__tests__/m9-zaehler-1204/plan-tage-zaehler-kontrast-browser.test.js`.
- Chaque texte de la barre des jours ≥ 4,5:1, en clair et en sombre. Il rougit sur la prod (2,76) et il est vert sur la branche.
- Relevé des autres petits textes du Wochenplan sous 4,5:1 : aucun.
