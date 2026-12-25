# vernetzung:alle_tueren_1225 — les 147 Abläufe qui n'étaient pas au registre des portes (FONCTIONS-1, concept 1 n° 6, 25.12.2026)

**Clé** : `read_from["vernetzung:alle_tueren_1225"] = "an"`. Lue par `src/lib/vernetzung/wirkung/index.js` (`mitAllenTueren`). Elle ne compte que si les exécuteurs du Zwilling et la clé du domaine sont déjà « an ».
**Profil** : le droit d'écriture de l'écran d'aujourd'hui, relu dans la session qui exécute. Aucun droit élargi.
**Retour / Rückweg** : clé absente ou ≠ "an" → aucun de ces gestes n'est inscrit, comme hier. SQL : `update public.app_config set value = value - 'vernetzung:alle_tueren_1225' where key = 'read_from';`

## Ce qu'elle change
Quatorze Abläufe reçoivent leur vraie porte, avec le déclencheur, les informations et le retour (`alleTueren1225.js`) :

| Ablauf | Ce qui le déclenche | Ce qu'il fait | Au plus |
|---|---|---|---|
| D5.fuhrpark.fahrzeugVorschlagUebernehmen | le Zwilling a mesuré « Fahrzeug fehlt » et un véhicule est vraiment libre | le véhicule le plus adapté est donné | seul, avec retour |
| D5.fahrgemeinschaft.neuZusammensetzen | une Fahrt confirmée ne colle plus au plan, et la correction est sans question | nouveau chauffeur, autres passagers, ou Fahrt terminée | seul, avec retour |
| D5.koordination.anfrageAlsAufgabe | un message d'une personne sans réponse, avec une Schicht à venir | une tâche pour l'Einsatzleitung (jamais un sujet « Lohn ») | seul, avec retour |
| D5.ketten.erneuerungNachweis, …Tuev, …Fuehrerschein, …Material, …ersatzSchichten | une échéance datée dans les 30 jours (la carte de la Lage) ; une chaîne à la fois par personne, la plus proche d'abord ; « Ersatz » seulement si une Schicht tombe après l'échéance | la chaîne s'ouvre ; chaque étape attend encore son oui | seul, avec retour |
| D5.notation.faktVorschlag | un fait enregistré que le barème connaît | une proposition ; la note reste à décider par une personne | seul, avec retour |
| projekte.ablauf.projektAbschluss | projet fini, et plus rien d'ouvert (Schichten, LN, factures, Nachträge) | archivé | seul, avec retour |
| projekte.ablauf.projektAufsetzen | une Baustelle de cette semaine ou de la suivante, avec numéro, sans projet | projet créé depuis le plan | après un oui |
| D5.ketten.ersatzAbgelehnt | une personne refuse une Schicht à venir (Bestätigung ou « Kann nicht » au chat) | la personne libre suivante est mise et reçoit le plan ; la même porte que « Ersatz holen » dans le Zwilling | après un oui |
| projekte.ablauf.projektDoku | la semaine est finie, on a travaillé sur une Baustelle du projet, et sa feuille manque | la Dokumentation de la semaine, en brouillon ; signer reste à une personne | après un oui |
| D5.durchfuehrung.gesammeltFeststellen | plan, présence et heures réelles concordent | la Schicht est notée faite (elle compte pour la paie) | après un oui |

Deux propositions déjà en ligne reçoivent leur bouton, même déclencheur et même ligne : « Aushang noch nicht von allen bestätigt » (le rappel part, après un oui) et « Nachtrag ohne Nachweis » (une tâche pour le LN-Management, seul, avec retour).

Les 133 autres n'ont pas de porte à eux : chacun a sa phrase (`alleTuerenWarum1225.js`), visible dans la liste `docs/ablaeufe-1217/ALLEIN-1225.md`.

**Avant le oui**, l'ordre dit la personne, le jour et la Baustelle, relus à l'affichage avec les droits de la session (`tuerenWorte1225.js`).

## Ce qui tourne sans que l'écran soit ouvert (même clé)
- **Vorwarnung** (« Frist heute », « Frist morgen ») : le serveur l'écrit quatre fois par heure (`20261224019100_vorwarnung_takt_1225.sql`). La même ligne que celle du Leitstand, jamais deux.
- **Fristen dépassées du Tagesbericht** : chaque jour ouvré à 08 h 40, une cloche à la personne qui portait la Frist ; à la Geschäftsführung après trois jours ouvrés ou s'il n'y a personne, avec la fonction et sans nom (`20261224019200_tagesbericht_frist_erinnern_1225.sql`). Coché : la cloche se retire.
- **Semaine close, prévision, photographie du jour, Vorhersage de la semaine** : une fois par jour, 25 secondes après l'ouverture, dès qu'une personne de la Leitung a l'app ouverte, sur n'importe quel écran (`tagesLauf1225.js`). La Vorhersage de la semaine suivante part à partir du vendredi. Jamais dans le monde de démonstration.

## À savoir avant de l'allumer
- **Le premier jour, aucun vieux cas** (`20261224019700_tueren_nur_neues_1225.sql`) : au premier regard d'un compte, tout ce qui est déjà ouvert est noté comme ancien, par une empreinte sans nom. Les portes qui peuvent agir seules ne prennent que ce qui naît ensuite. Sans cette migration, elles ne prennent rien du tout. Les anciens cas restent à leur écran, comme avant. Celles qui demandent un oui montrent aussi les anciens cas.
- Un besoin de véhicule déjà passé n'est plus proposé.
- Aucun niveau n'est écrit. Ces Abläufe n'ont pas de niveau à eux : ils suivent celui de leur Bereich. Un Bereich déjà à 4 (Ressourcen, Planung, Netz) les fera donc partir seuls, après 24 heures d'Einspruch. Projekte et Notation n'ont pas de niveau de Bereich : rien n'y part tant que le Chef n'en règle pas un.
- Les ordres ne portent aucun nom de personne, ni un identifiant qui le contient (une empreinte). Seul le retour d'une Fahrgemeinschaft garde les passagers d'avant : sans eux, rien à remettre. Avant d'écrire, la porte relit ; si le fait a disparu, rien n'est écrit et l'ordre dit pourquoi.
- Migrations `20261224019100` et `20261224019200` : deux tâches du serveur ; sans elles, la Vorwarnung ne vient que du Leitstand et les Fristen ne rappellent personne.
- Migration : `20261224019000_hinweis_tueren_deckel_1225.sql` (plafond du serveur de « Aushang » 2 → 3 et « Nachtrag ohne Nachweis » 2 → 4 ; le niveau réglé ne bouge pas). Sans elle, ces deux lignes restent des propositions, comme hier.

**Empfehlung: an**.

Banc : `src/lib/vernetzung/__tests__/alle-tueren-1225.test.js` (aller et retour par les vraies portes, clé éteinte, droit absent, lecture tombée).
