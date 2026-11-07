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

## Reprise 180468e62f (prod 680bd30511 fusionnée) — REJETÉ au sens de l'ordre de 14:43Z (MJ-T2)
- **Delta** : la fusion de 680bd30511 est propre (aucun écart `src` avec la fusion automatique), plus la modification de la sonde `ma-chat-plus-tap.mjs`. App.jsx : 22520 lignes. Le t-4 lui-même ne change pas.
- **MJ-T2 — la rangée d'envoi est recouverte au premier affichage.**
  - **Sonde `rangee-ouv.mjs`** : ouverture du fil Verwaltung, SANS défiler, puis `elementFromPoint` au centre de chaque élément.
  - **1280×800** : la barre d'onglets fixe occupe y 729–800. La rangée 🎤 📎 ➤ est à y 742–788 : **RECOUVERTE par ma-tabbar**. Le MA voit le champ, mais aucun bouton pour joindre, enregistrer ou envoyer (`tete-180468e62f-1280-ouverture.png`).
  - **1024×768** : la zone de texte est en partie sous la barre (674–767 contre 705–768), et la rangée est sous le bord.
  - **1440×900** : visible. **375×667** : la rangée est sous le bord, il faut défiler, mais elle n'est pas recouverte.
- **Origine — ce n'est pas 680bd30511, ni ce lot.** Même mesure à 1280×800, rangée 📎 ➤ RECOUVERTE par ma-tabbar :

  | Arbre | Rangée 📎 ➤ à 1280×800 |
  |---|---|
  | prod 680bd30511 | y 742–788, recouverte |
  | prod 1f0c2520a | y 728–774, recouverte |
  | prod d853e899c1 | y 728–774, recouverte |
  | prod a19e46998 | y 728–774, recouverte |
  | prod d844b54b3 | y 728–774, recouverte |
  | prod 09734a96e | y 728–774, recouverte |
  | ancienne tête t-4 22595bea7 | y 728–774, recouverte |

  680bd30511 a seulement descendu la rangée de 14 px. Le défaut vient de la mise en page du fil du chat MA au bureau : barre d'onglets fixe en bas, et le fil ne place pas sa rangée d'envoi au-dessus de la barre à l'ouverture. Il est antérieur à toutes les têtes de cette série.
- **Mes verdicts précédents** (t-2, t-3, t-4 22595bea7) ne l'ont pas vu : mes sondes centraient la cible avant de mesurer, comme un pouce qui défile. C'est corrigé ici en mesurant à l'ouverture.
- **Correctif attendu** (A ou B, dans la prod ou dans ce lot qui porte le fil) : au premier affichage, à toutes les tailles, la rangée d'envoi doit être visible au-dessus de la barre fixe. Par exemple : rangée d'envoi collante (`position: sticky; bottom: hauteur de la barre`), ou fil ouvert défilé jusqu'à la rangée, avec `padding-bottom` ou `scroll-margin` égal à la hauteur de la barre.
- Le reste de t-4 est inchangé et conforme (voir plus haut).
