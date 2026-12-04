# Bande du Ressort (04.12) — captures avant / après, sur la carte des clés de prod

Branche `m9/band-aktiv-1204` @cad105a317, posée sur `m9/hotfix-schrift-1204` @71b006fc36.

**Comment c'est capturé**
- L'app réelle (vite, monde local `?dev=dispo`, Geschäftsführung), en Chromium.
- Clés de prod injectées dans le module de clés de l'app : ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf et ln:mail_ms_1203 = an.
- Données inventées du monde de démo.
- `vorher-*` = l'état du hotfix @71b006fc36 (la prod a la même bande, sauf dans LN). `nachher-*` = la branche.
- Noms de fichiers : `band-<module>-<390|1280>-<hell|dunkel>.png`. Les 6 modules : disposition, personal, projekte, ln, material, kraftstoff.
- La bulle claire en haut de Disposition à 1280 est un élément flottant de l'app (monde de démo), présent avant et après ; elle ne fait pas partie de la bande.

| # | Défaut | Corrigé | Capture X |
|---|---|---|---|
| D | Hors LN, l'onglet ouvert est la pilule moutarde pleine (`--rf-gold`) : Disposition, Personal, Projekte, Material, Kraftstoff | Une seule forme dans toute l'app : voile clair, filet d'or, trait d'or en bas. Titres actifs et inactifs AA ≥ 4,5:1, mesuré dans chaque bande, clair et sombre | `nachher-band-disposition-1280-dunkel.png`, `nachher-band-projekte-390-hell.png` (avant : `vorher-*`) |
| E | Compteurs à 2 chiffres en pilules (28×20 à 390, 24×20 à 1280), texte 10 px | Badges ronds égaux de 22×22, --t-mikro tabulaire ; « 18 » et « 20 » sont ronds | `nachher-band-ln-1280-dunkel.png` |
| #3 | À 390, onglet ouvert hors de la bande | En chargement réel à 390, l'onglet était déjà visible (mesure de tous les onglets des 6 modules). Le chemin de la revue (onglet choisi à 1280 puis fenêtre réduite à 390) laissait « LN-Versand (E-Mail) » hors de la bande. Corrigé : l'onglet ouvert est ramené à chaque changement de taille de fenêtre et quand les polices sont prêtes, jamais la page. Le fondu au bord droit existait déjà (refonte/szene.js) | banc ⑤ de `band-aktiv-sichtbar-1204-browser` : rouge sans la correction, vert avec |

Bancs : band-aktiv-sichtbar-1204-browser (26 tests), ln-band-chromium, avec refonte, gemeinsam et tous les bancs qui citent zentrale ou seg-badge (479 fichiers), en UTC et en Berlin. En UTC, les rouges restants sont des gardes « Berlin seulement » de lauf4. Les générateurs LAUF 4 (ancres, liens) ont été relancés.
