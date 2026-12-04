# Hotfix Schrift (04.12) — captures avant / après

Montage réel, avec la feuille entière de la maison et la police Inter :
- `.app-bg > .shell > main.main > .content > .dispo-plan` ;
- la bannière « Unterkunft-Fälle » de PlanEdit et le Planungsassistent ;
- au pouce (390), le tiroir du Planungsassistent est ouvert.

Données inventées. `vorher-*` = prod train14 @5a569445de ; `nachher-*` = m9/hotfix-schrift-1204.

1. **Encadré beige « An diesem Tag lässt die Planungsregel … »** (PlanungsPanel.jsx:551, bloc « Frei geworden ») — corrigé, capture `nachher-1280-hell.png` et `nachher-390-dunkel.png`.
   - Avant : texte encre de 15 px sur un beige franc.
   - Après : une note du Planungsassistent, comme « Die Planungsregeln wurden hier nicht gelesen ». Taille --t-klein (celle de .pa2-chip), graisse 400, gris --tx-muted, fond adouci.
   - L'autre encadré du Planungsassistent (« Der Ersatz ließ sich nicht berechnen. ») est le témoin : il n'est pas changé.
2. **Puces de la bannière Unterkunft** — corrigé, capture `nachher-1280-hell.png` et `nachher-390-hell.png`.
   - Taille et graisse de .pa2-chip, sans majuscules.
   - « Antworten » et le 💬 prennent la couleur et la graisse de LEUR puce (lien souligné). Il n'y a plus de second brun gras dans la puce.
   - La puce « 3× ohne Sakra » de la bannière Planungsqualität est le témoin : elle n'est pas changée.
3. **Date** — corrigé, capture `nachher-1280-hell.png`.
   - « 2026-11-30 » devient « Mo., 30.11. », écrit comme le tagText du Planungsassistent (toLocaleDateString, jour court, jour.mois).
   - Dans la capture « avant », la date ISO de la ligne du Planungsassistent vient de la scène du banc : dans l'app, cette ligne écrit déjà « Mo., 30.11. ».
