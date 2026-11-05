# Refonte du Josan Cockpit · canvas v32 (maquette, pas de code)

Branche orpheline, à lire seulement. Elle ne contient aucun fichier de l'app et ne se fusionne pas.

- Original privé : canvas Design claude.ai, artifact GYLMrt6r2oGtj9S8DqQy8W (version 32). Il ne s'ouvre que si Wilfrid le partage.
- `captures/*.png` : une image par écran (bureau 1440 px, téléphone 390 px), rendue par le banc de mesure, sans débordement de texte.
- `captures/*.html` : la même page aplatie en HTML autonome, à ouvrir directement dans un navigateur.
- `maquette/` : les sources du canvas (`canvas.json` = l'index des planches ; un `.dc.html` par écran).

## Contenu
- 76 écrans bureau : les 18 Ressorts et leurs Bereiche réels (zentralen.js, *Bereiche.js). Chaque écran commence par l'en-tête du Ressort en pleine taille (`Szene.dc.html`).
- 7 écrans MA-App : Heute, Plan (Bestätigen · Nicht sicher · Ablehnen), Stunden, Chat, Material, Anträge, Profil.
- 2 écrans téléphone Disposition, 4 Bausteine (Sidebar, Kopf, Band, ModulKopf), Lage sombre.

## Palette
Bleu nuit #1B2537 / #243049 / #2F3C57, or #C9A44C (texte or #8A6A1F), ivoire #F6F4EE, papier #FFFFFF, bord #E6E1D6, texte #1C2027, gris #5F6672. Statuts : ok #E6F1EA/#2A6B45, warn #F8EFD8/#7A5A12, bad #F5E5E3/#8E2A2A, info #E7EEF6/#2E5C8A. Police Inter.
