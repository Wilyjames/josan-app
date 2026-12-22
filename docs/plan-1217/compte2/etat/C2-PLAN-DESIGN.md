# État C2-PLAN-DESIGN (22.12 UTC)
1. **Identité et mission** : fenêtre fille de COORD2 ; qualité visuelle de tout le Planspiel, sur les écrans d'aujourd'hui (la ville reste). Dossier `src/modules/planspiel1215/host/plan1222/design/`.
2. **Statut** : P0, P1 et P2 livrés ; tête c2/plan-design-1222 @ 50f664bf3ff, PRÊT (h92 fusionnée).
3. **Passé** : jetons, 6 états à un seul sens, composants communs (`Bauteile.jsx`, `html.js`) ; reprise de la porte, de l'en-tête, des panneaux, des fiches, d'Einstellen, de la Liste, du Steuerpult, des intérieurs et de Mein Zwilling (`altbau.css.js`) ; ville qui remplit l'écran (`anpassen.js`).
4. **En ce moment** : rien d’ouvert, tout est poussé.
5. **Prochaines étapes** : lecteur d’histoires, vue détail d’Einstellen, compte Mitarbeiter, mouvement utile, « Live · Stand » à 360 ; puis Wenn? et intérieurs quand les autres fenêtres y posent du contenu.
6. **À savoir** : une seule feuille `<style id="ps1215-plan1222-design">`, posée en dernier, seulement clé AN. `bild/host.jsx` importe `../register.js`, sinon la feuille n'est pas posée. La scène neuve de C2-PLAN-BILD (37a1f45a5a7) est arrêtée : non fusionnée.
7. **Comment reprendre** : `node scripts/planspiel-plan-1222/buehne.mjs --cles <liste> --dist <build à faux hôte> --port 4600 --an`, puis `curl '127.0.0.1:4600/?szenen=<abs>/scripts/planspiel-plan-1222/form-messen.mjs&breiten=390,1440'` (attendu : `"o": {}`). Paramètre `css=` : essayer une feuille sans refaire le build. Clé AUS : comparer deux passages après chargement complet, « Wenn? » et « Überblick » changent encore pendant le chargement.
