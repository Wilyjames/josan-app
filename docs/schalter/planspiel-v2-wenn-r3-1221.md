# planspiel:v2_wenn_r3_1221 — Planspiel : le lieu « Probe » ouvre les écrans R3 (C3, 21.12.2026, ordre n°138, lot L5 P-V2-WENN-R3)

**Clé** : `read_from["planspiel:v2_wenn_r3_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/wennR31221.js` (`wennR3An`, `wennR3Was`, `wennR3Lesen`), appelée par `host/innenMotor.jsx` (`was`, `lesen`) ; la vue `host/WennR3Ansicht1221.jsx` est enregistrée dans `host/innenAnsichten.js#ZUSATZ_ANSICHTEN.wennr3`.
**Retour** : « aus » ou absente → `wennR3Was` rend null : un clic sur « Probe » ouvre ce qu'il ouvrait hier ; la vue n'est jamais chargée ; rien n'est lu. Aucune donnée écrite.

**Pourquoi** : ordre n°138 du Chef (« tout le concept dans le Planspiel ») et décision R3 (« Oui, allume tout R3 », 20.12, ordres n°116 et n°142). La carte `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` classe §1.2, §1.4, §2.4, §2.5, §8.1, §8.2, §8.3, §8.4, §8.5, §10.3, §10.7 en MANQUE : les écrans R3 n'existaient que dans la Zwilling-Steuerung.

**Profil** : la Leitung (chefin, master ; même règle que la Zentrale E6 : `rechtOderListe1219("sonder.vollzugriff")`). Les autres profils : le clic d'hier.

**Dépend de** : `planspiel:innen_ansicht_1218` AN (le moteur des intérieurs ; sans lui, aucun intérieur ne s'ouvre).

## Ce que fait la clé AN

Planspiel › Karte › lieu « Probe » (Der Zwilling, « probiert vorher aus », le signe de la question « Wenn? ») → un intérieur (Zurück, fil « Stadt › Probe ») qui MONTE la Zwilling-Steuerung elle-même : `zwillingRegler/etape7/ReglerSeite.jsx#ReglerPanel`, **non modifié**, hôte V2 déjà inscrit (ordre n°146 : aucun nouvel import de la V2 ; la vue n'importe rien de `src/modules/v2`). Trois entrées, une seule Zwilling-Steuerung montée à la fois, ouverte sur l'onglet de l'entrée :

- **« Szenarien und Krise »** → onglet Szenarien (§1.2, §1.4, §2.4, §8.3, §8.4, §8.5) : V2Szenarien / SzenarienEcht (semaine réelle, fragilité), V2Krise avec Krise réelle, Krise 16:40 et Fristen (`fristenDazu`).
- **« Vergleich, Strategie und Abwägung »** → onglet Vergleich (§1.2, §1.4, §2.4, §8.1, §8.2, §8.5) : V2Vergleich avec Strategie (StrategieGF, InverseEcht, EntlastungBelegt) et Choix / Rang. L'onglet n'existe que sous `zwilling:leitstand_voll_1213` (AN dans le relevé de prod), comme dans la Zwilling-Steuerung.
- **« Grenzen des Abbilds: Katalog und Selbstständigkeit »** → onglet Selbstständigkeit (§2.5) : V2Selbst avec KatalogVergleich (clés `concept:v2_ecran_selbst_1217`, `concept:v2_kataloge_vergleich_1220`).

Chaque écran garde SES clés, SES lectures, SES gestes et SES droits, exactement comme dans la Zwilling-Steuerung. Sous chaque entrée, la vue dit l'état LU de ses clés (« an » / « aus »). Cette clé n'allume aucune autre clé. La vue n'écrit rien ; aucun chiffre inventé, aucun ✓, aucun nom, aucun montant, aucune donnée de paie.

**Parties BLOQUÉES** :
- **§8.4** (options qui expirent, Fristen réelles) : l'écran `fristen/V2Fristen.jsx` ne se monte que par `fristenDazu` (sous Krise, onglet Szenarien), sous `concept:v2_fristen_fragil_1219`, clé de la liste « restent OFF » (hors des 27 clés R3 du 20.12). Non allumée ; le jour où elle l'est, Fristen apparaît sans code.
- **§10.3, §10.7** (Digitaler Zwilling, 4 Ansichten, Organisation) : `V2Modi` n'a pour hôte inscrit que la page entière `tagesbericht/components/TagesberichteTeam.jsx` (onglet Cockpit) ; la monter amènerait toute la page Team dans le Planspiel, et l'importer directement serait un nouvel import de la V2 (garde `zeit.test` V2_HOSTS, non modifiée). La vue le dit (« Hier noch nicht zu sehen… »).

## Empfehlung

**Empfehlung: an** — après relecture des captures (`docs/plan-1217/compte3/captures-planspiel-v2-wenn-r3-1221/`).

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/wennR31221.js`, `host/wennR3Modell1221.js`, `host/WennR3Ansicht1221.jsx`, leur banc, les lignes de `host/innenMotor.jsx` et les lignes de `host/innenAnsichten.js` marquées « L5 » (registre `ZUSATZ_ANSICHTEN`, la table `ANSICHTEN` d’hier inchangée), cette fiche. (Pas de ligne dans `src/modules/v2/pilot/plan.js` : son banc `pilot-173-174` n'y admet que les clés concept-v2-* et une liste d'exceptions écrite dans le banc ; règle repli : le banc n'est pas modifié.)

## Bancs

`src/modules/planspiel1215/host/__tests__/wenn-r3-1221.test.jsx` (UTC et Europe/Berlin) : AUS (absente, « aus », illisible) = aucun élément détourné, lecture « aus », vue non demandée ; AN = « org.sim » → l'intérieur pour la Leitung seulement ; les 11 parties portées (montées ou bloquées avec leur cause) ; la vue n'importe rien de la V2 (seulement ReglerPanel) ; une seule Zwilling-Steuerung montée ; §8.4 : la clé « restent OFF » jamais allumée ; règles d'écran. Garde `zeit.test` : aucune ligne de ce lot dans `treffer` (UTC et Berlin).

## Standardwerte

Aucun : aucune durée, aucun seuil, aucun prix.
