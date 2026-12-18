# AUDIT PROFOND — le Planspiel, jumeau en temps réel de la V2 · PLANSPIEL-2 · 18.12.2026

Référence :
- l'étude V2·3 « Planspiel = jumeau en temps réel » (`reprise/etude-v2-3-1218`, lignes citées : É:NNN) ;
- le concept V2 (`docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`, cité CV:NNN par l'étude) ;
- les **7 ordres du Chef** (COORD, 18.12. 21:31).

Code audité : un arbre d'intégration de **toutes les branches poussées** (`reprise/audit-planspiel-1218`, `56cb75e9e7`).
- Base `reprise/planspiel3-e9-1218` (`7285045506`), qui contient déjà :
  - `reprise/pose-1217-l` (`21031e1076`) ;
  - `reprise/planspiel3-e8-1218` (`6eb06ce956`) ;
  - `reprise/planspiel3-profile-1218` ;
  - `reprise/planspiel2-innen-1218` (`7844664e72`).
- Fusionnées par-dessus :
  - `reprise/planspiel-v2-1218` (`ba8ccee193`, design premium) ;
  - `reprise/planspiel2-e6-1218` (`6565bec98f`, qui contient E5 `5d5a356e3e`).
- Conflits : seuls deux fichiers générés, refaits par leur script :
  - `fichenIndex.json` (`zwilling-fichen-index.mjs`, contrôle `--pruefen` = 0) ;
  - `schalterManifest.json` (« aktuell »).

Classes (modèle TERRAIN, AUDIT-10-5-12.md) :

| Classe | Sens |
|---|---|
| **Couvert** | trouvé, avec la preuve |
| **OUBLI** | le texte le demande, le code l'a presque, un détail manque |
| **ERREUR** | le code dit ou fait autre chose que ce qu'il annonce |
| **MANQUE** | rien dans le code |
| **HOST** | l'écart est dans `host/**`, `docs/planspiel-1215/plan/**` ou `planspiel.gen.js`, qui appartiennent à PLANSPIEL : il est listé pour lui, non corrigé ici |
| **Corrigé** | corrigé dans ce lot sous la clé `planspiel:audit_1218` (AUS), avec un banc |

## 1. Les 7 ordres du Chef

| Ordre | Constat | Classe | Où |
|---|---|---|---|
| ① « correspond exactement à la V2, rien d'inventé » | Les lecteurs neufs (intérieurs, quartiers E5, Zentrale E6, Baustellen) ne lisent que des sources réelles (« nicht gelesen » sinon, jamais 0). **Mais** le paquet de la ville (`host/planspiel.gen.js`) porte encore la maquette : 108 occurrences « Übungswelt / erfunden » ; `daten.json`, `stadt/schicht-*.js`, `katalog-1213.json`, `motor-echt.gen.js`, `p1a-korrektur.js` sont toujours lus. La clé `planspiel:ohne_maquette_1218` n'est lue par **aucun** fichier de l'hôte : seul `lesen/fiche.js` a l'option `ohneMaquette`. La couche V2 du Planspiel affiche encore « Planspiel · Baustellen A · B · C (erfunden) » et « Krise A · B · C » (clé `concept:v2_ecran_stadt_1217`). | MANQUE (E8) · HOST | `host/planspiel.gen.js` ; `docs/planspiel-1215/plan/p1-daten.js:303,314`, `p4-blatt.js:255`, `p6-seite.js:57-115` ; `lesen/fiche.js:58,341,407` ; `src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx:30,39` |
| ② « toutes les Baustellen avec le curseur KW » | Lecteur pur : toutes les Baustellen réelles KW par KW (−12 … +4 semaines du Leitstand, mesurées par `wocheMessenVoll`), carnet des Stammdaten (les clés seulement), projets rattachés ; les noms pour le bureau. Hôte : clé `planspiel:baustellen_1218`. | Couvert | `lesen/baustellen.js:1-40,79` ; `host/baustellenQuelle.js:1-81` ; `host/schalter.js:99-102` ; `docs/planspiel-1215/plan/p8-baustellen.js` |
| ③ « tous les Abläufe » | **Corrigé D1** (`reprise/planspiel2-d1-1218`, clé `planspiel:katalog_1217_1218`) : la ville et les intérieurs sur le 1217 (700), table 1216 → 1217 générée. Constat d'origine : **deux catalogues qui ne se parlent pas** : la ville (`lesen/ablaeufe.js`) lit `ablaeufeV2_1216.gen.json` (533 Abläufe, ids `d1_app_…`) ; le Steuerpult et le quartier Autopilot lisent `pupitre.gen.json` = `docs/ablaeufe-1217/KATALOG.json` (700 Abläufe, ids `D1.…`). **0 id commun.** La ville ne montre donc ni les 167 Abläufe de plus ni le même nom pour le même Ablauf. | ERREUR | `lesen/ablaeufe.js:183` + `ablaeufeV2_1216.gen.json` ; `lesen/pupitre.js:15-23` + `pupitre.gen.json` |
| ③ « tous les Signale » | Les 46 signaux de la file (REGEL_ANKER) ; les 105 lignes du plan V2 (`signale1216/signalPlan.js`), passées par `katalogTor.signalPlanFuer` sous `concept:signale_v2_1216` ; les 4 « Sonder » (paie, absence) seulement vers les profils de l'écran cible. | Couvert | `lesen/signale.js:8-30,325,396` ; `host/quellenLeser.js:63,160` ; `lesen/innen/signale.js:19` |
| ④ « chaque élément ouvre un intérieur live » | **Table** : les 1 412 éléments ont leur intérieur (`zuordnung.gen.json` : 1 327 servis, 85 « kein Inneres » avec raison, dont la paie ; un seul MANQUE, `abl.eingangsrechnung`, sans source dans l'app). **Lecteurs** : 15 intérieurs de domaine, 18 de profil, Baustelle, Mitarbeiter, Wochenplan, Zwilling, Quartiere, Zentrale. **Vue** : `InnenAnsicht` / `QuartiereAnsicht` / `ZentraleAnsicht`. **Mais aucune branche poussée ne les monte** : 0 import d'`InnenAnsicht`, `QuartiereAnsicht`, `ZentraleAnsicht`, `lesenQuartiere`, `lesenZentrale` ou d'un `lesenInnen*` dans `host/**` ou `plan/**` (vérifié sur toutes les refs origin, 21:35 UTC). PLANSPIEL annonce un montage (21:22) qui n'est pas poussé. Sans montage, rien n'est « live ». | MANQUE · HOST | `lesen/innen/zuordnung.gen.json` ; `docs/plan-1217/PLANSPIEL-INNEN-INVENTAR.md:21-22,47` ; `host/**` |
| ⑤ « intérieurs de tous les profils et de tous les Mitarbeiter selon la KW » | 15 profils du bureau (+ `kern`, MA) en lecteurs purs, KW en option ; Mitarbeiter par KW (`kwGrenzen`, « Keine Kalenderwoche gewählt » sinon). Montage : voir ④. | Couvert (lecteurs) · MANQUE (montage, HOST) | `lesen/innen/profil/index.js:11-30`, `kern.js` ; `lesen/innen/mitarbeiter.js:87-97,182-192` |
| ⑥ « noms visibles pour les 15 profils du bureau » | Une seule règle : `namenRegel` (BUERO = les 15 profils de `zwilling_buero_profile()`, banc d'égalité avec `leserRpc.js`) ; le MA ne voit que « Du ». `PLANSPIEL_PROFILE` (hôte) = le même ensemble de 15. Baustellen : noms pour le bureau seulement (`namen`). | Couvert | `lesen/innen/_innen.js:57-70` ; `lesen/signale.js:44-46` ; `host/schalter.js:10` ; `host/baustellenQuelle.js:76` |
| ⑦ « pas de Planspiel pour le Mitarbeiter » | Onglet « Planspiel » : `if (!buero) return <Inner/>` (le MA garde « Mein Zwilling » seul). Les deux autres portes (Leitstand « Planspiel · Ausnahmen », Regler) sont des écrans que le MA n'ouvre pas ; **aucun banc ne le prouve** pour les quartiers, Zentrale et les intérieurs (la matrice des droits ne les cite pas). | Couvert (porte) · OUBLI (preuve, E7) → **Corrigé C3** | `host/PlanspielTor.jsx:168-169` ; `__tests__/rechte-matrix/rechte-matrix-1215.test.js` (0 mention) |

## 2. L'étude, lot par lot (É:755-999)

| Lot | Ce que l'étude demande | Constat | Classe | Où |
|---|---|---|---|---|
| E1 (É:803) | clé `planspiel:jumeau_live_1218`, `host/puls.js` vide AUS | Fait : clé, `jumeauLiveAn`, `pulsStarten` au montage de la scène ; AUS = fonction d'arrêt vide. | Couvert | `host/schalter.js:86-89` ; `host/puls.js:1-20` ; `host/PlanspielTor.jsx:12` |
| E2 (É:824) | sonnettes ①⑥ + zustand + droits, regroupement 2 s / 5 s, filet 60 s, bandeau Live | Fait : `lesen/klingel.js` (domaine tiré de `quellenRegister`, paie retirée) ; bandeau `p7-live.js` (icône + mot). | Couvert | `lesen/klingel.js:1-30` ; `host/puls.js` ; `plan/p7-live.js:1-12` |
| E3 (É:842) | le fil « Seit deinem letzten Blick » : `tabelleLesen({ von, max: 200 })`, **neuf** `lesen/fil.js` (pur), panneau | Aucun lecteur `fil.js`, aucun appel de `tabelleLesen` dans `planspiel1215/**`, aucun panneau. | MANQUE → **Corrigé C1** (lecteur pur) · HOST (lecture + panneau) | `src/lib/verlaufTabelle.js:66-87,158` |
| E4 (É:864) | 6 états de source sur chaque élément, **neuf** `lesen/quellenStand.js` (pur), aucune pastille globale si une source critique est vieille | Aucun `quellenStand.js` ; chaque intérieur porte déjà ses `nichtGelesen` et sa date, mais rien ne range les lectures de la ville en 6 états. | MANQUE → **Corrigé C2** (lecteur pur) · HOST (heures de lecture, affichage) | `lesen/regelkreis.js:436` (« gelesen / nicht gelesen » seul) |
| E5 (É:880) | quartiers V2 réels | Lecteur + vue + bancs (`5d5a356e3e`). Montage : voir ④. | Couvert · HOST (montage) | `lesen/quartiere.js` ; `ansicht/QuartiereAnsicht.jsx` |
| E6 (É:913) | quartier Autopilot / Vernetzung, réglé ≠ fait | Lecteur + vue + bancs (`6565bec98f`). Montage : voir ④. L'étude nomme la clé `planspiel:jumeau_live_1218` ; COORD a fixé `planspiel:quartier_autopilot_1218` (la clé du lot). | Couvert · HOST (montage) | `lesen/zentrale.js` ; `ansicht/ZentraleAnsicht.jsx` |
| E7 (É:930) | la preuve des droits, profil par profil | `rechte-matrix-1215.test.js` ne connaît ni les quartiers, ni Zentrale, ni les intérieurs. | OUBLI → **Corrigé C3** (banc des lecteurs) | `__tests__/rechte-matrix/` |
| E8 (É:942) | la ville ne lit plus rien de figé sous `planspiel:ohne_maquette_1218` | Seul `lesen/fiche.js` a l'option ; le paquet n'est pas touché (voir ①). | MANQUE · HOST | `scripts/planspiel-1215/app-bauen.mjs`, `plan/p1-daten.js`…`p6-seite.js` |
| E9 (É:962) | recette en staging, deux navigateurs, mesures | Script de mesure posé, à sec par défaut ; pas encore de rapport O13. | OUBLI (à mener) | `reprise/planspiel3-e9-1218` (`7285045506`) |
| E10 (É:972) | allumage | Pas commencé (dépend de E9). | — | — |

## 3. Le concept, ligne par ligne (les exigences de l'étude, É:385-470)

| CV | Exigence | Constat | Classe | Où |
|---|---|---|---|---|
| 189, 931, 953 | origine + date + « source inconnue » sur chaque élément ; date **par source** ; pas de pastille globale | Intérieurs : `stand.quellen` + `nichtGelesen`. Ville : bandeau « Stand hh:mm » du pouls (une heure pour toute la ville). Rien par source → C2. | OUBLI → **Corrigé C2** · HOST | `lesen/innen/_innen.js#standBauen` ; `plan/p7-live.js` |
| 305, 1252 | personne « non disponible », jamais le motif | Partout : « nicht verfügbar » compté, jamais le motif (quartiers, Wochenplan « nur der Zustand abwesend », Zentrale « Schritt einer Abwesenheit »). | Couvert | `lesen/quartiere.js` ; `zuordnung.gen.json` (hinweis) ; `lesen/zentrale.js#getan` |
| 334 | clic → dépendances + conditions (vérifiée / ouverte / inconnue) → source ; retour au même endroit | Intérieurs : liens, `ablaeufe`, `nichtGelesen`, `anker` (l'hôte défile) ; Zurück dans chaque vue. Le « retour au même endroit » dépend du montage. | Couvert (vue) · HOST | `ansicht/InnenAnsicht.jsx` (anker, onZurueck) |
| 338 | chaque relation : début, fin, source, version, lecture, état, visibilité | Les `links` du contrat n'ont que `von`, `nach`, `art`. | OUBLI (lot proposé P-L3) | `lesen/innen/_innen.js` (contrat) |
| 358-364, 783 | état de travail permanent (réel / copie / décision) ; bandeau « Simulation · keine Änderungen am Einsatzplan » | Aucun bandeau « Simulation · keine Änderungen am Einsatzplan » dans la ville ni dans « Was wäre » (le mot « Simulation » n'y nomme qu'un organe) ; la ville réelle ne dit pas « Real » en permanence. | MANQUE · HOST | `lesen/wasWaere.js:189-219` ; `plan/p1-daten.js:153`, `p2-motor.js:20` |
| 781 | toujours une version liste (accessibilité) | Intérieurs, quartiers, Zentrale : listes ; la carte de la ville n'a pas de bascule liste. | OUBLI · HOST | `plan/p3-karte.js` |
| 818, 984-986, 1246 | relecture : garder la dernière valeur datée ; réponse tardive ignorée | Pouls : une relecture à la fois (5 s) ; aucune règle « réponse tardive de l'ancienne KW » côté ville. | OUBLI · HOST | `host/puls.js` |
| 937 | curseur temporel commun ville + liste ; date de référence visible | Baustellen : KW ; intérieurs : `kw` ; la ville n'a pas de curseur commun qui pilote aussi les intérieurs. | OUBLI · HOST | `plan/p8-baustellen.js` ; `InnenAnsicht` (`kwText`) |
| 947, 958 | la ville n'est pas un producteur de faits ; « redevenir vert » sans preuve interdit | La ville ne crée aucun fait (pouls = relecture) ; Zentrale : « ausgeführt » seulement avec la date d'exécution. | Couvert | `host/puls.js:18` ; `lesen/zentrale.js#getan` |
| 949-956 | 6 états de source | → C2. | MANQUE → **Corrigé C2** | `lesen/quellenStand.js` (neuf) |
| 1051, 1078, 1105 | Autopilot : le réglé, sa source, et le fait, séparés | E6. | Couvert | `lesen/zentrale.js` |
| 1091, 1256 | paie : aucun calcul, aucun montant, aucun écart sur une personne | Bancs `garde-paie`, `paie-ohne-innen` ; « Lohn: manuell » ; aucun intérieur de paie. | Couvert | `__tests__/planspiel-1215-garde/garde-paie.test.js` ; `lesen/innen/__tests__/paie-ohne-innen.test.js` |
| 1254 | même périmètre que l'historique ; suppléance expirée | Non prouvé pour les intérieurs. | OUBLI (E7, lot P-L4) | — |
| 1262 | clé AUS = app identique | Toutes les clés neuves sont AUS ; garde `aus-octet` verte. | Couvert | `__tests__/planspiel-1215-garde/garde-aus-octet.test.jsx` |

## 4. Corrigé dans ce lot (clé `planspiel:audit_1218`, AUS ; lecteurs purs : sans montage, aucun effet sur l'app)
- **C1 · E3 le fil** : `lesen/fil.js#lesenFil`. Il prend les entrées du Verlauf (forme `eintragAusZeile`) depuis la dernière
  heure vue, moins 2 min de marge.
  - Il dédoublonne par `id`, range chaque entrée sur son domaine (table du `quellenRegister`, inconnu → « sonstiges »)
    et donne le jour et l'heure de Berlin.
  - Une entrée rattrapée hors ligne est marquée `nachgereicht`.
  - La paie (`lohn*`) est retirée et seulement comptée. Aucun nom de personne hors Leitung. Jamais `vorher`, `nachher`,
    `details`, `grund` ni `dateien`.
  - Verlauf non lu → « nicht gelesen », jamais « rien ne s'est passé ».
- **C2 · E4 les états de source** : `lesen/quellenStand.js#lesenQuellenStand`. Pour chaque lecture, il rend un des 6 états
  (CV:949-956) : vollständig, teilweise, nicht gelesen, veraltet, widersprüchlich, nicht erlaubt.
  - Chaque état a son mot et son icône, avec l'heure de lecture et la source.
  - « nicht erlaubt » ne dévoile ni compte ni détail.
  - Aucune pastille globale « aktuell » si une source critique est vieille ou non lue (CV:931).
- **C3 · E7 la preuve des droits** sur les lecteurs de PLANSPIEL-2 (quartiers, Zentrale, intérieurs de domaine) :
  - Mitarbeiter → rien du bureau ;
  - profil sans droit → `verweigert`, aucun compte ;
  - hors Leitung → Zentrale fermée ;
  - bureau → noms ; MA → « Du » ;
  - aucun motif d'absence et aucun montant de paie dans aucune sortie.

Bancs de ce lot : fil 5/5, quellenStand 4/4, audit-rechte-1218 7/7 ; ensemble lesen + innen + ansicht + gardes : 53 fichiers × UTC et Berlin = 106/106 verts ;
manifeste aktuell ; build factice 142 assets, 0 hôte réel.

## 5. Pour PLANSPIEL (host/**, plan/**, planspiel.gen.js) — non corrigé ici
| # | Écart | Ordre / CV | Taille |
|---|---|---|---|
| H1 | **Pousser le montage** des intérieurs (InnenAnsicht), des quartiers E5 (QuartiereAnsicht + `lesenQuartiere`, clés `planspiel:quartiere_echt_1218` ET `concept:v2_echte_daten_1217`) et de Zentrale E6 (ZentraleAnsicht + `lesenZentrale`, clé `planspiel:quartier_autopilot_1218`) ; mettre à jour `host/__tests__/planspiel-1215.test.jsx` (`app.lesen`) | ④ ⑤ | **intérieurs : poussé** sur `reprise/planspiel-v2-1218` @`4dc7b5acbd` (host/innenAnsichten.js, host/innenMotor.jsx) ; E5 et E6 : lot MONTAGES de PLANSPIEL (en cours, 22:05Z) |
| H2 | E8 : lire `planspiel:ohne_maquette_1218` dans l'hôte et dans `plan/p1…p6` (daten.json, schicht-*, katalog-1213, motor-echt, p1a-korrektur, histoires, localStorage, « QM ») ; passer `ohneMaquette` à `lesenFiche` | ① | 20 Std. (É:942) |
| H3 | E3 : appeler `tabelleLesen({ von, max: 200 })` au réveil du pouls, passer les entrées à `lesenFil` (C1), panneau « Seit deinem letzten Blick » | CV:779 | 8 Std. |
| H4 | E4 : passer l'heure de chaque lecture (`host/leser.js`) à `lesenQuellenStand` (C2) et l'afficher sur chaque élément (`p3-karte.js`, `p4-blatt.js`) | CV:931, 949-956 | 8 Std. |
| H5 | Curseur KW commun (ville, Baustellen, intérieurs, quartiers) ; réponse tardive de l'ancienne KW ignorée | CV:937, 984-986 | 4 Std. |
| H6 | Bascule « Liste » de la carte ; bandeau permanent de l'état de travail (Real / Probe) | CV:781, 358-364 | 3 Std. |
| H7 | V2StadtSchicht « Baustellen A · B · C (erfunden) » / « Krise A · B · C » : **corrigé** (hors host) sur `reprise/planspiel2-d1-1218` — la couche se retire sous `planspiel:ohne_maquette_1218` | ① | fait |

## 6. Décisions à prendre (COORD)
- **D1 · le catalogue des Abläufe de la ville** (ordre ③) : 1216 (533, ids `d1_app_…`, « ce qui se fait dans l'app »,
  ABL-AUDIT) ou 1217 (700, ids `D1.…`, KATALOG de la Vernetzung, celui du Steuerpult) ? Aucun id commun. Proposition :
  le 1217 (celui que la Vernetzung exécute) pour la ville, avec une table de passage 1216 → 1217 générée par script, et
  « nicht zugeordnet » pour ce qui n'a pas de pendant. Lot proposé P-L1 (6–8 Std., P2 + P3, `lesen/ablaeufe.js` hors host).
- **D2** : la clé du lot E6 (`planspiel:quartier_autopilot_1218`, ordre COORD) remplace celle de l'étude
  (`planspiel:jumeau_live_1218`) — à acter dans l'étude.

## 7. Lots proposés (hors host)
| Lot | Contenu | Taille |
|---|---|---|
| P-L1 | Abläufe de la ville sur le catalogue décidé (D1), table de passage générée | 6–8 Std. |
| P-L2 | E9 : recette staging deux navigateurs (R20, R22, R23, R28, R30-R35), mesures p50/p95 | 10 Std. |
| P-L3 | Relations datées : `links` avec début, fin, source, version, lecture, état (CV:338) dans le contrat des intérieurs | 5–6 Std. |
| P-L4 | Suppléance expirée → intérieur refermé (CV:1254, R30) : banc sur `darfInnen` avec droits temporaires | 2–3 Std. |
