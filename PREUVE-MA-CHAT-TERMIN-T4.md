# B.ma2 (coord/ma-chat-termin) — t-4 Termin/RSVP 22595bea7 — UI/responsive — C.rel-dt

Base : coord/ma-chat-plus 3f75cbe94 (déjà fusionnée avec la prod d853e899c1). Droits et SQL : hors de mon périmètre (C.aud-droits).
Arbre jetable, stubs non poussés : `stub-ter.py` (serveur Termine en mémoire) et `stub-spr.py` (vocal). Micro factice de Chromium.

## VERDICT : ACCEPTÉ, avec un mineur (m-T1)
- **Référence team.html, partie MA (« Termin erstellen », carte `event`)** : suivie.
  - Formulaire : nom (≤ 80), jour, heure, lieu facultatif (≤ 60), Abbrechen / Senden. Le jour et l'heure sont des champs natifs, préremplis à demain 07:00.
  - Carte : pastille calendrier (mois, jour), « quand · où », « n Zusagen » (singulier « 1 Zusage »), bouton « Zusagen » / « Zugesagt ✓ ».
- **Sonde `ter.mjs`, vrais taps souris**, après la fin du défilement doux (`scroll-behavior: smooth`), sur 14 tailles × clair/sombre : **0 rouge sur 28**. Chaque passage :
  - 🎤 lance la prise avant ET après le Termin ;
  - le menu 📎 affiche Dokument / Galerie / Umfrage / Termin, aucun bouton hors écran ni sous 32 px ;
  - formulaire : rien hors cadre ni coupé ; Abbrechen ferme ; Senden part ;
  - carte : dans la bulle, rien hors cadre, aucun défilement horizontal ; le formulaire se referme ;
  - « Zusagen » passe à « Zugesagt ✓ · 3 Zusagen » ;
  - « Termin absagen » : la carte reste lisible et barrée, marquée « Abgesagt », sans bouton Zusagen.
- **Premier essai écarté** : deux rouges à 320 et 375 venaient de ma sonde, qui mesurait la cible pendant le défilement doux. `ter-dbg.mjs` trace pointerdown → click sur la bonne cible, et l'état change bien.
- **Contraste minimal** (clair/sombre) : titre 8.82, pastille 7.1, Zusagen 13.21, « quand · où » **4.42**.
- **Bancs** : chat + ma-chat-plus + ⑬ leser-anker-poser, 415/415.
- **ESLint** : `eslint .` = 200 en tête comme en base 3f75cbe94 ; les stubs n'ajoutent aucune erreur.

## m-T1 (mineur)
`.ter-text small` (« Sa., 08.11. · 07:00 · BS-021 … ») est en `var(--tx-body)` sur le fond teinté de sa propre bulle : 4.42:1 en clair, sous les 4.5 de WCAG pour un petit texte, et c'est l'information utile de la carte. Proposition : `var(--tinte)`. En sombre : 5.92.
