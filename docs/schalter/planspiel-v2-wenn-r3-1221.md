# planspiel:v2_wenn_r3_1221 — Planspiel : le lieu « Probe » ouvre les écrans R3 (C3, 21.12.2026, ordre n°138, lot L5 P-V2-WENN-R3)

**Clé** : `read_from["planspiel:v2_wenn_r3_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/wennR31221.js` (`wennR3An`, `wennR3Was`, `wennR3Lesen`), appelée par `host/innenMotor.jsx` (`was`, `lesen`) ; la vue `src/modules/v2/ansicht/wennR3Planspiel/WennR3Ansicht1221.jsx` est enregistrée dans `host/innenAnsichten.js#ZUSATZ_ANSICHTEN.wennr3`.
**Retour** : « aus » ou absente → `wennR3Was` rend null : un clic sur « Probe » ouvre ce qu'il ouvrait hier ; la vue n'est jamais chargée ; rien n'est lu. Aucune donnée écrite.

**Pourquoi** : ordre n°138 du Chef (« tout le concept dans le Planspiel ») et décision R3 (« Oui, allume tout R3 », 20.12, ordres n°116 et n°142). La carte `docs/plan-1217/compte3/PLANSPIEL-CARTE-CONCEPT-1221.md` classe §1.2, §1.4, §2.4, §2.5, §8.1, §8.2, §8.3, §8.4, §8.5, §10.3, §10.7 en MANQUE : les écrans R3 n'existaient que dans la Zwilling-Steuerung.

**Profil** : la Leitung (chefin, master ; même règle que la Zentrale E6 : `rechtOderListe1219("sonder.vollzugriff")`). Les autres profils : le clic d'hier.

**Dépend de** : `planspiel:innen_ansicht_1218` AN (le moteur des intérieurs ; sans lui, aucun intérieur ne s'ouvre).

## Ce que fait la clé AN

Planspiel › Karte › lieu « Probe » (Der Zwilling, « probiert vorher aus », le signe de la question « Wenn? ») → un intérieur (Zurück, fil « Stadt › Probe ») qui MONTE les écrans R3 existants, sans les réécrire (`zwillingRegler/etape7/ReglerSeite.jsx` n'est pas touché) :

- **Szenarien** (§1.2, §2.4, §8.3) : `v2/ansicht/zwilling/V2Zwilling.jsx#V2Szenarien` → `szenarienEcht/SzenarienEcht.jsx` (semaine réelle, fragilité `resilienz/fragilitaet.js`) — clés `concept:v2_szenarien_echt_1219`, `concept:v2_ecran_szenarien_1218`.
- **Vergleich, Strategie, Abwägung** (§1.2, §1.4, §2.4, §8.1, §8.2, §8.5) : `v2/ansicht/V2Vergleich.jsx` avec `inverse/StrategieGF.jsx`, `inverse/InverseEcht.jsx`, `EntlastungBelegt`, `choix/Choix.jsx` — clés `concept:v2_ecran_vergleich_1217`, `concept:v2_inverse_1219`, `concept:v2_inverse_reel_1219`, `concept:v2_entlastung_belegt_1219`, `concept:v2_ecran_choix_1219`, `concept:v2_abwaegung_rang_1219`.
- **Krise, Fristen und Fragilität** (§1.4, §8.4, §8.5) : `v2/ansicht/V2Krise.jsx` avec `kriseEchtDazu`, `kriseVollDazu`, `fristenDazu` — clés `concept:v2_ecran_krise_1217`, `concept:v2_krise_echt_1219`, `concept:v2_krise_voll_1218`, `concept:v2_fristen_fragil_1219`, `concept:v2_fristen_echt_1219`.
- **Digitaler Zwilling, 4 Ansichten, Organisation** (§10.3, §10.7) : `V2Zwilling.jsx#V2Modi` (Unternehmen, Karte, Organisation `zwilling/OrganisationEcht.jsx`) — clés `concept:v2_ecran_modi_1218`, `concept:v2_zwilling_reel_1219`, `concept:v2_profile15_ecran_1220`.
- **Katalog** (§2.5) : `v2/ansicht/selbst/KatalogVergleich.jsx` (lectures existantes `zwilling_katalog_lesen`, `zwilling_autonomie_lesen`) — clé `concept:v2_kataloge_vergleich_1220`.

Chaque écran garde SA clé et SES lectures. Sous chaque écran, la vue dit l'état LU de ses clés (« an » / « aus ») ; un écran dont la clé est AUS : « <Titel>: ausgeschaltet ». Cette clé n'allume aucune autre clé. Aucun chiffre inventé, aucun ✓, aucun nom, aucun montant, aucune donnée de paie.

**Partie BLOQUÉE** : §8.4 (options qui expirent, Fristen réelles) — l'écran `fristen/V2Fristen.jsx` ne se monte que par `fristenDazu`, sous `concept:v2_fristen_fragil_1219`, clé de la liste « restent OFF » (hors des 27 clés R3 du 20.12). La vue ne l'allume pas : elle dit « aus ». Le jour où cette clé est allumée, Fristen apparaît sous Krise sans changement de code.

## Empfehlung

**Empfehlung: an** — après relecture des captures (`docs/plan-1217/compte3/captures-planspiel-v2-wenn-r3-1221/`).

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/wennR31221.js`, le dossier `v2/ansicht/wennR3Planspiel/`, leur banc, les lignes de `host/innenMotor.jsx` et les lignes de `host/innenAnsichten.js` marquées « L5 » (registre `ZUSATZ_ANSICHTEN`, la table `ANSICHTEN` d’hier inchangée), cette fiche. (Pas de ligne dans `src/modules/v2/pilot/plan.js` : son banc `pilot-173-174` n'y admet que les clés concept-v2-* et une liste d'exceptions écrite dans le banc ; règle repli : le banc n'est pas modifié.)

## Bancs

`src/modules/planspiel1215/host/__tests__/wenn-r3-1221.test.jsx` (UTC et Europe/Berlin) : AUS (absente, « aus », illisible) = aucun élément détourné, lecture « aus », vue non demandée ; AN = « org.sim » → les écrans R3 pour la Leitung seulement ; les 11 parties portées ; clés R3 AN → écrans montés, données réelles sans copie ; clés AUS → « ausgeschaltet » ; §8.4 : la clé « restent OFF » jamais allumée ; règles d'écran.

## Standardwerte

Aucun : aucune durée, aucun seuil, aucun prix.
