# Ligne 215 — captures (N1, 13.12.2026)

Scène : `src/modules/tagesbericht/__tests__/browser/n1-rueckbau-karten-215.html` (Cockpit, données inventées, les clés des trois cartes « an »).
Script : `node scripts/n1-captures-215.mjs <racine> <dossier> <préfixe>` (127.0.0.1 seulement).

- `vorher-*` : l'état avant la 215 (de65c2b07c) ; `nachher-*` : après (206b83a428 + ce commit).
- `-aus-` : zwilling:alt_rueckbau_1213 et zwilling:katalog_verteilung_1213 absentes ; `-an-` : les deux « an ».
- 390, 1440, 2560 ; clair (`hell`) et sombre (`dunkel`).

Relu :
- AUS : avant et après identiques au pixel (6 sur 6, même md5) ; les trois cartes présentes.
- AN, avant : les trois cartes présentes ; AN, après : « Eskalation: Kette und verantwortliche Funktion », « Profil-Verteilung (v3) »,
  « Alles auf Stufe 3 außer Lohn und Geld » absentes ; le reste du Cockpit inchangé.
- Aucun débordement horizontal, aucune erreur de console, sur les 24 captures.
