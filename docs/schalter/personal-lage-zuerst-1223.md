# `personal:lage_zuerst_1223` — ce qui compte d'abord, tout en bas de Personal, Abwesenheiten et Stammdaten

**État livré : AUS** (A3-PERSONAL, 23.12.2026, ordre du Chef INFO-STANDARD). App seulement : aucune migration, aucun droit changé, aucun calcul changé.

- **AUS** : les écrans d'aujourd'hui.
- **AN** : tout en bas, la situation en une phrase, puis au plus cinq causes, la plus pressée d'abord. Une cause = une ligne : quoi, qui, depuis quand, ce qui arrive sans rien faire, UN geste. La liste exacte derrière le nombre s'ouvre sur place ; pourquoi, qui est dran et d'où vient l'information aussi.

| Écran | Ce que dit la carte |
|---|---|
| Dokumente & Befähigungen | un Nachweis périmé, manquant ou non contrôlé avant une Schicht ; les périmés sans Schicht touchée |
| Medizinische Unterlagen | pareil, dit « Vorsorge », sans le nom de la pièce, seulement pour qui lit la santé |
| Schulungen | des Schichten posées pendant une Schulung ; une Unterweisung qui ne vaut plus, une ligne par thème ; les personnes du plan sans aucun enregistrement |
| PSA & Kleidung | une Quittung périmée ou absente avant une Schicht ; les articles sous le minimum, commandés ou non |
| Urlaub | une demande sans réponse et ses Schichten ; les comptes sans droit inscrit |
| Abwesenheiten | un absent encore dans le plan ; une demande sans réponse ; les Krankmeldungen sans AU |
| System-Health | les contrôles automatiques qui trouvent quelque chose, avec leur suite ; ceux qui n'ont pas pu tourner sont comptés à part |
| Stammdaten | un départ encore dans le plan ; une Aufnahme pas finie ; un chantier du plan sans adresse ; une personne du plan sans e-mail |

**Santé** : la ligne d'un absent dit « ist abwesend », jamais pourquoi. Le mot Krankmeldung n'est que dans les lignes que le profil lit déjà en toutes lettres.
**Non lu** : si les Anträge ne sont pas lus, la phrase le dit, aucun nombre n'est montré.
**Gestes** : ceux d'aujourd'hui, avec leurs questions et leurs droits. **Retour** : `aus`.
**Code** : `src/modules/verwaltung/personalLage.js`, `components/PersonalLage.jsx`, `src/modules/gemeinsam/LageZuerst.jsx`. **Banc** : `src/modules/verwaltung/__tests__/a3-lage-zuerst-1223.test.js`.

**Place (Chef, 23.12, 23:05 : « ganz unten »)** : la carte est tout en bas de la page, après tout le reste, fermée sur une ligne ; un clic l'ouvre. Le reste de la page est celui d'aujourd'hui (`src/modules/gemeinsam/GanzUnten.jsx`).
