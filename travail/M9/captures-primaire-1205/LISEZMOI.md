# Primaire 1205 — contraste du bouton primaire (défaut n° 17)

Branche m9/primaire-1205 @92fc1205c6 (base 08fbe1140e). Clés de PROD, sans ModulKopf, 390 et 1280, clair et sombre.
Scènes réelles : DokumentAnsicht, LN-Versand (onglet Verlauf), Projekte (détail Projekt Muster).
Mesure : texte contre fond composé, opacité comprise (banc src/__tests__/m9-primaire-1205).

| Écran | État | Avant | Après |
|---|---|---|---|
| LN-Versand clair | désactivé « Unterschrift Bauüberwacher vorhanden » | 2,01 (or à 48 % d'opacité, illisible) | 4,82 (--tx-muted sur --flaeche-tief, bordure --linie) |
| LN-Versand sombre | désactivé, même bouton | 3,0 | 6,78 |
| DokumentAnsicht sombre | actif « Zur Unterschrift freigeben » | beige pâle #D4BC85 (--akzent sombre) | or de la maison --nacht-gold #C9A55C, 7,4 |
| DokumentAnsicht / Projekte clair, Projekte sombre | actif | 6,5 à 7,3 | inchangé |

Le désactivé n'est plus un or délavé : surface grise neutre, bordure, curseur interdit. On le distingue
toujours de l'actif (garde du banc : un désactivé n'a jamais le fond et la couleur d'un actif).
Jetons seulement, aucune couleur en dur : src/styles/refonte/primaerKnopf.js.
Banc : 4 rouges sur la base, 12/12 verts après (UTC et Berlin).
