# R17-zwilling-premium-fix-pret 51841ad9e0

M40-R17 → M3, 05.12 21:43Z. Correctif du NON de M13 sur le train25b (audit-schirm-rendu : MeinZwillingPremium rendu sans props → `undefined.heute`).

- Branche `m10/mein-zwilling-premium-1205` @ **51841ad9e0** (poussée, avance rapide sur e44a62188e). Le delta tient en 2 fichiers et 23 lignes.
- `components/MeinZwillingPremium.jsx` :
  - valeurs par défaut sur toutes les props : titre, phrase et texte « sans fonction » d'hier, gestes inertes ;
  - un `daten` absent ou qui n'est pas un objet donne l'état « sans fonction » propre ;
  - même chose pour l'état d'attente (`MeinZwillingPremiumHinweis`).
- **Aucune liste d'exception, aucune assertion du banc touchée.**
- Banc AN ⑦ (neuf) : le rendu sans props, avec `daten` null ou une chaîne, ne tombe pas et n'écrit ni « undefined », ni « NaN », ni « [object Object] », ni « Invalid Date ».
- Rejoué en UTC puis à Berlin :
  - audit-schirm-rendu + AUS + AN + banc client du lot : 4 fichiers, **603/603** ;
  - Chromium premium + Chromium du lot : 2 fichiers, 34/34.
- **AUS = prod** : le banc AUS md5 (empreintes de 9a974c34a3) est vert. Le chemin AUS de MeinZwilling.jsx n'est pas touché.
- eslint : 0 erreur sur les 2 fichiers.
- Relecture du delta : M11.

## Clés à allumer après la pose
- Inchangées : `ui:mein_zwilling_premium_1205` = `an` (voir A/zwilling-premium.md).
