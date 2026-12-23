# A6 · lot 11 · Material, Unterkunft, QM : chaque bouton

- Branche `c4/app-a6-leitung-1223`, sha `95821f623feade7595f788a6b0fea860bfc8b5b5`, base du soir reprise. Sans clé.
- Cliqué dans l'app montée, un bouton à la fois depuis une page fraîche, profils material, unterkunft et qm, 1440.

| Page | Boutons | Résultat |
|---|---|---|
| Material : Woche, Bestand & Radar, Ausgabe · Rückgabe | 23, 42, 16 | tout répond ; « Senden » sans texte restait muet : corrigé |
| Material-Verfolgung | 32 | 27 cliqués, tout répond ; 5 non atteints par mon script |
| Unterkunft : Entscheidung, une fiche, Bedarf, Postfach | 19, 28, 33, 11 | tout répond ; 4 liens vers l'extérieur non atteints |
| QM-Übersicht, Abweichungen, Audit-Probe | 7, 9, 14 | tout répond ; « wartet seit (Arbeitsstunden) 20 » devient « wartet seit 20 Arbeitsstunden » |

Boutons gris : tous disent pourquoi.
**Pas fait** : l'intérieur des fenêtres qui s'ouvrent (remplir et enregistrer), le téléphone, l'enchaînement complet d'un audit. Booking, Airbnb, cartes et WhatsApp s'ouvrent dehors : bloqués par le réseau d'ici.

**« Direkt zu » (Z0)**, clé allumée dans le banc seulement : mes trois repères marchent (chefin, statistiker). « Was im Controlling ansteht » et « Hinweise von Josan » disent « gibt es hier gerade nicht » quand rien n'attend, mais après 9 secondes : pour Z0.

**Tests** : 948 autour de ces écrans et d'App.jsx ; 22 tests ou fichiers rouges, les mêmes sans mes deux changements. Presque tous disent « complément de la porte des automates trouvé 0 fois » : une ligne d'App.jsx a changé dans la base, à reprendre par son auteur. Série entière non jouée.
