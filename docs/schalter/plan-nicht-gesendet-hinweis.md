# `plan:nicht_gesendet_hinweis` — le plan non envoyé se voit au téléphone

- **Livrée ÉTEINTE** (clé absente de la carte prod). AUS = l'écran d'aujourd'hui : le dépliant « Plan senden » reste fermé et aucun signal n'est posé en haut.
- **« an »** = (1) le dépliant s'ouvre de lui-même dès qu'il reste quelqu'un à servir ; (2) `PlanNichtGesendetHinweis` affiche « Plan noch nicht gesendet (n) » et, au clic, ouvre le dépliant puis amène la ligne à l'écran (ancre `plan.senden-zeile`).
- Même garde et même compte que la ligne : les deux passent par `useSendeLage` → `planSendenLage`. Le signal ne peut donc pas contredire le bouton, ni promettre un envoi que le clic ne ferait pas.
- Qui ne peut pas écrire le plan ne voit rien, clé allumée ou non (`darfSchreiben("plan", …)`).
- Lue par `src/modules/einsatzsteuerung/nichtGesendetSchalter.js` ; posée dans `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx`.
- Le signal du haut est monté dans `src/legacy/App.jsx`, au-dessus du Wochenplan ; sans ce montage il ne serait rendu nulle part.
