# hotfix:telefon_premium_1215 — « tout le CSS du téléphone rendu premium » (TEL-PREMIUM, 15.12.2026)

**Clé** : `read_from["hotfix:telefon_premium_1215"] = "an"`. Elle est AUS par défaut. C'est une clé client, **sans migration**.
Module : `src/modules/telPremium/` (`schalter.js` : `TEL_PREMIUM_SCHALTER`, `telPremiumAn`, `telPremiumAnwenden`,
`telPremiumStarten` ; `index.js` importe les feuilles `basis.css`, `komponenten.css`, `t2-mitarbeiter.css`, `t3-zentrale.css`,
`t4-fachbereiche.css`). Appelé depuis `src/main.jsx` (ligne existante des imports à effet de bord, aucune ligne ajoutée).

**Effet (clé AN)** : l'attribut `data-tel-premium` est posé sur `<html>`. Les feuilles n'ont que des règles dans
`@media (max-width: 40rem)` préfixées `html[data-tel-premium]` : crème et or, hiérarchie typographique, cibles ≥ 2.75rem,
focus visible, contraste AA, en-têtes et barres compacts. Au-delà de 40rem : rien ne change.

**Rückweg** : clé absente, « aus » ou toute autre valeur que `"an"`, carte illisible : l'attribut n'est jamais posé (et il est
retiré au regard suivant si la clé est éteinte en cours de route) ; aucune règle ne s'applique ; l'app est celle de
8483d8f83e à l'octet. Affichage seul : rien n'est lu ni écrit au serveur.

**24.12.2026, départ calme (app Mitarbeiter)** : tant que la carte des clés n'a pas répondu, l'app Mitarbeiter prend la dernière réponse
gardée sur l'appareil (`localStorage` `v2:tel_premium`), et sans réponse connue l'état de production (« an »). Dès que la carte arrive, elle
décide : « aus » retire le thème et reste gardé. Conséquence du Rückweg : un appareil qui n'a jamais lu la carte montre le thème jusqu'à
la réponse. Bureau et écran de connexion : inchangés.
