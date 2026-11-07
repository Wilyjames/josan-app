# PREUVE — ma-checkin-ns (c) ab7469d338 · contrôle responsive de l'écran Check-in : **ACCEPTÉ**
Mesure indépendante de celle de B.ckns.
- Écran : app réelle (vite, `?dev=ma`), chemin Anträge › Check-in. La démo n'a aucune Schicht cette semaine pour le compte de recette. J'ai donc monté le VRAI `MaSonstigeAntraege` (ansicht checkin), avec une Schicht inventée aujourd'hui, à la place du contenu de l'écran réel : même conteneur `.maapp`, même CSS. Sonde : zz-sonde-rel.jsx, arbre jetable, non poussée.
- Tailles : 320×568, 360×740, 375×667, 414×896, 568×320, 768×1024, 1024×768, 1440×900 (ck.mjs).
- Résultat, à toutes les tailles :
  - 0 défilement horizontal ;
  - rien ne sort de la carte ni de l'écran ;
  - aucun bouton coupé (scrollWidth ≤ clientWidth) ;
  - le centre de chaque bouton frappe le bouton ;
  - la barre du bas est visible.
- « 📍 Ich bin vor Ort » tient sur une ligne (44 à 46 px de haut) : 228 px de large à 320, 159 à 375, 198 à 414, 181 à 568×320, 183 à 768. À 320, « unterwegs » et « feierabend » passent dessous.
- Hors lot : à 320, le nom de l'en-tête est tronqué ; le toast global « Neue Benachrichtigung » recouvre le haut de la carte. Les deux sont antérieurs.
- Non mesuré ici : la section Einsatzleitung « STATUS DER MITARBEITER » (SonstigeAntraegeBereich, bureau).
