# planspiel:ville_passation_1222 — Planspiel : passation et retour du titulaire dans la ville (K5, 22.12.2026)

**Clé** : `read_from["planspiel:ville_passation_1222"] = "an"`. **Livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/plan1222/ville-passation/schalter.js`.
**Rückweg** : « aus » ou absente → `passationNach` rend la promesse de lecture d'hier telle quelle, aucun pied, aucun lien, rien n'est chargé. Aucune migration, aucune donnée écrite par ce paquet.
**Profil** : tout profil du bureau qui ouvre le Planspiel, avec ses droits d'aujourd'hui. Le plan de toutes les absences : Geschäftsführung et Administrator seulement (`tagesbericht_vertretungsplan`) ; les autres voient leur propre absence et les profils qu'ils remplacent aujourd'hui.
**Concept** : V2 §11.3 (recette G.12).

## Ce que fait la clé AN
- **Sur la ville** : un lien du bâtiment qui part vers celui qui reprend, avec la date de fin et le nombre de dossiers ouverts. Pointillé = prévu, violet = en cours, vert (sens inverse) = retour, jaune = quelque chose bloque. Un clic sur l'écriteau ouvre le bâtiment.
- **Dans le bâtiment d'un profil** : cinq pièces, Übergabe → Gelesen → Vertretung → Rückgabe → Zurück. Les dossiers ouverts sont les objets de la pièce « Vertretung » (rouge : en retard ; jaune : aujourd'hui). Une étape qui manque ferme sa porte.
- **Au retour** : ce qui est encore ouvert, ce qui a été terminé et décidé pendant l'absence. La passation reste visible 7 jours.
- **Écrire** : la note de passation, « gelesen », la note de retour = l'écran existant `UebergabeNotiz`, ses portes et ses droits.
- La même chose en tête de la fiche à droite.

## Sources (toutes existantes)
`tagesbericht_vertretungsplan`, `dispo_team_konten`, `tagesbericht_uebergabe_lesen`, `tagesbericht_uebergabe_quittungen_lesen`, `tagesbericht_rueckgabe_lesen`, `zwilling_vertretung_bis_lesen`, `zwilling_entscheidungen_lesen` ; déjà lus par la ville : dossiers, Regler (qui remplace qui), Mein Zwilling. Une source refusée ou tombée se dit « nicht gelesen », jamais 0. Aucun nom, aucun motif d'absence. Lohn : jamais transmis, aucun dossier nommé.

## Bancs
`host/plan1222/ville-passation/__tests__/` (UTC et Europe/Berlin). App montée, vrais clics, monde inventé : `scripts/planspiel-ville-passation-1222/app.mjs` (demande `scripts/planspiel-abnahme-1222`, branche c2/plan-abnahme-1222).

## Standardwerte
Retour visible 7 jours ; absences prévues lues 28 jours à l'avance.

**Empfehlung: an.** Avec `tagesbericht:vertretung`, `tagesbericht:uebergabe`, `tagesbericht:uebergabe_quittung`, `tagesbericht:rueckgabe` et `planspiel:innen_ansicht_1218` (toutes AN en prod le 22.12).
