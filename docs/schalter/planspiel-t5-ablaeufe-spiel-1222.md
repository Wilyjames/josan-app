# planspiel:t5_ablaeufe_spiel_1222 — Planspiel : les Abläufe se jouent de bout en bout, en automatique jusqu'au niveau 4 (C2-PS-KONZEPT-T5, mission 3, 22.12.2026)

**Clé** : `read_from["planspiel:t5_ablaeufe_spiel_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/spielAblaeufe1222.js` (`spielAblAn`, `spielAnlegen`), appelée par `host/spaet.js` ligne 6
(`const machbarkeitAnlegen = (a) => spielAnlegen(machbarkeit0(a));` — la chaîne de `datenLaden0` est inchangée). Table générée :
`host/spielErsatz1222.gen.json` (`node scripts/planspiel-t5-trous-1222/ersatz-bauen.mjs`, `--pruefen`). Ville (`planspiel.gen.js`
régénéré) : `docs/planspiel-1215/adapter.js` (`ablaeufe`), `plan/p1-daten.js` (`ablaufWeg`, `ablaufName`, `ablaufTexte`),
`plan/p2-motor.js` (valeur lue avant le relevé figé), `plan/p5-spiel.js` (`lohnAblauf`, Frist « nicht gelesen », pas fait par l'app).

**Retour / Rückweg** : « aus » ou absente → `spielAnlegen` ne pose rien : `PL_APP.spielAblaeufe`, `spielAblauf` absents, `werte`
reste une donnée ; chaque ligne nouvelle de la ville ne s'active que si l'hôte a posé ces accesseurs, ou sur des champs (`ort`,
`lohn`, pas sans Funktion, Frist absente) que les Modelle v1 n'ont pas (banc ④) : la ville d'hier, à l'octet. Retrait complet :
supprimer `spielAblaeufe1222.js`, `spielErsatz1222.gen.json`, leur banc et leurs lignes commentées « T5 TROUS 22.12 », régénérer.

**Pourquoi** : mission de COORD2 (22.12) : « vérifie dans le Planspiel que chaque chapitre du concept a au moins un Ablauf jouable
de bout en bout (mode automatique jusqu'au niveau 4) ». Relevé dans la ville montée (`scripts/planspiel-t5-trous-1222/releve.mjs`,
`kapitel.json`, `kapitel-pruefen.mjs`) avec les clés de prod (dont `planspiel:pupitre_1217` et `zwilling:autopilot_1214` AN) :
1. sous `planspiel:pupitre_1217`, les 53 Modelle v1 sont retirés — ce sont les SEULS Abläufe du lecteur d'histoires : aucune
   histoire « abl: », et les 182 faits (« dr: ») s'arrêtent à « Der Zwilling erkennt es » ;
2. le moteur de la ville lit « autopilot.meister » dans un relevé figé des clés (jamais la clé de l'app) : le domaine Netz reste
   « aus » à tout niveau, le mode automatique ne se voit jamais ;
→ 6 chapitres sur 14 jouables sans aucune histoire de bout en bout en automatique (05, 07, 10, 13, 14, 15).

## Ce que fait la clé AN

- Le lecteur d'histoires reçoit les **Abläufe du catalogue 1217** (`lesen/ablaeufeKatalog1217.gen.json`, 627 avec des pas) et, pour
  chaque Modell v1 retiré que le catalogue remplace (`docs/ablaeufe-1217/KATALOG.json`, `alt[].durch`, le premier présent avec des pas : 52 ; « monatsabschluss_lohn » vise un Ablauf Lohn sans pas),
  le remplaçant sous l'id v1 (« … (ersetzt „…“) ») : les faits du Netz, qui visent encore les ids v1, jouent leur Ablauf.
- Rien n'est inventé : le catalogue ne donne pas de Frist par pas (« Frist: nicht gelesen ») ; un pas « system » est fait par l'app
  (les Hände du Zwilling, « Der Zwilling (App) ») ; un pas « jedes » n'a pas de bâtiment ; un Ablauf du Bereich Lohn reste gris.
- `PL_APP.werte` porte **« autopilot.meister » = la clé de l'app `zwilling:autopilot_1214`** (relue à chaque lecture) ; dans la ville,
  la valeur lue gagne sur le relevé figé. Au niveau 4, Autopilot allumé : le Zwilling démarre l'Ablauf seul et le joue jusqu'au bout.
- Mesuré (niveau 4, Autopilot AN, monde inventé) : 981 histoires ; 680 Abläufe de bout en bout ; 171 faits sur 182 vont au bout
  (102 démarrent seuls ; 11 attendent un humain : protégés — personne, argent, client — voulu) ; **aucun chapitre sans histoire**.

## Ce qui reste (dit, pas corrigé ici)

- 13 Modelle v1 retirés sans remplaçant dans le catalogue (Auslagen, Rechnungsverfolgung, Storno, USt/BWA, Jahresabschluss,
  Steuer, Bußgeld, QM Nachfass / Jahresbewertung, Projekt-Wochenstatus, Altfall, Eingangsrechnung, Ausschreibung) : leurs 19 faits
  s'arrêtent à « erkennt ». Il faut des Abläufe au catalogue (décision du catalogue 1217), pas un branchement.
- Les Störungen et les Handlungsketten attendent un « Ja » à chaque pas, à tout niveau (règle « keiner ohne ausdrückliches Ja ») :
  non touché.

## Empfehlung

**Empfehlung: an** — sans elle, en prod, le Planspiel ne joue aucun Ablauf et ne montre jamais le mode automatique.

## Bancs

`src/modules/planspiel1215/host/__tests__/spiel-ablaeufe-1222.test.js` (UTC et Europe/Berlin) ; relevé Chromium :
`node scripts/planspiel-t5-trous-1222/releve.mjs --stufe=4 --an=planspiel:t5_ablaeufe_spiel_1222,zwilling:autopilot_1214` puis
`node scripts/planspiel-t5-trous-1222/kapitel-pruefen.mjs <relevé>` (0 = aucun trou).
