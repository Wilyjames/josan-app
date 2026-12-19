# Captures de css:v2_ohne_marke_1219 (AUS = avant, AN = sans marque ni pointillé) — 390 et 1280

Branche de captures, JAMAIS fusionnée. Les images ne sont dans aucune des deux branches du lot.

- Carte V2 réelle (`UeberwachungAnsicht`, roh = null : « nicht gelesen »), rendue côté serveur (react-dom/server) avec le vrai `V2Stil`
  (css:v2_feinschliff_1219 AN dans les deux états), puis capturée par Playwright/Chromium. Aucun réseau, aucune donnée, Supabase jamais.
- AUS : marque « neu · V2 » + cadre pointillé or. AN : carte normale (bord plein 1px, même ombre), même hauteur et même espacement.
- **Déclaration** : ce n'est pas l'app complète. Le serveur de dev de l'app charge des modules de paie à la demande ; la wache stricte
  les refuse (refus qui ne vient pas d'indexBauen) → NON PROUVÉ pour des captures de l'app entière ; non contourné. Les jetons de
  couleur de la page sont un jeu neutre (styles.js importe la paie, refusé).
- Texte visible vérifié avant chaque capture (`shoot.cjs`) : aucun montant, motif d'absence, id technique, ville, nom, Planspiel, « lohn » ;
  en AN : aucun « neu · V2 ». Résultat : `bericht.txt`.
- La carte « Verlauf des Dossiers » (KriseChronik) a été écartée : elle affiche un id de dossier technique.
