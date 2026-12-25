# vernetzung:alle_tueren_1225 — les 147 Abläufe qui n'étaient pas au registre des portes (FONCTIONS-1, concept 1 n° 6, 25.12.2026)

**Clé** : `read_from["vernetzung:alle_tueren_1225"] = "an"`. Lue par `src/lib/vernetzung/wirkung/index.js` (`mitAllenTueren`). Elle ne compte que si les exécuteurs du Zwilling et la clé du domaine sont déjà « an ».
**Profil** : le droit d'écriture de l'écran d'aujourd'hui, relu dans la session qui exécute. Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → aucun de ces gestes n'est inscrit, comme hier. SQL : `update public.app_config set value = value - 'vernetzung:alle_tueren_1225' where key = 'read_from';`

## Ce qu'elle change
Onze Abläufe reçoivent leur vraie porte, avec le déclencheur, les informations et le retour (`alleTueren1225.js`) :

| Ablauf | Ce qui le déclenche | Ce qu'il fait | Au plus |
|---|---|---|---|
| D5.fuhrpark.fahrzeugVorschlagUebernehmen | le Zwilling a mesuré « Fahrzeug fehlt » et un véhicule est vraiment libre | le véhicule le plus adapté est donné | seul, avec retour |
| D5.koordination.anfrageAlsAufgabe | un message d'une personne sans réponse, avec une Schicht à venir | une tâche pour l'Einsatzleitung (jamais un sujet « Lohn ») | seul, avec retour |
| D5.ketten.erneuerungNachweis, …Tuev, …Fuehrerschein, …Material, …ersatzSchichten | une échéance datée dans les 30 jours (la carte de la Lage) ; une chaîne à la fois par personne, la plus proche d'abord ; « Ersatz » seulement si une Schicht tombe après l'échéance | la chaîne s'ouvre ; chaque étape attend encore son oui | seul, avec retour |
| D5.notation.faktVorschlag | un fait enregistré que le barème connaît | une proposition ; la note reste à décider par une personne | seul, avec retour |
| projekte.ablauf.projektAbschluss | projet fini, et plus rien d'ouvert (Schichten, LN, factures, Nachträge) | archivé | seul, avec retour |
| projekte.ablauf.projektAufsetzen | une Baustelle de cette semaine ou de la suivante, avec numéro, sans projet | projet créé depuis le plan | après un oui |
| D5.durchfuehrung.gesammeltFeststellen | plan, présence et heures réelles concordent | la Schicht est notée faite (elle compte pour la paie) | après un oui |

Les 136 autres n'ont pas de porte à eux : chacun a sa phrase (`alleTuerenWarum1225.js`), visible dans la liste `docs/ablaeufe-1217/ALLEIN-1225.md`.

## À savoir avant de l'allumer
- Aucun niveau n'est écrit. Ces Abläufe n'ont pas de niveau à eux : ils suivent celui de leur Bereich. Un Bereich déjà à 4 (Ressourcen, Planung, Netz) les fera donc partir seuls, après 24 heures d'Einspruch. Projekte et Notation n'ont pas de niveau de Bereich : rien n'y part tant que le Chef n'en règle pas un.
- Les ordres ne portent aucun nom de personne, ni un identifiant qui le contient (une empreinte). Avant d'écrire, la porte relit ; si le fait a disparu, rien n'est écrit et l'ordre dit pourquoi.
- Aucune migration.

**Empfehlung: an**.

Banc : `src/lib/vernetzung/__tests__/alle-tueren-1225.test.js` (aller et retour par les vraies portes, clé éteinte, droit absent, lecture tombée).
