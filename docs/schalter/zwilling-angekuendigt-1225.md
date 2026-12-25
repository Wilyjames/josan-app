# `zwilling:angekuendigt_1225` : ce qui part seul se voit, avec « Einspruch » en un appui

**Clé** : `read_from["zwilling:angekuendigt_1225"] = "an"`. Livrée AUS. Avec `vernetzung:ausfuehrer_1217` et la maîtresse ; `zwilling:nach_planspiel_1223` pour « Mein Zwilling » et la Lage, `josan:wily_plattform_1224` pour l'onglet « Smart ». Aucune migration. **À allumer avant ou avec** `vernetzung:ln_anfordern_1225` et `vernetzung:konflikt_weg_1225`.

**AN** : un ordre annoncé (niveau 4, délai en cours) se montre ouvert, sous « Angekündigt », à cinq endroits : l'onglet « Smart », la page « Mein Zwilling », la Lage (sous « Bei dir »), en tête de « Zwilling-Steuerung » et dans la cloche ouverte. Chaque ligne dit « Geht morgen um 08:12 Uhr von selbst los. ». Chaque ligne dit ce que le Zwilling fera, sur quoi, jusqu'à quand on peut dire non, et porte le bouton « Einspruch ».
- Un appui suffit. Ensuite l'ordre est **relu** : « Erledigt bei …: gestoppt. » seulement s'il n'attend plus. Relecture tombée, délai déjà passé ou écriture refusée : la ligne le dit.
- Chacun voit les ordres des Abläufe de son métier ; la direction les voit tous. Trois lignes d'abord, la fin la plus proche devant ; « Alle … zeigen » ouvre le reste.
- Un Bereich arrêté : la ligne dit « Angehalten ». Un ordre que la personne ne décide pas : qui décide, sans bouton. Les ordres du Lohn ne sont pas nommés ici.
- Le cas « Leistungsnachweise fehlen » le dit aussi (feuille de la ligne, Lage, Smart, dossier ouvert) : « 4 davon fordert Wily morgen um 13:05 Uhr an », puis « 4 davon sind schon angefordert ». Quelqu'un a demandé à la main entre-temps : seul « schon angefordert » reste, Wily ne demande pas une deuxième fois. Banc : `scripts/dossier-1225/lnsatz.mjs`.
- Rien d'annoncé : rien ne se montre. Pas lu : « Nicht gelesen ».
- Dans Smart, la carte « Angekündigt » (un nombre) s'efface quand la liste est là. Dans « Mein Zwilling », le groupe sous « Vorschläge » reste, avec « Alle stoppen ».

**AUS** : rien n'est lu en plus, les écrans d'hier. **Aucun niveau n'est changé.**
**Rückweg** : clé sur « aus ».
**Bancs** : `src/modules/zwillingNeu/mein/__tests__/angekuendigt-1225.test.jsx`, `scripts/zwilling-loest-1224/ln-anfordern.mjs`, `scripts/alle-tueren-1225/einspruch.mjs` (un appui aux trois places, bureau et téléphone).
