# zwilling:ein_gedaechtnis_1224 — « Ein Gedächtnis » pour Wily, Smart et la ville (ZWILLING-SMART-4, T6, 24.12.2026)

**Clé** : `read_from["zwilling:ein_gedaechtnis_1224"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration.
Modules : `src/lib/gedaechtnisEins1224/`. Sources lues par leur propre porte, aucune nouvelle : `lib/erfahrung/repository.js` (state:lehren), la lecture de la ville par Wily (`planspielFassung/josan/lesung.js` : Z_ged, ENTSCHIEDEN), `modules/assistent/lernenRepository.js` (josan_rueckmeldung).

**Retour / Rückweg** : « aus » ou absente → aucune lecture, `null` ; les écrans d'hier, à l'octet.

## Le défaut

La mémoire vit à quatre endroits : les Lehren écrites à la main (Smart), le « Gelernt » de la ville recompté à chaque lecture, les décisions et leur effet (ENTSCHIEDEN), le retour donné à Wily. Chaque écran en montre un morceau, avec son propre nombre. Personne ne voit « ce que j'ai appris » en entier, ni ne peut le corriger à un seul endroit.

## Ce qui change, clé allumée

Lot 5 (ce commit) : la lecture unique. `gedaechtnisEins()` (pur) prend les quatre lectures telles que leurs portes les rendent et donne UNE liste de même forme (texte, où, depuis quand, état, preuve, correction possible), UN nombre et UNE phrase (« 10 Sachen gelernt. »). `gedaechtnisLeser()` lit une fois par compte et par profil, garde une minute : Wily, Smart et la ville reçoivent le même objet, donc le même nombre. Une source pas lue est nommée, jamais « rien appris ». Une source pas demandée (qui n'ouvre pas la ville n'a pas la ville) ne compte pas.

Corriger passe par les portes qui existent : une Lehre se clôt ou se rouvre avec un motif (droit « erfahrung » de la matrice) ; un « weniger davon » de Wily se remet à zéro, pour soi seulement. Une ligne comptée (réponses, décisions) ne se corrige pas ici : elle change avec les faits.

Lot 7 : la page calme « Das habe ich gelernt » (`src/modules/gedaechtnisEins1224/Gelernt1224.jsx`) : le nombre, la phrase, les lignes par source. Une seule action par ligne et seulement pour qui a le droit : « Stimmt nicht mehr » (clore une Lehre, motif obligatoire), « Gilt wieder », « Zurücksetzen ». Images : `docs/captures/ein-gedaechtnis-1224/`.

Lot 6 : prévu → réel, sans table. Le « Ja » de « Ein Ziel, drei Pläne » laisse au Verlauf ce qu'il a prévu (par jour, des identifiants, aucun nom). `zielPlan1224/planIst.js` compare cette trace à la semaine relue : « Baustelle X, KW 2, Plan B: 13 von 15 geplanten Einsätzen blieben wie geplant, 2 wurden umbesetzt oder gestrichen », avec ce qui est abgerechnet. Un jour pas encore passé ne compte pas ; un plan repris par « Rückgängig » est dit. Ces lignes entrent dans la même liste (source « Geplant und wirklich gelaufen »).

Montage (décisions COORD 24.12) : une seule page, trois portes, rien en haut. `GelerntTuer.jsx` est une ligne calme (« 12 Sachen gelernt. · Ansehen ») qui ouvre la page sur place ; `GelerntHost.jsx` est la prise légère (clé éteinte : rien n'est chargé). Posée : dans la Lage de Smart sous « Bei dir » (`smart/components/LageNeu.jsx`) ; chez Wily sous les réponses, avant la saisie (`assistent/components/AssistentFrage.jsx`) ; dans la ville, en tête du bloc de la maison « org.gedaechtnis » (`planspiel1215/host/gedaechtnisOrtAnsicht1221.jsx`, donc là où la clé planspiel:v2_gedaechtnis_ort_1221 monte ce lieu). Chez Wily aussi la question « Was hast du gelernt? » : la réponse porte la même phrase de tête et les mêmes lignes que la page.

Meilleure proposition suivante (décision COORD 24.12 : les hypothèses, jamais un classement de personnes) : `zielPlan1224/gebraucht.js` lit, dans les semaines déjà chargées, ce que le chantier a vraiment demandé la dernière fois (personnes abgerechnet par Schicht, jours, heures). Clé allumée, « Ein Ziel, drei Pläne » part de là quand la personne n'a rien dit, et le dit : « Gelernt: 12 statt 10 Leute je Schicht, wie zuletzt gebraucht (KW 51). » Ce que la personne dit elle-même n'est jamais écrasé (« Du hast 10 gesagt, das gilt. »). Pas encore : trajet et matériel.

Heures promises et gelaufen (décision COORD 25.12, sans table) : le « Ja » ajoute à sa trace au Verlauf l'heure de la Schicht, les minutes promises et les places remplies (positions, aucun nom, aucun montant). `zielPlan1224/planStunden1225.js` compte la même chose dans la semaine d'aujourd'hui : « 60 Std. geplant, 52 gelaufen ». Gelaufen : les Einsätze abgerechnet, avec l'heure du Wochenplan ; qui remplace compte ; les heures réelles de la paie ne sont pas lues. Passé mais pas encore abgerechnet : nommé à part. La mémoire dit cette phrase, les Einsätze passent dans le Beleg ; un « Ja » d'avant le 25.12 garde sa phrase. Au-dessus des trois plans du même chantier : « Letzter Plan (KW 2): 60 Std. geplant, 52 gelaufen. », puis la raison dans la ligne « Gelernt ». La semaine de ce plan est relue (`planErfahrung1225.js`), même si l'écran ne l'a pas chargée. Pas encore tout abgerechnet : ni Team ni jours n'en sont tirés, et la ligne le dit. Verlauf éteint, refusé ou en panne : la proposition d'avant.

## Ce qui ne change pas

Rien n'est gardé à côté : aucune table, aucune clé de stockage. Aucune ligne ne nomme une personne. Les droits de chaque source restent ceux de sa porte. La ville d'aujourd'hui est une page statique dans un cadre : la ligne « n Sachen gelernt. · Ansehen » y est posée côté page par JUMEAU-1 (seite/gelernt-eins.js). Côté app : `gedaechtnisEins1224/stadtAnschluss.js` écoute « gelernt-oeffnen » et ouvre Wily sur « Was hast du gelernt? » ; `host/Host.jsx` branche l'écoute et l'arrête au démontage ; `host/buehne.js` joint `gelerntEins = { an, n }` aux données (le nombre d'aujourd'hui, jamais celui d'une lecture gardée). Clé éteinte : pas de champ, donc pas de ligne.

## Essais

`src/modules/zielPlan1224/__tests__/gebraucht-1224.test.js` : dernière semaine passée, avant/après en clair, clé éteinte = hypothèses d'hier à l'identique.

`src/modules/zielPlan1224/__tests__/plan-stunden-1225.test.js` : heures promises, gelaufen, pas abgerechnet ; places remplies ; passage de l'année ; la proposition suivante ; une seule lecture, aucune clé éteinte.

`src/modules/zielPlan1224/__tests__/plan-ist-1224.test.js` : avant, pendant, après la semaine ; repris ; semaine pas lue ; aucune personne dans la phrase.

`src/modules/gedaechtnisEins1224/__tests__/gelernt-1224-chromium.test.js` : 1440 et 390, clair et sombre ; le nombre de la tête = les lignes comptées ; corriger puis relire ; sans droit, sans la ville, la ville qui tombe.

`src/lib/gedaechtnisEins1224/__tests__/ein-gedaechtnis-1224.test.js` (monde inventé) : même forme et même nombre ; Lehre close lisible et non comptée ; pas lu ≠ rien appris ; clé éteinte = aucune lecture ; trois demandes = une lecture, le même objet ; correction par la porte de la source.
