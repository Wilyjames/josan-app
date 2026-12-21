# planspiel:v2_dossier_innen_1221 — Planspiel · Dossier im Netz der Abläufe (lot L4 P-V2-DOSSIER-INNEN, ordre n°138, compte 3, 21.12.2026)

**Clé** : `read_from["planspiel:v2_dossier_innen_1221"] = "an"` — livrée **AUS**. N'agit que dans les intérieurs du Planspiel
(`planspiel:innen_ansicht_1218` AN, profils du Planspiel) ; la porte est dans les lieux du Zwilling (dont « Netz der Abläufe ») et
dans chaque Ablauf (`planspiel:ablauf_innen_1218`).

**Retour** : ordre du Chef n°138 « tout le concept dans le Planspiel ». Carte `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` :
lot L4, 9 parties classées MANQUE (l'écran V2 n'existait que hors du Planspiel) : §5.4, §9.5, §11.1, §12.2, §14.1, §14.2, §14.4,
§14.7, §19.3.

**Ce que fait la clé** (AN) : la barre de l'intérieur porte un bouton **« Dossier »** ; il ouvre un niveau de plus
(« Stadt › Netz der Abläufe › Dossier ») qui MONTE, sans les réécrire, les écrans V2 qui existent déjà :

| Partie | Concept | Écran monté (tel qu'ailleurs) | Clés exigées (sinon « Ausgeschaltet … nichts gelesen ») |
|---|---|---|---|
| Ein Fall, zwei Baustellen | §5.4, §19.3 | `V2Dossier` (Mein Zwilling › Lage › Dossier) | concept:v2_ecran_dossier_1217 |
| Entscheidung anlegen | §14.1 | `entscheidungDazu()` (Mein Zwilling › Entscheidung) | concept:v2_entscheidung_anlegen_1219, concept:v2_dossier_1218 |
| Ausführung und Lebenszyklus | §14.2, §14.4, §19.3 | `ausfuehrungDazu()` (Mein Zwilling › Ausführung) | concept:v2_ausfuehrung_1218, concept:v2_dossier_1218 |
| Chronik und Verantwortliche | §9.5, §11.1 | `V2Krise` (Zwilling-Steuerung › Szenarien) | concept:v2_ecran_krise_1217 |
| Ein Dossier je Vorfall | §12.2 | `EchtWochenplan` (Signale je Baustelle, « Zuordnung bestätigen ») | concept:v2_echte_daten_1217 |
| Selbst-Fälle | §14.7 | `V2Selbst` (Zwilling-Steuerung › Autonomie) | concept:v2_ecran_selbst_1217 |

Chaque partie dit aussi l'état (an / aus, lu sur la carte) des clés qui ajoutent ses lignes (phases, reprise, Verantwortlich,
Zuordnung, Fälle-Liste…). Chaque écran garde SES droits, SES lectures, SES portes de gestes : aucune écriture nouvelle, aucune
fonction serveur, aucune migration. Un écran qui ne rend rien pour le profil : « Für dein Profil gibt es hier nichts zu sehen, oder
es ist noch nichts gelesen. » ; un écran qui tombe : « Ansicht nicht geladen. ».

**Code** : `src/modules/planspiel1215/host/dossierInnen1221.js` (pur : clé, parties, modèle), `host/DossierInnen1221.jsx` (la vue,
chargée à la demande), `host/innenMotor.jsx` (porte et niveau), `DOSSIER_ANSICHT`, chargée à la demande hors du registre des vues.

**AUS** : rien n'est chargé ni lu ; l'hôte rend exactement ce qu'il rendait (banc `planspiel-v2-dossier-innen-1221.test.jsx`).

**Profil** : Geschäftsführung (chefin, master) pour le pilote ; les écrans montés filtrent eux-mêmes (droit
« ansicht.entscheidungen », profil du bureau, droit Plan).

**Jamais** : aucun montant, aucun nom de salarié, aucun motif d'absence ajouté ; la paie n'est ni lue ni montrée ; Projekte non touché.
