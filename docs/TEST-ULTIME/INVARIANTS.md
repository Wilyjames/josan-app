# TEST-ULTIME — INVARIANTS TRANSVERSAUX

| id | invariant | formule / question | unités qui le prouvent | dernière preuve | état |
|---|---|---|---|---|---|
| MONEY | Conservation de l'argent | Aucun euro perdu, créé ou compté deux fois | **TEST 44** — trois mesures en production : un Zusatz sans Grundlohn n'écrit PAS d'argent (0,00 € + badge « OHNE SATZ » nommé) ; chaque état paie exactement heures × taux (7,5 × 20 = 150,00 · 7,5 × 18 = 135,00 · 7,5 × 22 = 165,00) ; la Somme du mois suit chaque bascule à l'euro (88 → 238 → 223 → 253 → 88). **TEST 45** — 864,00 € de catégories payées qui n'atteignaient jamais la porte DATEV (n224) : corrigé, trois surfaces au même euro (Nachweis 1143,00 = Lohn-Monat 1143,00 = legacy 1143,00) ; jamais de ligne DATEV à 0 € ; Somme 88 → 1471 → 88 suivie à l'euro. **TEST 45 (n225)** — le Verlauf disait 135,00 € quand le Lohn-Monat payait 855,00 € : corrigé, Verlauf = Lohn-Monat = 855,00 € au centime, Somme du Verlauf identique aux deux périodes (Monat 1863,00 = Woche 1863,00), l'euro suivi 88 → 943 → 88 à la restauration. **TEST 46** — le CONTRAT décide de ce qui est payé : différentiel 0,00 (kein Vertrag) / 135,00 (Teilzeit : Einsatz seul) / 855,00 € (Vollzeit : + Krank 432 + Urlaub 288), même MA/mois/build — chaque euro d'écart est une catégorie nommée par la grille ; Somme 88 → 223 → 88 ; CSV et DATEV lus sur disque = écran au centime ; la Steuerklasse ne crée NI ne retire un euro (Brutto identique avec/sans classe — le net fiscal est chez le Steuerberater, n°102) | **TEST 48 (n229)** — une majoration promise par un document et jamais versée : le régime « ÜZ ausbezahlt » affichait 22,50 € au Stundenzettel que ni l'écran de paie, ni le CSV, ni le DATEV, ni le PDF ne connaissaient — le Mitarbeiter perdait le compte ET l'argent. Corrigé : 22,50 € identiques aux trois surfaces (Nachweis, Lohn-Monat, ligne DATEV `8102;5.00;22.50`) et différentiel exact de −22,50 € quand le régime repasse à « azk ». **TEST 48 (n230) — SOLDÉ le 17.08** : la réserve du centime est levée. Le défaut n'était pas un mauvais calcul mais DEUX arrondis pour UN fait (par ligne de Lohnart au Nachweis/DATEV, au total à l'écran/CSV/PDF/Excel) ; un fichier DATEV ne s'additionnait plus au Brutto de son voisin. Règle posée : la ligne d'argent est la ligne de Lohnart du MOIS, arrondie UNE fois au centime (`lib/lohn.js#geldLinie`), et un total n'est que la somme de ses lignes déjà arrondies. Re-mesuré sur une sonde sans ÜZ (le n°230 nu) : **Nachweis 621,29 € = écran 621,29 € = CSV 621.29 = Σ des Lohnarten DATEV 270.00+288.00+12.66+50.63 = 621.29**, et la ligne dépliée dit enfin 198,29 € = 135,00+12,66+50,63 (elle disait 198,28 sous ses propres puces). L'euro versé EST l'euro déclaré | 2026-08-17 · `index-wQqmnooE.js` | `PROVED` |
| MATERIAL | Conservation du matériel | stock0 + entrées - sorties + retours = stock1 | **n°265, 19.08 — mesuré à SIX états successifs sur `FINALTEST Funkgerät` (bestand 5)** : sol `5 im Lager + 0 dehors` → semis `2 im Lager + 2 (T14-MA-B) + 1 (T14-MA-C)` → **la somme des lignes de l'aperçu vaut 5 à chaque état** (`ECHTZEIT (29) → (31) → (29)`), `MENGE DRAUSSEN 6 → 9 → 6` avec les 6 pièces du témoin `P-TEST40-Kegel` **immobiles tout du long** ; storno de position → retour à `5 im Lager`, KPI `1 · 1 · 6 · 0` identique au sol. **Et la relance ne crée ni ne perd de pièce** : la somme des quantités réclamées (`2 + 1`) vaut exactement ce qui est dehors — le défaut réclamait `3` à un seul homme, soit trois fois sa part et rien pour l'autre. Ledger antérieur : `n°263` (`4 + 1 + 5 = 10` après dédoublement de la ligne LAGER, contre 9 avant) et `n°264` (`1 + 2 + 2 = 5`) | 2026-08-19 · `index-B0HKIlEv.js` | `PARTIAL` |
| TIME | Conservation du temps | chaque heure réelle a une destination unique et n'est pas doublée | **TEST 45** — un jour ne porte qu'une catégorie (25–27.08 « Krank STATT URLAUB », l'évincée est nommée) ; le Feiertag entre dans le même arbitre (`KATEGORIE_VORRANG`, EFZG §4(2)/BUrlG §3(2)) ; un férié TRAVAILLÉ ne reçoit pas de journée en plus (ses heures réelles + FZ le paient déjà) ; **n225** : la vue Woche et la vue Monat du Verlauf rendent le même total (1863,00 €) — chaque journée rejoint UNE période, jamais deux. **TEST 46** — l'AZK compte chaque heure documentée UNE fois : Ist 47,5 = 7,5 (Einsatz) + 24 (Krank) + 16 (Urlaub), même non payées ; Abbau = Soll − Ist exact aux deux réglages (80 → +32,5 ; 90 → +42,5) ; solde négatif SIGNALÉ (« Unterdeckung »), jamais maquillé ; le journal AZK motive chaque mouvement. **TEST 47 (n227)** — le compte ne bouge QUE sur des mois portant un fait humain : les Feiertage auto-générés ne « tiennent » pas un mois à eux seuls (−192 h fantômes purgées, mesuré 0 après correctif au même volume) ; Aufbau 7,5 = 47,5−40 exact ; le NEU d'un mois EST le Vormonat du suivant, mesuré aux deux bouts (Dez 7,5 = Aug 7,5) ; régime W46 : l'excédent va au compte OU se paie, jamais les deux (Ist plafonné mesuré) | 2026-08-17 · `index-Ct3T4wQJ.js` | `PARTIAL` |
| IDENTITY | Identité | le même objet/personne reste le même entre modules | **RETEST n°234** — première preuve : la MÊME Schicht (`P-TEST48-ZUSCHLAG` · So 23.08.26 · bloc 2 · jour 6) est suivie par un id déterministe `baustelle-storniert:<maId>:<semaine>:<bloc>:<jour>` de bout en bout — l'écran de la Disposition, la notification émise, la cloche du Mitarbeiter et la purge parlent tous du même objet. Mesuré : deux changements de statut successifs sur cette Schicht laissent **un seul** message (remplacement), et une AUTRE Schicht du même homme (P-TEST17-STORNO, autre jour) garde le sien — les deux ne se confondent jamais. Le ciblage exige les TROIS clés (semaine + bloc + jour) : sans le triplet complet, aucune purge n'agit (`notifIdsFuerSchicht`) ⏎⏎ **n°265, 19.08 — un même homme, un même chiffre sur TROIS surfaces** : sur `T10-BAU-CONFIRM`, l'`ECHTZEIT-ÜBERSICHT` attribue `2` à T14-MA-B et `1` à T14-MA-C ; « Noch bei mir » dit la même chose ; et **la relance de chacun porte le même nombre que son propre « Material übernommen »**. Le défaut cassait précisément cet invariant : le même homme valait `1` dans un message et `3` dans le message d'à côté, **dans la même cloche**. L'identité du destinataire ne se déduit plus d'un nom rapproché par chaîne de caractères mais de l'`empfaengerId` écrit par le magasin à l'Ausgabe (le nom n'est qu'un repli pour les remises anciennes) — et l'id de son message ne dépend QUE de (position × personne), plus de la composition du groupe (le doublon mesuré à 01:27) | 2026-08-19 · `index-B0HKIlEv.js` | `PARTIAL` |
| STATUS | Cohérence d'état | aucun état contradictoire sans transition tracée | **TEST 46 (n226)** — une RÈGLE de paie ne change plus sans transition tracée : toute écriture des écrans de réglage (grille n°104, %-Sätze, Stundensätze, Pausen, Konfig, Zuschlag-Regeln, Feiertage — module ET legacy) passe par `logEreignis` (qui, quand, avant → après, sujet). Preuve différentielle en prod : filtre « absenz » 0 → 2 Einträge sur le même geste. Les 7 surcharges `urlaub:false` ANTÉRIEURES à la trace restent inattribuables — réserve TEST 46 (décision métier) · **RETEST n°234 (17.08)** — le cas le plus net de la campagne : la même Schicht était `AUSFALL · UNBEZAHLT` dans le plan du Mitarbeiter et « Ausfall · **bezahlt** » dans sa cloche, sur le MÊME écran, au même instant. La transition existait pourtant au Verlauf (ancien statut, nouveau statut, personne, date, heure) : ce n'est pas la trace qui manquait, c'est la PROPAGATION vers celui que ça concerne. Corrigé : toute arrivée sur l'un des quatre états d'annulation propage l'état ET son motif ; re-mesuré aux deux bouts, plan et cloche disent le même mot. Reste ouvert le revers (sortie de la famille), en file P1 | 2026-08-17 · `index-6CfVH45m.js` | `PARTIAL` |
| SINGLE_SOURCE | Source unique | un fait calculé a un moteur autoritaire, les consommateurs le lisent | TEST 15 (clause finale) — `entfernungKm` : autorité `lib/geo.js#distanceKm` + carnet `baustellenAdr` ; deux consommateurs lus à l'écran (carte, formulaire Ändern) ; le `dist()` de l'optimisation est un AUTRE fait (Unterkunft↔Unterkunft), pas un doublon · **TEST 27 (n°222)** — « combien de Schichten ce clic va-t-il confirmer ? » avait DEUX moteurs : `offeneVon` pour l'affichage, `offeneVon+selbstAntwortErlaubt` pour l'acte. Ils donnent le même nombre sur toute semaine à venir, et divergent sur une semaine passée. Autorité unique posée : `logic.js#faelligeVon`, lue par l'acte (`hooks.js`) ET par les deux afficheurs (`.cbar`, `GanzeWocheLeiste`) · **TEST 44** — « tarif horaire d'un code pour un MA » : une autorité (`lib/lohn.js#rateFor`+`zusatzFuer`), lue par les DEUX écrans Lohn-Monat (module 165,00 € = legacy 165,00 €, mesurés le même instant) ; deux ÉDITEURS (Stundenlöhne legacy, Konditionen module) écrivent le MÊME store `sd.loehne`/`sd.funktionsZusaetze` — deux portes, un coffre · **TEST 45 (n224)** — « paie des catégories » avait DEUX moteurs (le Nachweis calculait seul, la paie ignorait) : autorité unique posée `lib/lohn.js#kategorienLohn`, lue par nachweisMonat + berechneLohnMonat + legacy ; Lohnarten DATEV dans UNE table exportée (`KATEGORIE_LOHNART`) ; **n225 SOLDÉ le 17.08** : les Verlauf (module maVerlauf/csvVerlauf/PDF, legacy maWochen, Lohnabrechnung PDF) lisent désormais la même autorité via le même pont (`kategorienVerlauf` → `kategorienAusDaten` → `kategorienLohn`) — plus AUCUNE surface de paie ne calcule seule ; `buildGeld` (marge par chantier) documenté comme AUTRE fait au DATA-LINEAGE · **TEST 47 (n227)** — « quels mois meuvent le compte AZK » avait TROIS lecteurs qui refabriquaient chacun SA liste (chaîne : tous les mois à zeilen ; journal : mois à Einsätze seulement ; panneau du mois affiché : toujours) — panneau −192→−224,5 contre journal 0→−32,5 sur le MÊME écran. Autorité unique posée : `nachweisMonat` décide (azk immobile marqué `nichtGefuehrt`), chaîne/journal/panneau/série PDF le LISENT ; le journal parcourt la même fenêtre que la chaîne ; re-mesuré : panneau == journal aux deux mois joués · **n228** — la correction manuelle a UN magasin (`state:nachweis`) avec une entrée ET une sortie (`azkMerkSchreiben`), toutes deux tracées · **TEST 48 (n229)** — « la majoration ÜZ due pour un mois » avait UN moteur (le Nachweis) et AUCUN lecteur côté paie : autorité posée `lib/lohn.js#ueberzeitZuschlagFuer`, lue par `nachweisMonat`, `berechneLohnMonat`, `maVerlauf` et l'écran legacy avec les MÊMES entrées ; mesuré identique aux trois surfaces. Documenté au passage : « heures au-delà du contrat » n'est PAS un fait unique (5 h payables ≠ 45 h créditées au compte) — deux concepts, écrits au DATA-LINEAGE. · **TEST 48 (n230) — SOLDÉ le 17.08** : « le Brutto d'un mois » avait deux moteurs d'ARRONDI, ce qui suffit à faire deux faits d'un seul. Le cas était le plus retors de la campagne : les deux camps lisaient déjà la bonne autorité (`zuschlaegeFuer`) et divergeaient en la RECOMPOSANT. Autorité d'arrondi posée `lib/lohn.js#geldLinie`, lue par `nachweisMonat`, `berechneLohnMonat`, `maVerlauf`, les deux DATEV, les deux CSV, le PDF et les quatre tables par Einsatz ; règle d'écran séparée mais dérivée (`einsatzAnzeigeTotal` : un total affiché est la somme de ce que sa ligne affiche). COROLLAIRE inscrit dans le code : `zuschlaegeFuer` ne doit PAS arrondir — ses euros sont la matière de la ligne, pas une ligne (arrondir là rouvrirait le n°65) | 2026-08-17 · `index-wQqmnooE.js` | `PROVED` |

Un invariant peut être `PARTIAL` pendant la campagne. `DONE` exige une preuve finale ou une RESERVE explicite pour chaque invariant.

## Brèche ouverte — MONEY et SINGLE_SOURCE (TEST 48, clause F, 17.08.2026)

**`MONEY` repasse de `PROVED` à `PARTIAL` : le n°231 est une brèche mesurée, pas une hypothèse.**

Le mois 2026-08 clos porte une photo à **709,29 €**. Une règle changée après
la clôture (SZ 50 % → 100 %) laisse la photo intacte à l'écran — mais les deux
portes d'export du même mois émettent **759,91 €**. Deux chiffres pour le même
mois clos, sortant de la même application le même instant, et **c'est celui
que personne ne contrôle qui part chez le Steuerberater**. Aucun euro n'est
perdu par le calcul ; il l'est par la porte.

**`SINGLE_SOURCE` : « le Brutto d'un mois CLOS » a deux autorités.**
La photo (`modules/abschluss`, figée à la clôture, comparée et affichée) et le
recalcul vivant (`modules/lohn/logic.js` : `csvMonat`, `datevZeilen`,
`csvDatev`, qui ne lisent jamais l'état de clôture). Tant que les règles ne
bougent pas, les deux donnent le même chiffre — **c'est exactement le piège
que le protocole nomme** : ne pas bénir deux moteurs parce que leurs nombres
coïncident aujourd'hui. Le différentiel les a fait diverger de 50,62 € en un
seul geste.

Levée exigée avant `DONE` : une autorité unique lue par les portes d'export,
ou un refus/avertissement explicite à la porte. À rouvrir : TEST 48, TEST 53.

---

## n°231 — LEVÉE DE LA BRÈCHE (17.08.2026, build `index-CO6IyF9m.js`)

**`MONEY` — repassé `PROUVÉ` pour ce chemin.** Aucun euro ne sortait faux : il
sortait **sans son contexte**, ce qui revient au même pour qui le book. Les
quatre portes d'export émettent désormais le montant vivant *accompagné* de la
photo du mois clos et de l'écart chiffré. Mesuré : `Summe` **709.29** avec
`MonatAbschlussBrutto=88.00` et `MonatAbweichung=+621.29` sur la même ligne.
Le montant n'a **pas** été réécrit — nommer n'est pas verrouiller.

**`SINGLE_SOURCE` — levé.** « Le Brutto d'un mois CLOS » avait deux autorités
qui ne se parlaient pas. Elles ne sont pas fusionnées (ce sont deux faits
réels : ce sur quoi on a payé, et ce que disent les règles d'aujourd'hui) —
elles sont **rendues indissociables à la sortie**. La comparaison a une seule
autorité, `abschluss/logic.js#abschlussVermerk`, bâtie sur celle que l'écran
lit déjà (`abweichungZumSchnappschuss`) ; aucune porte ne la recalcule.

**Garde-fou contre la re-divergence** : la règle d'affichage de l'écran fait
foi pour le fichier. L'écart n'est émis que sous `status === "geschlossen"`,
parce que `MonatsAbschluss.jsx` ne rend son bloc que sous
`geschlossen && ab.schnappschuss` — vérifié à l'écran, pas supposé. Un mois
rouvert est **nommé** (`offen;;`) sans être comparé à une photo que
l'application ne présente plus.

**Ce qui reste ouvert sur cet invariant** : le TEST 53 hérite de la charnière
(*ce qui est verrouillé après clôture*), qui n'est pas le même sujet que
*l'effet d'une règle modifiée sur un mois clos* — celui-ci est soldé.

## MONEY — complément du 17.08 (n°232)

Un correctif de **mots** a été mesuré contre cet invariant comme un correctif de
calcul. `src/i18n.auto.js` ne contient que des VALEURS de dictionnaire : aucune
clé, aucun calcul, aucune chaîne source allemande n'a été touchée. Vérifié à
l'écran plutôt que déduit — pendant toute la re-mesure des cinq langues, la
`Somme` du mois est restée **709,29 €**, la photo **88,00 €** et l'écart
**+621,29 €**, identiques au centime au tick n°231.

**Nommer n'est pas déplacer** : c'est le pendant, côté langue, du « nommer
n'est pas verrouiller » établi au n°231. Un mot faux ne coûte pas un euro — il
coûte l'action que l'euro appelait. La phrase disait « compléter » là où
l'application attend « re-clore » : le montant restait juste, et le geste
demandé était le mauvais.

**STATUS** — la même mesure sert cet invariant : le statut du mois (clos /
rouvert / jamais clos) est rendu à l'identique dans les cinq langues et ne
change pas selon la langue de l'écran. Mesuré aux trois états.

---

## 17.08.2026 — TEST 49 · n°233 · MONEY et SINGLE_SOURCE

**SINGLE_SOURCE — le cœur du défaut.** Le fait critique était :
*« une Schicht annulée mais payée gagne-t-elle ses majorations ? »*. Il avait
DEUX autorités qui n'en savaient rien l'une de l'autre :

1. la case `Ausfall (bezahlt): Zuschläge einrechnen` (sidecar `state:lohnkonfig`),
   lue par `lohnEinsatz` seul ;
2. `statusWirkung(...).zuschl`, faux par construction pour un Ausfall bezahlt,
   lu par `lohnVoll` — donc par TOUS les autres.

Les deux ne tombaient pas d'accord, et **les nombres du jour ne le cachaient
pas** : 621,29 € contre 558,00 € sur le même homme, le même mois. La règle de
lignage a été appliquée telle qu'écrite — on n'a pas béni les deux : on a établi
que c'était **le même fait**, et qu'une seule autorité devait nourrir les
consommateurs. C'est désormais `lib/lohn.js#zuschlagPflicht`, alimentée par un
drapeau de module écrit depuis le sidecar (même procédé que `setPausenregel`,
`setDurchfuehrung`, `setBestaetigungsTor`).

**MONEY — aucun euro perdu, inventé, ni compté deux fois.**

- *Pas inventé* : la porte de paie n'a **pas bougé d'un centime** de tout le
  tick — 621,29 € avant le correctif, 621,29 € après. Le correctif change ce que
  les LECTEURS rapportent, jamais ce que le payeur verse.
- *Pas compté deux fois* : les deux chemins qui savent désormais répondre
  (`lohnVoll` par le drapeau, `lohnEinsatz` par sa Konfig) ne peuvent pas se
  cumuler — `lohnEinsatz` ne recalcule que si le moteur n'a rien rendu, et le
  Brutto se recompose toujours en `Grundlohn + majorations retenues`. Un cas de
  banc l'exige explicitement (drapeau ET Konfig d'accord → un seul jeu de
  majorations).
- *Pas perdu* : le différentiel case cochée / décochée vaut exactement le même
  euro aux deux portes (67,51 € au banc ; 63,29 € en production, où les fenêtres
  de nuit diffèrent du gabarit standard).
- *Un euro latent, retrouvé* : l'ancien recalcul de `lohnEinsatz` court-circuitait
  `zuschlaegeErlaubt` — un contrat **« ohne Zuschläge »** touchait des majorations
  dès que la case était cochée sur un Ausfall bezahlt (cahier §6). Personne ne
  l'avait vu parce que le seul chemin qui posait la question était celui qu'on
  contournait.

**TIME — chaque heure garde sa destination.** L'Ausfall bezahlt garde ses 7:30
au compte (`zaehlt:true`), l'unbezahlt les perd entièrement (Einsätze 2 → 1,
−198,29 €). Aucune heure ne change de camp du fait du correctif : seul l'euro
de la majoration était en cause, jamais la durée.

**STATUS — intact, et volontairement.** `statusWirkung` n'a pas été touchée
(Wortlaut 53/54 : « sans modifier les statut de schicht deja existant »). Le
correctif n'ajoute pas d'état et n'en change pas le sens ; il ajoute la seule
chose qui manquait — que la DÉCISION prise sur un état atteigne tous ceux qui
la lisent.

## 17.08.2026 — n°234 REVERS · STATUS et IDENTITY

**STATUS — prouvé aux deux bouts, dans les deux sens.** L'invariant dit qu'un
même objet ne peut pas être *actif ici* et *annulé là* sans transition tracée.
Le n°234 l'a mis en défaut deux fois, et le REVERS ferme la seconde moitié :

- ENTRÉE dans la famille (volet précédent) : le plan disait `unbezahlt`, la
  cloche disait encore `bezahlt` — deux vérités sur un seul objet.
- SORTIE de la famille (ce tick) : le plan disait « la Schicht a de nouveau
  lieu » depuis 40 minutes, la cloche disait encore « findet nicht statt ».

Mesuré ce tick sur `P-TEST48-ZUSCHLAG` (So 23.08.26) : statut ramené à VIDE ⇒
la carte, la cloche (11 → 10) et le plan du Mitarbeiter (`✓ bestätigt`) disent
la même chose **dans la même minute**. Plus aucun écran ne porte l'état
d'avant. La transition est au Verlauf via `schichtStatusSpur`.

**IDENTITY — le retrait vise l'objet, pas la catégorie.** Le même homme portait
DEUX annonces « Baustelle storniert » ; une seule a été retirée, celle de la
Schicht qui a changé. L'autre (P-TEST17-STORNO, autre jour) est intacte. Un
retrait qui aurait balayé la famille entière aurait rendu le même écran « juste »
pour la mauvaise raison — et aurait effacé une annonce encore vraie.

**MONEY / TIME / MATERIAL — hors rayon** : aucun euro, aucune heure, aucun
mouvement de stock dans le chemin `stornoAufgehoben → zurueckziehen`.

| TIME | **n°235 — VIOLÉ, corrigé, RE-MESURÉ À L'ÉCRAN le 18.08** | T14-MA-B, août 2026 : les 25/26/27.08 comptaient DEUX fois — `Krank` dans le Nachweis et le Lohn, `Urlaub consommé` dans le solde. Un jour calendaire a une destination et une seule. Correctif `15048a3` déployé (chunk `index-DaSlNqXL.js`) : `effektiv + verdrängt = gebucht` tient au banc (17 cas) **et en production** — `2 + 3 = 5` aux trois écrans du même droit, et le Reste suit (`24 − 2 = 22`, jamais `24 − 5 = 19`). Un homme sans déclassement ne bouge pas (`12 · 0 · 0 · 12`). Invariant RENDU |
| TIME | **n°235 · volet PROUVÉ au TEST 50** | le même jour ne peut pas être payé par les deux Nachweise : `URLAUB 16 h` au Baustelle et `—` au Büro ; un Büro posé sur un jour d'Urlaub bascule le jour et le NOMME (`Büro STATT URLAUB`), Baustelle 31 → 23 Std. Joué en production, semis retiré |
| MONEY | **n°143 / TEST 50 — TENU** | deux paies pour un même homme sans qu'un euro se croise : DATEV chantier `1000` (0.00 € pour T14-MA-B) et DATEV Büro `1011` (3000.00 €) ; `T4-MA-STORNO` 88,00 € au chantier, 60,00 € au bureau. Aucun total commun n'existe à l'écran ni dans les fichiers |
| IDENTITY | **TEST 50 — TENU** | `3r9br6e` porte le même id et le même nom dans les deux Nachweise, les deux DATEV et les deux PDF ; disjonction vérifiée dans les deux sens (`22zxqsj` absent du DATEV chantier, `qj97n7h` absent du DATEV Büro) |
| MONEY | **n°236 — TENU pendant tout le correctif (18.08)** | la règle neuve retient un GESTE (le mois ne se déclare plus prêt, la ligne nomme qui attend), elle ne déplace pas un euro. Mesuré aux trois états du différentiel A→B→A' sur le chunk `index-FnGe9bZ7.js` : `T4-MA-STORNO 4:00 · 88,00 € · Auszahlung 88,00 €` et `Summe 3 · 19:00 · 88,00 €` **identiques**, témoins `T14-MA-B 0,00 €` et `T14-MA-C 0,00 €` immobiles. Décision explicite : un cas de Klärung porte un Mitarbeiter et un mois, **pas un montant** — en déduire un aurait été inventer une règle |
| STATUS | **n°236 — VIOLÉ, corrigé, RE-MESURÉ (TEST 51)** | le même point de paie était « en discussion » sur l'onglet Klärung et « payable et clôturable » sur l'écran du mois, sans transition tracée entre les deux : deux états contradictoires du même objet, cohabitant en silence. Depuis `0b25208`, l'état du cas gouverne les deux écrans — `Klärung erforderlich` ⇒ `17 OFFEN` + bandeau, `für Lohn freigegeben` ⇒ `16 OFFEN`. Invariant RENDU |
| SINGLE_SOURCE | **n°236 — TENU par construction** | une seule autorité pour « quels cas de ce mois attendent encore » : `lohn/klaerung.js#offeneFaelleImMonat`. Les deux consommateurs (`abschlussPruefung`, `LohnBereich.jsx`) la lisent et **ne refiltrent pas** ; `LohnBereich` partage la queryKey `LOHN_KLAERUNG_QK` de l'onglet Klärung — un seul enregistrement lu, l'écran et la clôture ne peuvent pas se contredire |
| MONEY | **TEST 52 — TENU, traversée complète mesurée (18.08)** | une retenue confirmée déplace un montant d'un livre à l'autre sans en créer ni en perdre : compte carburant `−6,98 € → 0,00 €` (écriture compensatoire `+6,98 €` nommant « mit Lohn 2026-08 verrechnet ») et mois `Brutto 88,00 € · Abzüge −6,98 € · Auszahlung 81,02 €`. `88,00 − 6,98 = 81,02` ✓. Le BRUT ne bouge pas — une retenue n'est pas une baisse de rémunération. Témoins immobiles aux deux écrans (`dorian-hellmann −28,48 €`, `22zxqsj −0,59 €`, `T14-MA-B 0,00 €`, `T14-MA-C 0,00 €`) |
| MONEY | **TEST 52 — le REFUS ne coûte rien, mesuré en contre-épreuve** | un Lohnabzug refusé n'écrit aucun mouvement : compte resté `−6,98 €`, mois resté `88,00 € / Abzüge – / 88,00 €`. C'est ce qui autorise à jouer et rejouer un refus en production sans conséquence monétaire — propriété utilisée pour la re-mesure du n°237 |
| STATUS | **n°237 — VIOLÉ, corrigé, RE-MESURÉ (18.08, chunk `index-CY8XYQjG.js`)** | le même Lohnabzug était `abgelehnt` dans le magasin, `✕ ABGELEHNT` à l'écran du Lohn et « en cours d'examen » dans la cloche du Mitarbeiter — trois lectures, dont une périmée, sans transition tracée vers l'homme. Depuis `75118a3` la cloche reçoit l'issue sous le MÊME id. **Invariant RENDU à l'écran** : sur `dorian-hellmann` / 28,48 €, la promesse « du wirst informiert » devient « Kein Abzug vom Lohn … Die Differenz bleibt offen » — badge **6 → 6**, et sous le filtre `Alle` **0** occurrence de l'ancienne phrase contre **1** de la nouvelle. Les trois lectures disent enfin la même chose |
| MONEY | **n°237 — TENU, contre-épreuve rejouée sur le chunk du correctif** | le refus de 28,48 € n'écrit **aucun** mouvement : compte `dorian-hellmann` **`−28,48 €` avant et après**, Lohn-Monat `Summe 19:00 · 88,00 € · −6,98 € · 81,02 €` **inchangé**, témoins `22zxqsj −0,59 €` et `T4-MA-STORNO 0,00 €` immobiles. Le correctif n237 ne touche que la parole donnée, jamais le livre de comptes — c'est exactement ce qu'on lui demandait |
| IDENTITY | **TEST 52 — trou de données CONSTATÉ, non déclaré défaut** | le compte carburant `22zxqsj` porte un id **orphelin** : absent de `sd.mitarbeiter`, il s'affiche sans nom dans MITARBEITER-KONTEN et **aucune MITARBEITER-ANSICHT ne lit sa cloche**. Une notification qui lui est adressée n'atteint personne. Résidu de campagne antérieure, pas un défaut de code — mais à trancher à la sortie d'usine : un compte d'argent sans porteur identifiable est une anomalie d'identité |
| MONEY | **n°238 — TENU (nommer n'est pas réécrire)** | les trois lignes du DATEV Büro d'août 2026 valent `135,00 / 3 000,00 / 60,00 €` **aux trois états du mois** (ouvert → clos → rouvert), au centime. Le correctif n'ajoute que trois colonnes de contexte ; le chantier reste `88,00 € / −6,98 € / 81,02 €`. Aucun euro perdu, inventé ni compté deux fois | TEST 53, chunk `index-BRufC70E.js` |
| STATUS | **n°238 — VIOLÉ, corrigé, RE-MESURÉ** | le même mois d'août 2026 disait `geschlossen` à quatre portes et **rien du tout** à la cinquième : deux lectures contradictoires du même fait partaient chez le même Steuerberater. Désormais les cinq portes citent le même `abschlussVermerk` | TEST 53 |
| STATUS | **TEST 53 — MENACÉ par le n°239 (OUVERT)** | une Präsenz-Kontrolle d'un mois **clos et payé** passe de `bestaetigt` à `offen` sans motif ni contrôle de profil, et l'attestation d'origine (`16.08.2026, 17:17`) est **écrasée** par la nouvelle (`18.08.2026, 02:08`). Un mois clos peut donc changer de fondement sans que rien ne le nomme | RETEST-QUEUE P0 |
| SINGLE_SOURCE | **n°238 — TENU par construction** | une seule autorité pour l'état du mois dans un fichier : `abschlussVermerk`. Prouvé au banc à deux étages — les trois colonnes de queue du DATEV Büro et du DATEV chantier sont assertées **égales** pour le même mois, en-têtes comprises | banc `n238`, KETTE « aval » |
| STATUS | **n°239 — VIOLÉ, corrigé, RE-MESURÉ** | un mois clos et payé ne peut plus changer de fondement sans que quelqu'un le nomme : profil autorisé, motif obligatoire, entrée `korrektur_nachtrag` sous son nom, et l'attestation remplacée conservée dans `details.ersetzt`. Mesuré aux trois états d'août 2026 (ouvert → clos → rouvert) | SZENARIEN § TEST 53 clause 5, chunk `index-8kawEb7z.js` |
| TIME | **n°239 — TENU (nouvelle serrure)** | les heures réelles (`state:ist`) et la présence (`state:anwesen`) d'un mois payé ne se déplacent plus sans motif, sans profil ni trace. C'étaient les deux portes qui portaient l'argent — et les seules à n'avoir jamais écrit une ligne de Verlauf | banc `n239` + écran (`🔴 abwesend` sur `T14-MA-B` : boîte ouverte, annulée, aucun état changé) |
| MONEY | **n°239 — TENU (une serrure ne déplace pas un euro)** | `Summe 19:00 · 88,00 € · −6,98 € · 81,02 €` identique aux trois états du mois ; la photo de clôture reste `3 / 19:00 / 88,00 €` et dit `✓ Unverändert seit dem Abschluss` | TEST 53 clause 5 |
| MONEY | **n°240 — VIOLÉ, corrigé, RE-MESURÉ** | la clôture ne figeait que le BRUT. Un euro RETENU après la clôture bougeait le versé sans que rien ne le nomme : l'écran disait `✓ Unverändert seit dem Abschluss` et les cinq portes d'export écrivaient `MonatAbweichung 0.00`. Le versé est désormais figé, comparé et nommé — à l'écran (`81,02 € → 121,02 € (+40,00 €)`) et dans les fichiers (`MonatAbschlussAuszahlung`, `MonatAbweichungAuszahlung`) | banc `n240` 12/12 + écran (chunk `index-B4sXBZmR.js`) |
| SINGLE_SOURCE | **n°240 — TENU (une seule autorité, deux montants)** | l'écart du versé a la MÊME autorité que celui du brut, `abweichungZumSchnappschuss` ; les portes la LISENT. Égalité citée en production : écran `81,02 €` / `+40,00 €` == fichier `81.02` / `+40.00` | `n240-cinq-portes-le-verse.txt` ; banc `n240` KETTE « LA CHARNIÈRE » |
| MONEY | **n°241 — VIOLÉ, corrigé, RE-MESURÉ** | le brut et le versé du même mois partaient sous **un seul nom de fichier**. Les deux fichiers ne différaient que par la ligne `2000;Abzuege …;-6.98` — et dans le dossier du Steuerberater le second effaçait le premier. Un euro n'était ni perdu ni inventé dans l'application : il l'était **à la sortie**, selon l'ordre des clics. Cinq portes, cinq noms distincts, mesurés à l'écran et sur disque | banc `n241` 12/12 + écran (chunk `index-Bwz-hTro.js`) |
| SINGLE_SOURCE | **n°241 — TENU (une seule autorité pour nommer)** | `lohnDateiname` est le point de passage unique, et `porte` y est **obligatoire** : aucune porte ne peut retomber en silence sur le nom d'une autre. Prouvé au banc (`toThrow` sur porte absente/vide/inconnue) et à l'écran (5 noms distincts sur 5 portes jouées) | banc `n241` UNIT « OUBLIER la porte est une ERREUR » |
| MONEY | **n°241 — TENU (renommer ne déplace pas un euro)** | `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` et `16 OFFEN` identiques avant et après ; `VERMERK_SPALTEN` toujours 5 colonnes en queue et les 8 colonnes DATEV d'origine en position 1..8 — l'import positionnel du Steuerberater est intact | `n241-cinq-portes-cinq-noms.txt` |
| MONEY | **TEST 54 — TENU (c'est le LIBÉRÉ qui compte, pas le PROPOSÉ)** | le cumul du mois carburant passe de `6,98 €` à `13,98 €` : exactement `+7,00 €`, le montant **freigegeben**, jamais les `8,62 €` proposés. La Wochen-Tabelle écrit le même `7,00 €`. Un refus n'ajoute pas un centime (`13,98 €` avant et après). Sol de paie d'août intact aux deux issues : `88,00 € · −6,98 € · 81,02 €` | SZENARIEN § TEST 54, chunk `index-Bwz-hTro.js` |
| STATUS | **TEST 54 — TENU (aucune transition muette)** | `eingereicht → angenommen` et `eingereicht → abgelehnt` exigent chacune leur motif. Les deux essais à motif vide laissent le statut **inchangé** (`EINGEREICHT`), toast à l'appui. Une demande décidée n'offre plus ni `✓ Annehmen` ni `✕ Ablehnen` : pas de re-décision par l'écran | TEST 54 (sonde de motif, deux fois) |
| SINGLE_SOURCE | **TEST 54 — TENU** | `betragFreigegeben` est l'unique autorité du coût d'une demande approuvée. Trois consommateurs mesurés, tous à `7,00 €` : cumul `bisher diesen Monat`, colonne `KOSTEN` de la Wochen-Tabelle (`⛽ AUS ANFRAGE`), et `Gesendet:` sur l'écran du Mitarbeiter. Aucun ne lit la proposition | TEST 54, charnière aval citée |
| IDENTITY | **TEST 54 — TENU** | la même demande porte le même Mitarbeiter (`T14-MA-B`), la même Schicht (`P-TEST17-STORNO · Do 20.08.26`) et le même véhicule (`DA-AB 1100`) au dépôt, au Leitstand, dans les quatre cloches et dans la Wochen-Tabelle. La demande `Besonderheit` reste sans Schicht, comme elle a été déposée | TEST 54 |
| MONEY | **TEST 55 — TENU** | Beleg depose a `7,00 €` contre `7,00 €` verses : `belegDifferenz = 0`, **aucune** `bewegung` creee, compte de `T14-MA-B` `0,00 €` avant ET apres ; trois autres comptes immobiles (`−28,48`, `−0,59`, `0,00`) ; brut d'aout `Summe 3 · 19:00 · 88,00 €` inchange | TEST 55 · n°242 | 18.08 04:50, chunk `index-DQj3LORe.js` | TENU |
| IDENTITY | **TEST 55 — TENU** | les TROIS justificatifs restent attaches au meme Beleg, de la meme demande, du meme homme, sur la meme Schicht — et reviennent **octet pour octet** sous leurs trois noms distincts (sha256 compares) : ce n'est pas le premier fichier rendu trois fois | TEST 55 | 18.08 04:25 | TENU |
| SINGLE_SOURCE | **TEST 55 — TENU APRES CORRECTIF (n°242)** | `ocrLuecken` devient l'unique autorite de « ce que l'OCR n'a pas su trancher », lue par les DEUX ecrans. Avant, la meme question avait deux reponses selon l'ecran : une phrase cote Mitarbeiter, le silence cote Prüfung — et c'est la Prüfung qui decide du montant paye | TEST 55 · n°242 | 18.08 04:44 | TENU |
| STATUS | **TEST 55 — TENU** | `angenommen · beleg fehlt → beleg_erhalten` : une seule transition, declenchee par le seul geste `Beleg senden` ; la relance « Tankbeleg fehlt » est retiree par le depot lui-meme (§11.1), pas laissee a la charge du Mitarbeiter | TEST 55 | 18.08 04:25 | TENU |
| STATUS | **n°243 — TENU, et c'est l'objet même du correctif (18.08)** | « le même objet ne peut pas être actif ici et annulé là sans transition tracée ». Le plan du Mitarbeiter disait `NICHT BESTÄTIGT · offen` pendant que la Tank-Anfrage disait `Keine anstehende Schicht gefunden` : deux écrans, deux vérités sur le **même** objet, et celui qui décidait de l'argent ne connaissait pas l'état. Les deux disent désormais la même chose — `⛔ NICHT BESTÄTIGT` d'un côté, `NICHT BESTÄTIGT · offen` de l'autre. Aucune transition n'a été écrite par ce tick : le seul geste mutant tenté a été **refusé par la règle** |
| MONEY | **n°243 — TENU par abstention (18.08)** | aucun euro déplacé : toutes les mesures sont des lectures, et la demande refusée n'a créé aucune `anfrage`, donc aucun `betragVorschlag` et aucune `bewegung`. Le banc le prouve aux deux bouts (`⑫` : `uebersicht.anfragen` reste vide après le refus ; `⑪` : la confirmée entre avec son `schichtId`). **Sol non re-mesuré à l'écran** — navigateur figé, inscrit en RETEST-QUEUE |
| STATUS | **TEST 56 — TENU, prouvé aux deux bouts (18.08)** | « le même objet ne peut pas être actif ici et annulé là ». Le statut de confirmation n'est plus déduit d'un `false` ambigu : il est relu à la source (plan du Mitarbeiter) et comparé à ce que la Tank-Anfrage propose, sur **sept** Schichten et **trois** états. Concordance complète : `NICHT BESTÄTIGT · offen` → montrée + `⛔` + refusée (05.08, 06.08, 18.02) ; `STORNIERT` → **absente** (19.08, 15.02, 17.02) ; `✓ bestätigt` → offerte et sélectionnable (20.08, 16.02). **Discriminant le plus dur : `P-TEST17-STORNO` deux jours de suite** — storniert le 19.08 (exclue), bestätigt le 20.08 (offerte). Le même nom, le même homme, la même semaine : seul le statut décide |
| MONEY | **TEST 56 — TENU par abstention (18.08)** | aucun euro déplacé : toutes les mesures sont des lectures, et les deux clics mutants tentés (cartes non confirmées, portes ① et ②) ont été refusés par la règle — aucune `anfrage` créée, donc aucun `betragVorschlag` ni `bewegung`. Sol re-mesuré au centime : `88,00 € · −6,98 € · 81,02 €`, `16 OFFEN`, comptes `−28,48 / −0,59 / 0,00 / 0,00` **identiques au repère** |
| TIME | **n°244 — TENU, et une porte d'entree FERMEE (18.08)** | « chaque heure reelle a la bonne destination et n'est jamais comptee deux fois ». Un Check-in ecrit une **presence**, et la presence est « die Grundlage der LN-Prüfung » (n°95) → LN → paie. Le Check-in acceptait un jour `STORNIERT` : une presence pouvait donc naitre sur une journee que personne ne travaille et entrer dans la chaine qui finit en euros. **Aucune ne l'a fait** — le compte du magasin est vierge sur ce jour (banc ⑯) — mais la porte etait ouverte ; elle est fermee. Sol re-mesure au centime apres correctif : `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`, `16 OFFEN` |
| STATUS | **n°244 — TENU, prouve sur quatre lecteurs du MEME objet (18.08)** | « le meme objet ne peut pas etre actif ici et annule la ». Il l'etait : sur `P-TEST17-STORNO · Mi 19.08.26`, le Plan **refusait**, le Kraftstoff **excluait**, et le Check-in comme le Tausch **offraient**. Apres correctif, les quatre concordent — et le discriminant le plus dur tient : la **meme** Baustelle, storniert le 19.08 (retiree partout) et bestaetigt le 20.08 (offerte partout), deux jours de suite |
| SINGLE_SOURCE | **n°244 — TENU par delegation, pas par recopie (18.08)** | la tentation etait d'ecrire un troisieme filtre de statut dans le module `antraege`. `schichtFindetStatt` **delegue** a `lib/woche.js#niemandVorOrt`, qui portait deja ce nom metier et deja deux clients (materiel, Unterkunft). Un seul endroit repond « quelqu'un va-t-il sur place ? » ; le jour ou la reponse changera, elle changera pour les trois. Le banc l'epingle en recoupement (⑫⑬⑭) : `geplanteSchicht`, `schichtWaehlbar` et `schichtFindetStatt` concordent sur l'annule et divergent **legitimement** sur l'Ausfall bezahlt — trois questions differentes, chacune avec son autorite |
| MONEY | **n°244 — TENU par abstention (18.08)** | aucun euro deplace : toutes les mesures sont des lectures, et le seul differentiel mutant (le `<select>` du Tausch) a ete revide sans rien envoyer — `MEINE TAUSCHANTRÄGE` inchange. Sol et quatre comptes carburant identiques au repere (`−28,48 / −0,59 / 0,00 / 0,00`), 0 erreur console |
| MONEY | **n°247 — TENU, et prouve PAR LE NEGATIF a trois echelles (18.08)** | « aucun euro perdu, invente ou compte deux fois ». Le correctif DEPLACE un euro de colonne ; il ne doit ni en creer ni en detruire. Mesure a l'ecran, avant → apres, sur le meme chunk-couple : **ligne** `P-TEST17-STORNO` — `KRAFTSTOFF 0,00 → 7,00` et `SONSTIGE 7,00 → 0,00`, `KOSTEN 5942,12 €` et `GEWINN −5942,12 €` **immobiles au centime** ; **somme** — `KRAFTSTOFF 0,00 → 13,98` contre `SONSTIGE 2513,98 → 2500,00`, soit **−13,98 exactement**, `KOSTEN 20308,36 €` et `GEWINN −20308,36 €` **strictement inchanges** ; **hors perimetre** — `T12-B 1500,00 €` et `T12-D-APRES 1000,00 €` toujours en SONSTIGE, `P-TEST22 165,00 €` / `P-TEST48 5847,13 €` inchanges, `Pauschal-Umlage 17541,38 €` identique. Aucun double compte n'etait possible : `echterKraftstoff` est **exactement** l'ensemble des Baustellen qui portent une position `kraftstoff_anfrage`, et l'estimation y est deja muette — la colonne remplie etait donc vide par construction. Sol de campagne au repere : `88,00 € · −6,98 € · 81,02 €`, `16 OFFEN`, comptes `−28,48 / −0,59 / 0,00 / 0,00` |
| SINGLE_SOURCE | **n°247 — TENU, et la question de la ligne P2 est REFUTEE (18.08)** | la file craignait deux autorites concurrentes pour « le carburant d'une Baustelle » : l'ESTIMATION du plan (`geld.js#fuelBy`, km OSM × verbrauch × preis) contre le montant LIBERE (`betragFreigegeben`). Mesure : ce ne sont pas deux autorites du meme fait, ce sont **deux faits avec une precedence ECRITE et datee** (25.07) — « combien cela COUTERA-t-il ? » sur un plan, contre « combien a-t-on VERSE ? ». `baustellenBasis` fait taire l'estimation la ou le reel existe (`echterKraftstoff`), et `sammler.js#kostenAusKraftstoff` n'ecrit **que** `betragDerAnfrage` (« le freigegeben … JAMAIS le Vorschlag seul », Wortlaut 19.07). **Rien a unifier — et c'est precisement cette precedence correcte qui cachait le n°247** : la garde vidait la colonne, personne ne venait la remplir. Contre-epreuve gardee au banc (③ bis) : SANS carburant reel, l'estimation reprend la colonne (12,40 €) |
| MONEY | **TEST 58 — TENU aux deux bouts, puis TENU par immobilite (18.08)** | ① la charniere du remboursement, prouvee des DEUX cotes sur `T4-MA-STORNO` : `storno_vorschuss −6,98 €` (14.08 08:31) et `Lohnabzug +6,98 €` (« mit Lohn 2026-08 verrechnet »), solde **`0,00 €`** — l'euro sorti est exactement l'euro revenu, et la regularisation porte son canal. Le meme montant se relit dans `ERLEDIGTE RÜCKZAHLUNGEN` (`6,98 € · FEHLENDES GELD GEBUCHT`) : **une seule fois**, pas deux. ② le Belegverlust du n°248 ne deplace **aucun** euro : compte `0,00 € · Verlauf (2)` avant comme apres, montants de la carte `6,98 / 6,98 / 6,98` immobiles, trois autres comptes intacts. §4.3 l'exige (`erzeugtSchuld:false`) et c'est **mesure a l'ecran**, pas suppose |
| STATUS | **TEST 58 — TENU, et la transition NON faite est dite (18.08)** | reconnaitre une perte ne change PAS la phase de la transaction : `transaktionsPhase` lit `a.status`, que `belegverlustErfassen` ne touche pas. La carte reste donc dans « FREIGEGEBEN — BELEG FEHLT » avec sa ligne de Verlauf, au lieu de disparaitre. **Choix ecrit, pas oubli** : un objet qui s'evapore d'une file apres un acte irreversible est precisement ce que « active ici, annule la » interdit — ici l'objet reste, et son nouvel etat est lisible sur lui |
| SINGLE_SOURCE | **§4.3 — TENU, l'autorite unique est enfin ATTEIGNABLE (18.08)** | la regle du Belegverlust avait deja ete ramenee a un seul exemplaire (Wortlaut 136 : `belegverlustErlaubt` delegue a `belegverlustPruefung`, qui lit la limite dans les reglages et normalise les identifiants). Le n°248 ne cree aucune seconde autorite : l'ecran appelle `belegverlustErfassen`, qui appelle cette meme fonction. **Le defaut n'etait pas une autorite en trop, c'etait l'absence de chemin vers l'autorite** — famille (iii) |

| MONEY | **RETEST P2 / n°249 — TENU par immobilite a l ecran, et TENU au banc sur le cas qui bouge (18.08)** | ① **A l ecran** : les deux nachreichen ont ete joues avec **0,00 € declare** (« seulement une autre photo du meme ticket »). Resultat mesure des deux cotes ET dans le magasin : `belegBetrag 7,00 €` et `ocrBetrag 7,00 €` **immobiles**, `verbuchtDifferenz 0` inchange, **aucune** `bewegung` ecrite, compte `T14-MA-B 0,00 €`, les trois autres comptes au centime (`−28,48 / −0,59 / 0,00`), `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €` et `16 OFFEN` identiques au repere. Une piece jointe de plus n invente pas un euro. ② **Le cas qui BOUGE est prouve au banc, a deux etages** (`n249` ③ et KETTE) : `belegEinreichen 4,00 €` sur `7,00 € gesendet` -> dette `−3,00 €` (Wortlaut : « si la somme du beleg … est inferieur au trajet, cette somme est ajouter a son compte et lui ai reclammer ») ; `belegErgaenzen 3,00 €` -> `korrektur +3,00 €`, solde **0,00 €**, **UNE seule** ecriture `korrektur` (le delta, jamais le montant entier), puis `belegPruefen` tranche sur 7,00 € avec `korrektur 0` : **l euro n est rendu qu une fois sur toute la chaine**. AVANT le correctif, `belegErgaenzen` changeait `belegBetrag` **sans aucun rebooking** — le MA restait debiteur d un euro qu il venait de justifier. ③ **RESERVE** : le sens « la dette diminue » n a PAS ete joue a l ecran — il faudrait un Beleg partiel sur une transaction reelle, et `belegErgaenzen` n a pas d inverse |

## 18.08 · n°251 — MONEY et SINGLE_SOURCE, par le producteur cette fois

**MONEY.** Le n°75 avait prouvé le consommateur (`tagStart`/`tagEnde`, `lib/geld.js`) ;
le n°251 prouve le **producteur**. Banc `n251` ⑥/⑦, sur les vrais modules : une Rechnung
dont le Leistungszeitraum vient de la règle (`isoDay`) **crédite 900,00 €** et laisse
`unmatched = 0` ; avec l'ancienne borne décalée d'un jour, elle crédite **0,00 €** et
tombe dans `unmatched = 1`. Un consommateur corrigé ne peut rien pour un producteur qui
décale : l'invariant se tient aux DEUX bouts ou pas du tout.

**Sol re-mesuré en production après déploiement, identique au centime** :
`Summe 3 · 19:00 · 88,00 € · – · 88,00 € · −6,98 € · 81,02 €`, `16 OFFEN`.
Aucun euro déplacé : le correctif ne réécrit **aucun** enregistrement existant — il change
la valeur par défaut d'un formulaire et le formatage des Zeiträume **à venir**.

**SINGLE_SOURCE.** Un jour de calendrier a désormais **un seul** formatage :
`isoDay` (`lib/dates.js`). Le garde de famille du banc `n251` lit les sources de
`ln/hooks.js`, `ln/components/LnPruefPanel.jsx` et `dateien/components/BaustellenPostfach.jsx`
et refuse tout retour de `toISOString().slice(0,10)` sur une date-jour — la moitié qui
avait manqué à l'audit du 23.07, lequel avait posé la règle sans la faire tenir.

**Ce que l'invariant NE couvre pas encore** : la famille « HEUTE » (~25 sites), ouverte en
`P3` dans RETEST-QUEUE. Tant qu'elle est ouverte, `SINGLE_SOURCE` sur « quel jour
sommes-nous » reste **non prouvé** — dit ici pour ne pas le laisser sous-entendre.

---

## 18.08 · n°252 — SINGLE_SOURCE et TIME

**SINGLE_SOURCE — violé, puis réparé.** Le fait « quel jour sommes-nous » n'avait aucune
autorité : ~30 sites le recalculaient. Rétabli : `heuteIso()` / `heuteMonat()` dans
`lib/dates.js`, l'autorité que `isoDay` portait déjà (n°251). Garde-fou au banc (`n252`
⑥) : `heuteIso()` doit rester égal à `isoDay(new Date())` — si quelqu'un le réécrit dans
son coin, le banc le dit.

**TIME — une heure réelle a une destination correcte.** Le défaut ne créait ni ne
détruisait d'heure, mais il en changeait la **destination** : une saisie de 00:30
tombait la veille, et le 1ᵉʳ du mois à 00:30 dans le mois précédent — c'est-à-dire
potentiellement dans un mois **clos et payé** (§5.2). L'invariant TIME est donc touché
par la voie de la datation, pas du comptage.

**MONEY — non touché, vérifié.** Sol re-mesuré au centime après déploiement :
`88,00 € · – · 88,00 €`, `16 OFFEN`, comptes `−28,48 / −0,59 / 0,00 / 0,00`. Aucun
enregistrement existant n'est réécrit par ce correctif : il change des valeurs par
défaut de formulaire, des bornes écrites À PARTIR DE MAINTENANT et des noms de fichiers.

## 18.08 · n°253 — SINGLE_SOURCE et MONEY

**SINGLE_SOURCE — violé, puis rétabli.** « Jusqu'à quand cette Unterkunft est-elle
engagée » avait deux autorités : la collection `vertraege` (KPI, cloche, deadline de
résiliation) et le champ de fiche `u.vertragsEnde` (loyer, mois de vie, dettes,
Impakt, repérage, Statistiker). Une seule porte désormais : `vertragsZeitraum`, qui
rend aussi **d'où** vient sa réponse. Doublure résiduelle nommée et mise en file :
`legacy/App.jsx` (infobulle). Voir DATA-LINEAGE.

**MONEY — un euro ne se perd pas.** Deux effets mesurés :
1. le loyer legacy continuait de courir après la fin du **contrat** (le terme lu sur
   la fiche pouvait être des mois plus tard) — de l'argent facturé sans engagement ;
2. à l'inverse, `zahlungsStand` **effaçait** les dettes passées dès que le mois du
   regard tombait après la fin du contrat : la dette d'août-septembre disparaissait
   si on la consultait en décembre. Corrigé : chaque mois porte son propre Soll.

Vérifié à l'écran, avant/après, au centime : `MIETE GESAMT 2300,00 €`,
`LEERSTAND 2300,00 €`, et les SOLL des trois maisons sans contrat
(`800,00 €` · `500,00 € ×3` · `1000,00 €`) **inchangés**.
Prouvé au banc dans les deux sens avec `statistik/sammler.js` : `stand.summeOffen`
égale la somme des positions du Statistiker, repli legacy compris (symétrie).

## RETEST P2 après le n°253 — MONEY et SINGLE_SOURCE prouvés À L'ÉCRAN, pas au banc

Le n°253 avait prouvé la symétrie `zahlungsStand` ↔ `sammler.js` **au banc**. La ligne
de revalidation reprochait l'essentiel : le Statistiker n'avait jamais été rouvert.
Fait le 18.08, sur `index-BzHGVGly.js`, en différentiel A→B→A'.

**SINGLE_SOURCE — un fait, une autorité, mesuré des deux côtés.**
Le fait « quels mois une Unterkunft coûte, et combien » a désormais une seule porte.
En A (aucun contrat), amont et aval nomment **le même ensemble de mois** :
`FRIST-NAH → 2026-06, 2026-07, 2026-08` · `LEER-OHNE-BAUSTELLE → 2026-08` ·
`TEILBELEGT → 2026-08`, et les mêmes euros (`3300,00 €` au total).
En B (contrat `2026-06-01 → 2026-07-31`, `1,00 €/Monat`), les deux écrans **bougent
ensemble** : l'amont dit `2,00 € offen — 2026-06, 2026-07`, l'aval rend deux positions
à `1,00 €` et **supprime celle de `2026-08`**. Aucun écran n'a gardé son ancienne
autorité. En A' les deux reviennent ensemble.

**MONEY — aucun euro perdu, inventé ni compté deux fois.**
`Summe KOSTEN 20308,36 € → 18810,36 €` ; `Δ = 1498,00 €` = exactement `1500,00 − 2,00`,
le mouvement de la seule maison touchée. Aucun euro n'a reparu ailleurs :
`T12-D-APRES 1000,00 €`, `T12-A 6,98 €`, `LOHN 253,00 €`, `KRAFTSTOFF 13,98 €`,
`Pauschal-Umlage 17541,38 €` et `Lohn-Monat 88,00 €` immobiles en A, B et A'.
Retour exact en A' : `20308,36 €`.


---

## n°255 — MONEY et STATUS sous un réglage qui bouge

**MONEY — une fenêtre d'alerte ne déplace pas un euro.** C'était l'hypothèse à abattre :
le seuil traverse `verschwendung` et `unterkunftImpakt`, deux fonctions qui manipulent
aussi des montants (`kostenMonat`, `leerKosten`, `je Kopf`). Mesuré en production sur
quatre états successifs — A (règle 60), B (140), B' (140, après correctif), A' (60) :

| grandeur | A | B | B' | A' |
|---|---|---|---|---|
| `MIETE GESAMT / MONAT` | `2300,00 €` | `2300,00 €` | `2300,00 €` | `2300,00 €` |
| `LEERSTAND (BEZAHLT, UNBEWOHNT)` | `2300,00 €` | `2300,00 €` | `2300,00 €` | `2300,00 €` |
| `UNTERBELEGT P-TEST51-TEILBELEGT` | `1000,00 € je Kopf · 750,00 €/Monat für 3 leere Plätze` | idem | idem | idem |
| `KAPAZITÄT GESAMT` | `1/14 · 13 frei` | idem | idem | idem |
| sol `Lohn-Monat` | `Summe 3 · 19:00 · 88,00 €` | — | — | `Summe 3 · 19:00 · 88,00 €` |

Seul le **nombre de lignes d'avertissement** bouge : `FRISTEN (8) → (10) → (8)`.
Au banc, la même chose prouvée en traversant un module voisin réel :
`statistik/sammler.js#kostenAusUnterkunft` rend **le même total** que la fenêtre vaille
60 ou 140 (banc `n255` AVAL ④), et ce total n'est pas zéro — la mesure porte sur quelque
chose.

**STATUS — jamais « abgelaufen » ici et « endet bald » là.** Le risque était réel : trois
fonctions décidaient chacune, dont une avec un seuil différent. Balayé au banc sur
**5 termes × 3 fenêtres** (`n255` AVAL ⑤) : `unterkunftImpakt.abgelaufen` et
`vertragsHinweis.art === "abgelaufen"` s'accordent toujours, et un contrat fini n'est
jamais **aussi** « bientôt fini ». À l'écran, les deux bouts de la charnière disent le
même nombre : panneau `Vertrag endet in 135 Tagen (2026-12-31)` = colonne 🏠
`⚠ Vertrag endet in 135 Tagen`.

**SINGLE_SOURCE — le seuil rejoint les faits qui ont UNE autorité.** Après le montant
(n°100), la période (n°253) et le terme (n°254), c'est **la fenêtre** qui cesse d'avoir
deux voix. Reste nommé, non traité : `unterkunftImpakt#auslaufend` — un résultat que
personne ne lit (ligne `P3`).

### RETEST P2 du 18.08 — le SECOND seuil passe du banc à l'écran

**SINGLE_SOURCE — `warnAuslastung` : prouvé à l'écran, plus seulement au banc.** Le n°255
avait corrigé le seuil de sous-occupation dans le même commit que la fenêtre de contrat,
mais **sans le jouer**. C'est fait : `50 % → 20 % → 25 % → 50 %`, et les deux
consommateurs (`auslastungsScore#stufe` dans `💡 OPTIMIERUNG`, `verschwendung` dans
`⚠ KOSTET FÜR NICHTS`) apparaissent et disparaissent **ensemble**, aux quatre états.
La borne `25 %` sur une maison à `25 %` ajoute ce qu'un seul nombre ne prouve pas :
**le même opérateur strict des deux côtés**. Un fait, une autorité, une frontière.

**MONEY — régler un seuil d'alerte ne déplace aucun euro (2ᵉ mesure, autre seuil).**
`MIETE GESAMT 2300,00 €` et `LEERSTAND (BEZAHLT, UNBEWOHNT) 2300,00 €` identiques **au
centime** en A (`50 %`), B (`20 %`), B2 (`25 %`) et A' (`50 %`) ; `BIS ZU 1000,00 €/MONAT`
et les trois `ZUSAMMENLEGEN? … spart 1000,00 €/Monat` idem. La ligne qui bouge ne porte
pas d'argent neuf : elle **nomme** une perte déjà comptée ailleurs (`750,00 €/Monat für 3
leere Plätze` est une lecture de `LEERSTAND`, pas une addition).

**STATUS — une maison n'est pas `UNTERBELEGT` ici et `OPTIMAL` là.** C'était exactement le
risque du seuil dupliqué, sur **le même écran, à dix lignes d'écart**. Mesuré éteint aux
quatre réglages ; les 3 `KRITISCH LEER` (branche `koepfe === 0`, avant la comparaison) et
`VERTRAG ENDET … 28 Tagen` restent immobiles — les deux seuils du module sont indépendants.

### Tick n°256 (18.08) — invariants touchés

- **MONEY** — ✅ prouvé. `MIETE GESAMT 2300,00 €` et `LEERSTAND 2300,00 €`
  IDENTIQUES aux quatre états de la fenêtre d'alerte (60 · 27 · 28 · 60).
  Régler une fenêtre de surveillance ne déplace pas un euro : mesuré à l'écran
  et re-prouvé au banc contre le VRAI module voisin (`statistik/sammler.js#
  kostenAusUnterkunft`, n256 AVAL ④).
- **SINGLE_SOURCE** — ✅ resserré. Le fait « une échéance à surveiller » avait
  une autorité (n°253/254) mais `unterkunftImpakt` en tenait une COPIE de
  l'arithmétique, et le KPI lisait une source incomplète. Une seule écriture
  désormais, un seul total (`fristenImBlick`). Voir DATA-LINEAGE.
- **STATUS** — ✅ tenu. Aucune maison ne peut être comptée « bientôt finie » et
  « déjà finie » à la fois : prouvé au banc sur 5 termes × 3 fenêtres
  (n256 AVAL ③), et à l'écran le suffixe rouge « abgelaufen » est resté absent
  aux quatre états.
- **IDENTITY / MATERIAL / TIME** — non touchés par ce tick.

## 18.08 — APRÈS QUATRE MIGRATIONS APPLIQUÉES EN PRODUCTION

Contexte : la base a changé **sous les preuves déjà acquises** (colonne `version`
sur `app_state`, RLS + `revoke … from anon`, enum `rolle` + rattrapage
`profiles.rolle`). Aucune ligne de code applicatif n'a bougé — c'est donc la
seule situation où un invariant peut se rompre **sans commit**. Re-mesuré à
l'écran, en production, après rechargement complet.

- **MONEY** — ✅ tenu, au centime et sur quatre écrans indépendants :
  `MIETE GESAMT / MONAT 2300,00 €`, `LEERSTAND (BEZAHLT, UNBEWOHNT) 2300,00 €`
  (Unterkunft ▸ Übersicht), `Lohn ≈ 256,75 €` (Wochenplan KW 34), et
  `LOHN-GRUNDLAGE AUGUST 2026 · Summe 88,00 €` brutto (Lohn-Monat, 3 Einsätze).
  Aucun euro perdu, inventé ni compté deux fois par le changement de schéma.
- **TIME** — ✅ tenu. `✓ 2/3 bestätigt · 22:30 h` et `30:00 h geplant`
  (Wochenplan) inchangés ; Lohn-Monat `NETTO H 19:00` = `15:00` + `0:00` + `4:00`,
  la somme des trois lignes rendues. Chaque heure a gardé sa destination.
- **SINGLE_SOURCE** — ✅ non régressé. Le fait « une échéance à surveiller »
  (autorité posée aux n°253/254/256) traverse la migration intact : le
  différentiel `60 → 27 → 60` rejoué **à travers la table** rend au KPI et au
  panneau la même frontière et le même `≤` inclusif.
- **STATUS** — ✅ tenu. Aucun objet ne s'est mis à dire deux choses : la ligne
  `VERTRAG ENDET · P-TEST51-FRIST-NAH … 28 Tagen (2026-09-15)` disparaît et
  revient **avec** son KPI, jamais l'un sans l'autre.
- **IDENTITY** — ✅ tenu, et c'est l'invariant que la migration ④ menaçait le
  plus : `profiles.rolle` a été réécrite côté serveur. `Mein Konto ▸ TEAM & ROLLEN`
  rend le compte `wilfried_r@yahoo.fr (du)` avec ses **14 profils**, sans
  « Unbekannte Rolle ». L'app cliente ne lit d'ailleurs jamais `rolle` (seulement
  `role`/`drole`/`droles`/`aktiv`, `AuthGate.jsx` l. 133/149) — l'identité vue par
  les écrans n'a pas de second visage.
- **MATERIAL** — non touché par ce tick (c'est l'objet du TEST 59, à venir).

## 18.08 16:44 — APRÈS LA MIGRATION QUI FERME LA PAIE

La 5ème migration (`app_state_lohn_rollen`) est passée. Un droit de lecture qui
se resserre peut faire disparaître de l'argent d'un écran **sans une seule
erreur** : le repli du client est `[]`, silencieux par conception. D'où la
re-mesure, après rechargement complet, sur des écrans indépendants.

- **MONEY** — ✅ tenu, au centime. `Lohn-Monat août Summe 88,00 € · −6,98 € ·
  81,02 €` (identique avant/après, et re-constaté une 2ᵉ fois après l'aller-retour
  d'écriture) · `Nachweis T4-MA-STORNO Lohnkosten-Gesamt 165,00 €` ·
  `Büro-Ventilation 3000,00 € (FIX) / 60,00 € / 135,00 €` · `MIETE 2300,00 €` ·
  `LEERSTAND 2300,00 €` · `Wochenplan Lohn ≈ 256,75 €` · `Zahlen-Cockpit LOHN
  660,00 € · VERWALTUNG 3108,00 € · GEWINN −3768,00 €`. Aucun euro perdu ni
  inventé par le changement de droits.
- **TIME** — ✅ tenu. `19:00` netto au Lohn-Monat (`15:00` + `0:00` + `4:00`),
  `✓ 2/3 bestätigt · 22:30 h` et `30:00 h geplant` au Wochenplan, `AZK Ist 7,5 /
  Soll 80 / NEU −72,5` au Nachweis : chaque heure a gardé sa destination.
  L'heure de sonde (`1 h`, Büro, P-*) n'a **pas** été payée — Ventilation `4+1`
  avec `60,00 €` inchangé, puisque seules les heures validées comptent — puis
  elle a été retirée.
- **SINGLE_SOURCE** — ✅ tenu, et éprouvé par le bon côté : `Lohn ≈ 256,75 €`
  s'affiche sur un écran **qui n'est pas la paie** (Wochenplan) en lisant une clé
  **désormais fermée** (`state:lohnkonfig`). Une seule autorité, deux écrans, et
  la fermeture n'a pas coupé le fil.
- **STATUS** — ✅ tenu. La ligne P-* écrite est passée `Validieren` (non validée)
  et n'a jamais compté ailleurs comme validée ; à sa suppression, aucun résidu
  dans la Ventilation.
- **IDENTITY** — ✅ tenu. Le compte reste `administrator` (14 profils rendus) ;
  c'est `jwt_rolle()` — et non `user_roles`, absent du jeton courant — qui porte
  l'autorisation, sans que l'app change de visage.
- **MATERIAL** — non touché (écran Material relu pour non-régression :
  `1 Positionen · KW 34`, `MATERIAL-AUSGANG ANNULLIERT (3)`).

## RETEST n°258 — MATERIAL, prouve par un mouvement reel puis rendu (18.08 22:23)

- **MATERIAL** — ✅ **tenu aux TROIS etats d'un differentiel joue en production**,
  et pas seulement lu au repos. `stock0 + sorties − retours` recompte a chaque fois
  sur `P-TEST40-Kegel` (`Gesamt 10`) :
  - **A** (etat trouve) : `4 im Lager + 6 draussen = 10` ; `Bestand & Radar`
    `25 · 6 · 0 · 600,00 €`, ligne `10 | 6 | – | 4 | 3` ;
  - **B** (une Uebergabe `depot` de 1 piece, vraiment en attente) :
    `3 im Lager + 7 draussen = 10` — la piece a change d'etat, **pas de nombre** ;
    `MENGE DRAUSSEN 6 → 7`, `ECHTZEIT (29) → (30)` ;
  - **A′** (storno par la ligne du Journal, motif obligatoire) :
    `4 im Lager + 6 draussen = 10`, temoins rendus **au centime**
    (`25 · 6 · 0 · 600,00 €`, `10 | 6 | – | 4 | 3`, KPI `1 · 1 · 6 · 0`).
  **Aucune piece inventee, aucune perdue** : le storno ecrit sa Rueckbuchung
  compensatoire (`22:21`, sous le nom de l'operateur, avec son motif) au lieu
  d'effacer le mouvement d'origine, qui reste au Journal marque `STORNIERT`.
- **STATUS** — ✅ tenu, et c'est le fond du n°258 : une Uebergabe se ferme de
  QUATRE facons (`empfangBestaetigt`, `annahme`, `storniert`, `fehlgeschlagen`) et
  l'ecran ne peut plus dire « en attente » de trois d'entre elles. Verifie dans les
  deux sens : ce qui est clos ne dit plus `Ausgabe in Prüfung`, ce qui est
  **vraiment** ouvert le dit encore.
- **SINGLE_SOURCE** — ✅ tenu : `materialPlanStatus` est l'unique autorite du
  statut d'une position, et **trois ecrans** l'ont dite identique au meme instant
  (Einsatztabelle du module, apercu temps reel, Kasten du Wochenplan). La surcharge
  manuelle reste vide (`select value=""`) — elle ne masque rien.
- **MONEY / TIME / IDENTITY** — non touches par ce tick (aucune ecriture hors du
  magasin materiel ; l'operateur des deux mouvements est `wilfried_r@yahoo.fr`,
  ecrit par le produit).

### Tick n°259 (18.08 22:33→23:00)

- **STATUS** — invariant SERVI par ce tick : « le même objet ne peut pas être
  actif ici et annulé là sans transition tracée ». Le 19.08.26 était `Storniert`
  au volet LN et aux Ereignisse, et ordinairement planifié au volet Material du
  MÊME dossier. Les trois volets disent désormais le même mot du même jour.
- **MATERIAL** — `stock0 + entrées − sorties + retours` intact : le tick n'a
  produit **aucun** mouvement QR. Le semis `P-*` était une position de PLAN
  (`b.mat`), effacée par la croix de sa propre ligne ; témoins de stock relus
  après restauration : `T12-A` et `T12-C` inchangés, `📦 3 Positionen`.
- **MONEY / TIME / IDENTITY** — non touchés (aucune écriture hors du plan
  matériel de deux Kästen de test, rendue dans le même tick). Une arête vers
  l'argent a été **nommée sans être touchée** : `projekte/logic.js` l. 175
  (ligne `P1` de la file).

### MONEY / MATERIAL — n°260 (18.08) : l'argent qu'on ne facture PAS

- **MONEY** : la seule chose qu'un `Ausfallschicht` doit au client est l'Ausfall
  lui-même (n°108). Le matériel d'un jour où personne n'est venu n'est **pas** un
  euro à facturer — il l'était : `4 Stück` de `P-N260-KABEL` sont partis en
  `Nachtrag N-001` avec son PDF client. Après correctif : candidat matériel
  absent, candidat `AUSFALLSCHICHT (BEZAHLT)` **conservé** — rien de dû n'a été
  perdu, rien d'indu n'est proposé. **Tenu.**
- **MATERIAL** : aucun mouvement de stock n'a été créé par ce tick (positions de
  PLAN seulement, article hors inventaire → `nicht im Bestand`) ; `Bestand & Radar`
  n'a pas été touché. **Tenu.**
- **TIME** : les heures n'ont jamais bougé du fait du correctif — `7.5 h` avec le
  jour Ausfall, `15.0 h` sans, dans les deux versions du code. **Tenu.**
- **SINGLE_SOURCE** : la question « du matériel sort-il ce jour-là ? » n'a plus
  qu'une autorité, `keinMaterialAusgang` ; le cinquième lecteur cesse d'en avoir
  une seconde définition, plus courte, dans un module qui facture.

## n°261 — MATERIAL et IDENTITY, mesurés dans le même geste (19.08)

- **MATERIAL** : `stock0 + entrées − sorties + retours = stock1`, tenu à chaque
  état de l'article jetable — `5 = 2 im Lager + 3 draußen` (deux remises), puis
  `5 im Lager + 0 draußen` après storno de position ; deux
  `STORNO-RÜCKBUCHUNG` (`2` + `1`) pour trois pièces sorties. Témoins immobiles
  du n°258 : `P-TEST40-Kegel · 6 draußen`, KPI `1 · 1 · 6 · 0`, `ECHTZEIT (29)`.
- **IDENTITY** : mesuré et **NON tenu** sur l'aperçu — deux porteurs
  (`Bertil Bornemann 2`, `Chris Tekoh 1`) sur la même Baustelle rendent UNE
  ligne au nom du dernier (`3 · Chris Tekoh`). La commande, elle, les touche
  tous les deux. Le n°261 rend cette portée VISIBLE avant le geste ; nommer
  chaque porteur dans l'APERÇU reste ouvert (candidat `n°262`, file `P3`).
- **SINGLE_SOURCE** : la question « quelles remises ce storno ferme-t-il ? » a
  désormais une seule autorité (`stornoReichweite`), lue par l'annonce ET par
  l'exécution — auparavant elle n'existait que dans la boucle, après le oui.

## MATERIAL — 19.08 01:23→01:27 : la conservation tient quand le DÉFECTUEUX entre en jeu

`stock0 + entrées − sorties + retours = stock1`, décliné ici en `gesamt = draußen + defekt + verfügbar`
sur `P-TEST40-Kegel`, mesuré à `Material ▸ Bestand & Radar` en production (`index-BMIaj4gX.js`) :

| état | geste | GESAMT | DRAUSSEN | DEFEKT | VERFÜGBAR | somme |
|---|---|---|---|---|---|---|
| A | — | 10 | 6 | – (0) | 4 | **10** ✓ |
| B | 1 rendue `defekt` | 10 | 5 | 1 | 4 | **10** ✓ |
| C | 1 rendue `einsatzbereit` | 10 | 4 | 1 | 5 | **10** ✓ |
| A′ | 2 suppressions auditées | 10 | 6 | – (0) | 4 | **10** ✓ |

Ce que cette table ajoute à l'invariant : le `defekt` n'est pas un simple libellé, c'est un **troisième
seau**. Une pièce cassée quitte `draußen` sans entrer dans `verfügbar` — sinon la somme ferait 11 à
l'état B. Aucun euro, aucune pièce inventée ni perdue sur les quatre états.

⚠ Le même fait, lu par un AUTRE écran, ne conservait PAS : l'`ECHTZEIT-ÜBERSICHT` affichait à l'état B
`4 … DEFEKT` (4 pièces saines nommées cassées, la cassée absente) — défaut `n°263`.
L'invariant était tenu par l'autorité (`artikelStand`) ; c'est un consommateur qui le trahissait.

✅ **19.08 02:00 — LE CONSOMMATEUR CONSERVE À SON TOUR** (correctif `n°263`, chunk `index-43JwmQQ0.js`).
La ligne LAGER de l'aperçu s'est dédoublée : une ligne pour le disponible, une ligne pour la casse,
chacune portant SA quantité. La somme des lignes de l'article y vaut désormais le `Bestand` à chaque
état — c'est le même invariant, mais mesuré **sur l'écran qui le trahissait** :

| état | lignes de l'`ECHTZEIT-ÜBERSICHT` (Lager + Lager + draußen) | somme |
|---|---|---|
| A | `4 zurück im Lager` + — + `6 zugewiesen` | **10** ✓ |
| B | `4 zurück im Lager` + **`1 defekt`** + `5 zugewiesen` | **10** ✓ |
| C | `5 zurück im Lager` + **`1 defekt`** + `4 zugewiesen` | **10** ✓ |
| A′ | `4 zurück im Lager` + — + `6 zugewiesen` | **10** ✓ |

Avant le correctif la somme de l'état B faisait **9** : la pièce cassée n'était comptée nulle part,
et les 4 saines portaient son nom. Le banc `n263 ④` fige cette conservation aux trois états.

## 19.08.2026 — n°264 · IDENTITY et MATERIAL, sur la répartition par porteur

**IDENTITY — un même homme, un même nombre, d'un module à l'autre.** Mesuré sur
`FINALTEST Funkgerät · T12-B` avec DEUX porteurs (`2 · Bertil Bornemann`, `1 · Chris Tekoh`) :
l'`ECHTZEIT-ÜBERSICHT` rendait **une** ligne, `3 · Chris Tekoh` — le total des deux au nom du
dernier servi. Bertil, qui en portait la majorité, n'était nommé sur aucun écran de suivi.
Après correctif, deux lignes, chacune avec SA quantité et SON dernier mouvement. Charnière
prouvée à l'autre bout sur `Alex Nguefack` : `NOCH BEI MIR` dit `6 · T12-C · seit 14.08.2026,
09:23`, l'aperçu dit `6 · Alex Nguefack · T12-C · 14.08.2026` — même nombre, même chantier,
même date.

**MATERIAL — la répartition ne crée ni ne perd rien.** `bestand 5` de bout en bout :

| état | lignes de l'article | somme |
|---|---|---|
| A | `5 im Lager` | **5** ✓ |
| B | `2 im Lager` + `1 Chris Tekoh` + `2 Bertil Bornemann` | **5** ✓ |
| A′ (sol rendu) | `5 zurück im Lager` | **5** ✓ |

Les KPI du suivi le confirment de leur côté : `6 → 9 → 6` pièces dehors, `1 → 2 → 1`
Baustellen, `1 → 2 → 1` articles — la position est répartie, jamais dupliquée. Le banc
`n264 ④/⑦/⑨/⑩/⑭` fige la conservation, y compris quand l'histoire porte des mouvements
annulés (qui, eux, ne sont chez personne).

---

## `n°266` — STATUS : UN OBJET NE PEUT PAS ÊTRE RENTRÉ ICI ET DEHORS LÀ

L invariant **STATUS** dit qu un même objet ne peut pas être actif ici et annulé là
sans transition tracée. Le `n°266` en est la violation la plus nue rencontrée
jusqu ici : la position `FINALTEST Funkgerät · T10-BAU-CONFIRM` était **rentrée**
dans le module Material (`ÜBERFÄLLIG 0`, sortie de `RÜCKGABEN OFFEN`) et
**dehors** dans les trois cloches, qui affirmaient « Einsatz beendet, Material
noch draußen » — pendant 16 à 34 minutes, et sans limite : rien, dans
l ancienne architecture, ne les aurait jamais retirées.

**Ce qui rétablit l invariant** : la survie d une notification de relance est
désormais décidée par la MÊME autorité que son émission. Tant que le producteur
la rééméttrait, elle vit ; sinon elle part. Il n y a plus deux vérités possibles
sur le même fait, donc plus de divergence à surveiller.

**Ce que cela ne couvre PAS encore, et qui reste dû** : les trois autres
familles de relances (`tankbeleg_mahnung`, `fz_tuev`, `au_fehlt`) portent le
même correctif mais n ont **aucune preuve écran** de leur sortie — l invariant
STATUS n est donc rétabli *à l écran* que pour la famille matériel.
`RETEST-QUEUE`, ligne `P1` du `n°266`.

**MISE À JOUR 19.08 04:36 — la famille matériel est rétablie sur ses TROIS
destinataires** : Dispo `78→77`, T14-MA-B `13→12`, **T14-MA-C `7→6`** (`0×`
relance, `0×` « noch draußen » sous filtre `Alle`, groupes dépliés). Plus une
seule cloche ne dit « dehors » sur un objet que le module Material dit rentré.

**MAIS L INVARIANT STATUS EST VIOLÉ UNE PORTE PLUS LOIN, ET C EST NEUF**
(mesuré en fermant cette même cloche, 19.08 04:38) : l avis `Material
übernommen` de T14-MA-C affirme une obligation (« bitte Rückgabe im Blick
behalten », comptée dans `ZU ERLEDIGEN`) sur **deux** Ausgaben que le `MEIN
VERLAUF` du même homme marque `⊘ storniert`, et alors que son `NOCH BEI MIR`
affiche `0`. Même objet, **annulé ici, ouvert là**, sans transition tracée —
exactement la forme de l invariant, mais chez un producteur d ÉVÉNEMENT
(`bewegungBuchen`) que le balayage du `n°266`, limité aux sentinelles, ne
pouvait pas atteindre. `RETEST-QUEUE`, nouvelle ligne `P2`. **Tant qu elle est
ouverte, STATUS n est pas prouvé pour le module Material** : il l est pour les
relances, pas pour les avis de remise.

**Contre-épreuve tenue au banc (`n266 ⑦`, ⑫, ⑭)** : le rétablissement ne se paie
pas en messages perdus — une relance encore due reste (⑫ : la position Kegel
survit au retour du Funkgerät), une notification d une AUTRE famille reste (⑭),
et une notification de la MÊME famille écrite par un autre chemin (id non
déterministe) reste aussi (⑦).

---

## MONEY · STATUS — sentinelle ① `KraftstoffWaechter` (19.08, `index-BnEeSyBk.js`)

**MONEY — TENU, et prouvé par un différentiel, pas par une capture unique.** Le
justificatif d'une avance de **5,00 €** est déposé par le chemin de l'app avec
le montant EXACT du versement. Rien ne bouge : `MEIN KRAFTSTOFF-KONTO` du
Mitarbeiter reste `0,00 €` avant comme après ; les quatre comptes carburant du
Leitstand sont identiques au centime (`dorian-hellmann −28,48 €` ·
`22zxqsj −0,59 €` · `T14-MA-B 0,00 €` · `T4-MA-STORNO 0,00 €`) ; l'enregistrement
porte `verbuchtDifferenz: 0` ; **aucune** notification `tankbeleg_differenz`
n'est émise (les deux en base appartiennent à `22zxqsj`, −0,12 € et −0,17 €, et
sont antérieures). Un euro justifié à son montant exact ne crée ni dette ni
crédit — c'est bien ce que fait l'application.

**MONEY — UNE OMBRE, NOMMÉE : la totalisation du mois, elle, oublie l'euro
versé.** `bisher diesen Monat` passe de `15,98 €` à `10,98 €` au moment où le
Beleg arrive, parce que `LeitstandAnfragen.jsx` l. 256 ne compte que les
Anfragen restées `angenommen`. Aucun euro n'est perdu **en base** — l'écriture
est intacte, c'est la lecture qui rétrécit sa population — mais la surface qui
annonce la dépense du mois (et l'`hochgerechnet` qui s'en déduit) sous-estime
d'autant. **Tant que la ligne `P1` de la file est ouverte, MONEY est prouvé pour
le mouvement, pas pour le TOTAL du mois carburant.**

**STATUS — TENU pour la famille des relances carburant.** Le justificatif arrivé
fait tomber `ks-beleg-mahnung:P-N266K-BELEG-1:3` et **rien d'autre** : la sœur
`…-BELEG-2:3`, même préfixe et même typ, survit à la même passe de ménage
(`INFOS` `2× → 1×`, cloche `39 → 37`). Le même objet n'est donc jamais « rentré
ici et encore réclamé là ». Et le second passage complet ne retire ni n'ajoute
rien — `state:notifv2` reste à la version **768** : le ménage n'écrit pas quand
il n'y a rien d'obsolète.

**STATUS — TENU pour la famille des relances TÜV (sentinelle ②, 19.08).** Une
échéance ne peut pas être « périmée » dans la cloche et « en ordre » à l'écran.
Les CINQ surfaces branchées sur `fahrzeug.tuevBis` ont dit la même chose à
chaque état : cloche `dispo:fuhrpark`, cloche `dispo:chefin`, KPI `⚠ TÜV fällig`,
panneau `TÜV FÄLLIG / DEMNÄCHST`, colonne `ERINNERUNG` de `ALLE TÜV-TERMINE`.
`A` → `12 / 29 / 4 / (4) / ABGELAUFEN` ; `B` → `9 / 26 / 3 / (3) / ✓ IN ORDNUNG` ;
`A′` → `12 / 29 / 4 / (4) / ABGELAUFEN`. Aucune transition n'a été partielle.

**IDENTITY — TENU pour la même famille.** Le ménage a retiré les trois messages
**du véhicule réparé** et aucun autre, alors que les neuf survivants portent le
**même préfixe `fz-tuev:` et le même typ `fz_tuev`** : `FINALTEST-FZ-02` = 0
occurrence dans les panneaux, `DA-AB 2070` / `DA-AB 4100` / `DA-ERB 550` = 3
messages chacun, avant comme après. Le second passage complet ne retire ni
n'ajoute rien (deux rechargements → 9 puis 9) : le ménage n'écrit pas quand il
n'y a rien d'obsolète.

**MONEY / TIME / MATERIAL — NON TOUCHÉS, et vérifiés comme tels.** Le geste ne
change qu'un champ de date. Les 17 notifications non-TÜV de la chefin sont
restées intactes aux trois états (29 − 12 = 17 ; 26 − 9 = 17), y compris les six
`Kraftstoff-Freigabe` qui portent des euros.

---

## RETEST `P1` l. 93 ③ — `AbwesenheitWaechter` : l'AU fournie (19.08, `index-BnEeSyBk.js`)

**MONEY — TENU, au centime, et mesuré trois fois.** `Lohn-Monat ▸ LOHN-GRUNDLAGE
AUGUST 2026` : `T4-MA-STORNO · 1 Einsatz · 4:00 · 88,00 € · – · 88,00 €` et
`Summe 3 · 19:00 · 88,00 € · – · 88,00 €` — **avant** le semis (relevé du 18.08),
**avec** deux Krankmeldungen `genehmigt` rétrodatées en place, et **après**
l'effacement du semis. Deux arrêts maladie approuvés et une AU déposée n'ont
déplacé aucun euro : c'est exactement la règle voulue (« erinnert wird … nichts
wird blockiert und nichts einbehalten »), et elle est vérifiée, pas supposée.

**STATUS — TENU sur trois boîtes à la fois.** Un même dossier ne peut pas être
« sans pièce » chez le Lohn et « réglé » chez la Verwaltung. Aux trois états
mesurés (sol → entrée → sortie), les trois cloches disent la même chose au même
instant : `22 / 10 / 37` → `24 / 12 / 39` → `23 / 11 / 38` → `22 / 10 / 37`. Le
delta est **identique à l'unité** sur chaque adresse, parce que l'id porte le
rôle et que le ménage les traverse tous.

**IDENTITY — TENU pour la même famille, et sur trois adresses.** Le ménage a
retiré les trois messages **du dossier qui a reçu sa pièce** et aucun autre,
alors que les trois survivants portent le **même préfixe `au-fehlt:`, le même typ
`au_fehlt`, le même étage `14` et le même Mitarbeiter** : `2026-08-01 –
2026-08-02` = 0 occurrence dans les trois panneaux, `2026-08-04 – 2026-08-05` = 1
occurrence dans chacun. Le second passage complet ne retire ni n'ajoute rien
(deux rechargements → 79 puis 79, `state:notifv2` figée à `v775`).

**SINGLE_SOURCE — TENU.** Une seule autorité décide « qui est en retard d'AU » :
`krankOhneAU`, lue par la sentinelle (pour émettre **et** pour composer le
`soll`) **et** par l'écran `AuFehlt` (pour lister). Les deux surfaces bougent
ensemble et dans le même rendu : `(1) → (3)` en même temps que `77 → 81`,
`(3) → (2)` en même temps que `81 → 79`. Aucun second calcul concurrent du même
fait n'a été trouvé.

**TIME / MATERIAL — NON TOUCHÉS, et vérifiés comme tels.** `Lohn-Monat` affiche
les mêmes `19:00` de netto-heures aux trois états ; aucune Schicht n'existe sur
les périodes semées, et le témoin `T14-MA-B · 25.08–27.08 · 0 Tage ohne AU` est
resté à l'écran, inchangé, du premier au dernier relevé.

## 19.08 · n°267 — MONEY : un euro sorti ne redevient pas invisible

**Invariant touché : MONEY** (aucun euro perdu, inventé ou compté deux fois).
**Non touchés et vérifiés immobiles** : MATERIAL, TIME (Lohn `Summe 3 · 19:00` identique),
IDENTITY, STATUS (les 4 statuts de `state:fuelreq` inchangés).

**Le manque, formulé comme un invariant** : la somme affichée d'un mois de carburant
doit être ≥ ce qui est réellement sorti ce mois-là. Elle valait `6,98 €` pendant que
`13,98 €` avaient quitté la maison — **7,00 € invisibles**, et le défaut EMPIRAIT avec
la discipline : chaque justificatif rentré faisait rétrécir le total.

**MONEY tenu, dans les deux sens** :
- rien d'inventé — le total après correction (`13,98 €`) est la somme exacte des deux
  `betragFreigegeben` engagés (`6,98` + `7,00`), et **pas** `26,72 €` : les deux
  Anfragen refusées n'ont jamais coûté un centime et restent dehors ;
- rien de déplacé — `state:fuelreq` est resté à la **version 71** du début à la fin du
  tick ; les comptes Mitarbeiter (`−28,48 / −0,59 / 0,00 / 0,00`) et la paie
  (`88,00 € · −6,98 € · 81,02 €`) sont identiques au centime avant et après.

**SINGLE_SOURCE renforcé** : la prévision ne définit plus « l'argent engagé » pour son
compte ; elle lit `GENEHMIGT_STATUS`, et le banc `n267` ⑦ exige désormais que la
population et `istGenehmigt` rendent le MÊME verdict sur chaque statut connu — y compris
un statut inconnu. Deux règles jumelles ne peuvent plus diverger en silence.

## 19.08 · n°268 — invariants touchés

**STATUS — tenu, et c'est l'invariant du défaut.** Un même objet ne peut pas être
rendu ici et encore dû là-bas. AVANT : `state:material` disait `NOCH BEI MIR (0)`
et `RÜCKGABEN OFFEN (1)` (une seule position, chez un autre homme), pendant que
six hommes portaient 19 avis « bitte Rückgabe im Blick behalten ». APRÈS : la
cloche dit la même chose que le magasin, homme par homme — seul Alex Nguefack,
qui porte réellement 6 pièces, garde des avis.

**MATERIAL — non touché, et VÉRIFIÉ non touché.** `state:material` v98 avant,
v98 après : `stock0 + entrées − sorties + retours` est le même à l'unité. Le
correctif ne bouge aucun objet ; il retire une phrase qui parlait d'objets déjà
revenus. `GESAMT 5` / `GESAMT 10` inchangés à l'écran.

**MONEY — non touché.** Aucun chemin de ce tick ne traverse un montant ; aucune
notification retirée ne portait un euro.

**TIME · IDENTITY — non touchés.** Aucune heure, aucun rattachement de personne
n'est modifié. L'identification des porteurs passe par `traegerAnteile`, la
MÊME autorité que les n°264 et n°265 — aucune nouvelle règle d'identité.

**SINGLE_SOURCE — renforcé.** La clé de l'avis (`uebernommenBasis`) est écrite
en UN endroit et lue par les DEUX bouts : le producteur (`materialRepository`)
et la sentinelle (`MaterialWaechter`). Deux fabriques d'id auraient divergé, et
la divergence est exactement ce qui laisse un avis survivre à son fait. Idem
pour le seuil : `artikelStand().imLager`, l'autorité que le producteur lisait
déjà, décide maintenant aussi de la survie.

### 19.08 07:31 — STATUS : la vérification à l'écran, sur les cinq cloches

L'entrée ci-dessus a été écrite avec le KV pour témoin. **Elle est maintenant
tenue à l'écran, cloche par cloche**, sur le chunk `index-rX2WSb4-.js` :

| destinataire | badge | avis « Material übernommen » | ce que dit le magasin |
|---|---|---|---|
| `T14-MA-B` | **12 → 10** | groupe disparu | ne porte plus rien |
| `T14-MA-C` | **6 → 4** | **0** occurrence | `NOCH BEI MIR (0)` |
| **`Alex Nguefack`** | **12** (8 + 4 INFOS) | **8, lus un par un** | porte **6** `P-TEST40-Kegel` sur `T12-C` |
| `Materialwirtschaft` | **9** | — · `Mindestbestand unterschritten` **0** | `VERFÜGBAR 5 ≥ 3` et `4 ≥ 3` |
| Disposition | **77 → 75** | — · seuils **2 → 0** | idem |

**STATUS est tenu dans les DEUX sens, et c'est le point** : un objet ne peut pas
être « rendu » au magasin et « encore à rendre » dans la cloche (les quatre
premiers) — **mais il ne peut pas non plus être « encore porté » au magasin et
muet dans la cloche** (le cinquième). Un balayage qui n'aurait prouvé que le
premier sens serait indiscernable d'un balayage qui efface tout : le témoin
d'Alex est ce qui sépare « la règle a jugé » de « le ménage a passé ».

**MATERIAL — re-vérifié non touché** : `state:material` **v98** au boot comme à
la fin du tick de fermeture ; `GESAMT 5` / `GESAMT 10` inchangés.
**MONEY · TIME · IDENTITY — non touchés** : le tick de fermeture est en lecture
seule, **une seule écriture** au total (`state:dispoprofiles`, le `drole` courant
du compte — conséquence du changement de profil, aucun fait métier).

### 19.08 07:47 — MONEY · MATERIAL · STATUS · SINGLE_SOURCE : le même fait, lu de deux écrans

Mesuré pendant la garde de bundle de la ligne `P2` l.98 (RETEST en lecture pure,
`index-rX2WSb4-.js`). Une garde de bundle relit ; elle n'est pas obligée de
recouper. Ces deux recoupements s'offraient sur le dossier `P-TEST17-STORNO` et
valent d'être inscrits, parce qu'ils testent l'autorité d'un fait, pas l'aspect
d'un écran :

| fait | écran A (autorité) | écran B (consommateur) | verdict |
|---|---|---|---|
| **l'euro de carburant de la Schicht du 20.08** | `Kraftstoff ▸ Leitstand` : `Vorschlag 8,62 €` / **`Freigegeben 7,00 €`** / `Beleg 7,00 €` | `Baustellen-Postfach ▸ P-TEST17-STORNO ▸ KRAFTSTOFF & TANKBELEGE` : **`7,00 €`** · `54 km` · `4.3 L` · `1 TANKBELEG` (`T14-MA-B · Speyer · 18.08.26`) | **MONEY / SINGLE_SOURCE tenus** — c'est le **libéré** qui voyage, pas le **proposé**. Le dossier de chantier ne recalcule pas l'euro, il le reçoit |
| **les 3 pièces de `P-TEST17-MATERIAL`** | `Material-QR ▸ Echtzeit` : `3 · P-TEST17-STORNO · NICHT IM BESTAND` | `Postfach ▸ MATERIAL` : `Mi 19.08.26 · 3 · Storniert` | **MATERIAL / STATUS tenus** — même quantité, et un objet annulé ici n'est pas actif là |

**MONEY, chiffre pour chiffre, inchangé au repère** : `Summe 3 · 19:00 ·
88,00 € · −6,98 € · 81,02 €` (Lohn automatique) ; comptes MA Kraftstoff
`−28,48 / −0,59 / 0,00 / 0,00` ; `13,98 € bisher diesen Monat` — cette dernière
valeur étant celle **corrigée** par le `n°267`, sa persistance sur le bundle
suivant est la vraie mesure : un correctif d'argent qui ne survit pas au
déploiement suivant n'a rien corrigé.

**Aucun invariant écrit ce tick** : zéro verbe `POST`/`PATCH`/`PUT`/`DELETE` sur
les 872 requêtes `/rest/v1/`. Rien à restaurer, rien à nettoyer.


---

## 19.08.2026 · `n°273` — RECHNUNG ↔ BAUSTELLE (RETEST `P0` l.7)

**MONEY — tenu, et prouvé par l'immobilité.** Le correctif ne devait déplacer
**aucun** euro : il n'ajoute qu'une trace. Mesuré des deux côtés du déploiement,
sur le même chantier et les mêmes factures — `RK-2026-3` → **337,80 €**
(GEWINN 249,80 €), `RK-2026-2` → **2 035,55 €** (GEWINN 1 947,55 €), Kasten vide
→ **0,00 €** (VERLUST −88,00 €). **Identique au cent avant et après.** Témoin
`P-TEST48-ZUSCHLAG` **immobile à 0,00 €** pendant les six mutations du tick.

**SINGLE_SOURCE — établi, et pour la première fois VÉRIFIÉ des deux bouts.**
La ligne de RETEST supposait deux autorités concurrentes ; l'écran dit qu'il n'y
en a qu'une, `week.blocks[bi].rechnr`, lue en règle ① par `lib/geld.js#rnOf`
(« maßgebliche, explizite Zuordnung → greift IMMER ») **et** par
`modules/ln/rechnung.js#rechnungAbgleich` (l.134). Le banc `n273` ⑪ l'écrit en
assertion : `box.betrag === erloesGesamt(...)` — le montant du LN et celui de la
Statistik sont **le même euro**, `337,80 €`. Le sidecar
`state:rechnungzuordnung` n'est **pas** une seconde autorité de l'argent : c'est
l'**audit**. La confusion des deux est ce qui a produit un constat faux.

**IDENTITY — réparé.** Un acte porte désormais le nom de qui l'a fait
(`verlaufAkteur()?.name`), **quelle que soit la porte**, et **seulement** la
facture qu'il a touchée. Avant : une affectation faite à la Statistik était
anonyme, et sa trace périmée se recollait à la facture suivante — mesuré, un
auteur signait un acte qu'il n'avait pas fait sur `2 497,22 €`.

**STATUS — inchangé.** Le drapeau `days[d].re` continue d'être RECALCULÉ par
`reSync` depuis les factures qui couvrent le bloc (`n°93`) ; le `n°273` n'y
touche pas. Vérifié : RE ✓ posé avec la facture, retiré avec elle.

**ÉCRITURES DE CE TICK, ET LEUR NETTOYAGE.** Six mutations réelles sur
`P-TEST17-STORNO` (KW 34) — trois avant le correctif (pose `RK-2026-3`, retrait,
pose `RK-2026-2`) et trois après (pose `RK-2026-3`, bascule `RK-2026-2`,
retrait). **État A restauré et vérifié à l'écran** : Erlös `0,00 €`, Kasten vide,
Postfach « Noch keine Rechnung zugeordnet. », sidecar nettoyé. **Aucun objet
`P-*` créé** — les deux chantiers et les deux factures préexistaient.
⚠ Trace laissée **à dessein** : les six lignes ajoutées au Verlauf
(11:01:31 · 11:02:25 · 11:06:44 · 11:25:10 · 11:26:22 · 11:27:09) sont un
**journal d'audit** — on ne les efface pas, c'est tout leur sens.

---

## `n°274` — MONEY / SINGLE_SOURCE / IDENTITY : la même facture sur deux chantiers

**MONEY — aucun euro perdu, inventé ni compté deux fois.** Le partage lui-même
était juste : `225,20 + 112,60 = 337,80 €`, exactement la facture, vérifié à
l'écran **avant et après** le correctif (`ERLÖS DER PERIODE 337,80 €` dans les
deux états) et en assertion au banc (`somme = 337,80`, et **explicitement pas**
`675,60`). Le défaut n'était pas arithmétique : **c'était l'affichage** — le LN
montrait `338 €` sur *chacune* des deux lignes, soit **676 € annoncés pour 338 €
encaissés**, et les deux cartes de la Statistik proclamaient chacune
`im Register: 337,80 € eingegangen` en n'en recevant qu'une fraction. Un invariant
peut donc tenir dans les données et **être rompu à l'écran** : c'est là que les
décisions se prennent.

**SINGLE_SOURCE — une autorité, et une seule, pour deux questions voisines.**
`istSammelZeile` existait dans `modules/ln/rechnung.js` ; la détection de la
double affectation en avait besoin dans `lib/geld.js`. Elle **déménage** vers la
couche basse et le module LN la **ré-exporte** — deux écritures de la même règle
finissent par diverger (leçon `n°267`, écrite en assertion : `toBe`, pas
`toEqual`). Même logique pour le conflit : `doppelteZuordnung` est calculée **une
fois**, dans `lib/geld.js`, et les **trois** écrans du Wortlaut la lisent.

**IDENTITY — la maille du chantier est le NOM, pas le Kasten.** Le discriminant
retenu compare des noms de chantier distincts : un même chantier étalé sur deux
semaines porte deux Kästen avec la même facture, et c'est **normal** — le prorata
y est même le bon calcul. C'est aussi la maille de `Rentabilität je Baustelle`,
qui groupe par nom : l'invariant d'identité et l'écran disent la même chose.

**CE QUI RESTE VRAI ET N'A PAS BOUGÉ** : la classe métier reste `zugeordnet`, le
partage pro-rata subsiste, `0 MIT ERLÖS · 2 NOCH OHNE ERLÖS · 0,00 €` au sol.
**Aucun objet `P-*` créé**, aucun euro déplacé — les **8 écritures** du tick sont
les deux gestes de retrait (`state:rechnungzuordnung` v26→v27,
`plan:week:17.08-23.08.26` v138→v139, `state:eventlog_archiv` v122→v123,
`state:eventlog` v709→v710), c'est-à-dire l'audit du `n°273` qui fonctionne
toujours sur le bundle neuf.

---

## 19.08 — RETEST `P2` l.109 · le férié du BÜRO (`n°272` cas ③)

**MONEY — TENU.** Le férié du Büro ajoute `120,00 €` (8 h × 15,00 €) **sur le document Büro
et nulle part ailleurs** ; les trois surfaces de la paie chantier (Nachweis Baustelle,
Lohn-Monat, Mitarbeiter-Verlauf) restent **à `165,00 €` au cent**, avant, pendant et après.
Aucun euro n'est compté deux fois : le même jour n'apparaît jamais sur les deux documents.

**TIME — TENU côté Büro.** Les 8 h du férié et les 8 h du jour Büro se rangent au compte du
Büro (`Ges. Lohn Stunden 16`) ; le chantier reste à `7,5`. Le palier B0 prouve en plus que
**les heures SAISIES mais non VALIDÉES ne comptent nulle part** (Bloc 15).

**STATUS / IDENTITY — TENUS.** Le marqueur `buero:true` posé par `kategorienAusDaten` suffit
à trancher la destination ; l'homme garde un seul `maId` (`74mhuf0`) sur les cinq écrans.

**SINGLE_SOURCE — DEUX BRÈCHES NOMMÉES CE TICK, non refermées :**
· **`n°275`** (MONEY, P0) — les heures nettes d'UNE Schicht ont **deux autorités** : la paie
  applique l'Ist-Zeit (`4:00 h → 88,00 €`), le Stundenzettel applique le plan
  (`7,5 h → 165,00 €`). **77,00 € d'écart sur `Do 20.08.26`**, donnée native de production.
· **AZK Büro** (P1) — le solde du compte-temps Büro a **deux autorités** sur le MÊME
  document : panneau `-76`, journal `-140`, et le journal juge contre le contrat de chantier
  que le panneau déclare inapplicable.

---

## 19.08.2026 · `n°275` — MONEY, TIME et SINGLE_SOURCE recousus sur la Schicht

**MONEY — la brèche est FERMÉE, mesurée à l'écran.**
Elle valait `77,00 €` sur une seule Schicht (`T4-MA-STORNO · Do 20.08.26 ·
P-TEST17-STORNO`) : `165,00 €` au Stundenzettel signé contre `88,00 €` versés.
Après correctif, les deux documents disent **`88,00 €`**, et le total du mois
n'a pas bougé d'un cent : `Summe 3 · 19:00 · 88,00 € · −6,98 € · 81,02 €`.
Aucun euro inventé, aucun perdu : **la seule ligne modifiée est celle qui était
fausse**, et elle a été ramenée sur la valeur déjà versée — pas l'inverse.

**TIME — une heure réelle, une seule destination.**
Le compte-temps du même document était faux de `3,5 h` : `Iststunden 7,5`,
`Abbau 72,5`, `AZK NEU -72,5` sur des heures que personne n'avait travaillées.
Après : `Iststunden 4`, `Abbau 76`, `AZK NEU -76`, et le journal cite le fait
au lieu de le contredire — `« Ist 4 h unter Soll 80 h (Vertrag) »`, `0 → -76`.
Le contrôle `azkKette` du gabarit (`neu === vormonat + aufbau − abbau`) est
vérifié au banc et reste vrai.

**SINGLE_SOURCE — la règle avait un corps, elle a maintenant un nom.**
« Quelles heures comptent vraiment » vivait **enfouie dans le corps de
`lohnVoll`**. Une règle sans nom n'est lisible que par son appelant : c'est très
exactement pourquoi le Nachweis ne la connaissait pas. Elle s'appelle désormais
`lib/lohn.js#istEinsatz`, au même rang que `zuschlagPflicht` (n°233) et
`geldLinie` (n°230) — **la paie, le Stundenzettel, le gabarit PDF, le journal
AZK et la Statistik posent la même question au même endroit.**

**STATUS · IDENTITY — non touchés.** Aucun statut de Schicht n'a changé, aucun
Mitarbeiter n'a changé d'identité ; le tick n'a **écrit nulle part** (zéro
`POST`/`PATCH`/`PUT`/`DELETE` sur 765 requêtes `/rest/v1/` cumulées).

**⚠ CE QUI RESTE OUVERT AU REGISTRE DES INVARIANTS** (inchangé par ce tick) :
· **SINGLE_SOURCE / AZK Büro** (P1) — deux autorités pour le solde du même
  document : panneau `-76`, journal `-140`. **Toujours OUVERT** — c'est la
  ligne suivante de la file.
· **SINGLE_SOURCE / clé de répartition de l'Erlös** (nouveau, consigné, **non
  tranché**) — `lib/geld.js#alloc` répartit au prorata de `e.net` (le PLAN)
  pendant que `netBy[e.id]`, calculé deux lignes plus haut par `lohnVoll`, porte
  le RÉEL. Aujourd'hui sans effet visible (un seul relevé en production, un seul
  chantier ce jour-là), mais deux nombres pour une même notion d'« heures d'une
  Schicht ». **MOTIF DU NON-CORRECTIF** : la clé de répartition d'un chiffre
  d'affaires n'est pas la même question métier que les heures payées, et le
  Wortlaut ne tranche pas laquelle doit servir. Écrit à DATA-LINEAGE plutôt que
  décidé en silence.

---

## `n°276` (19.08) — SINGLE_SOURCE et TIME, sur un compte-temps officiel

**SINGLE_SOURCE — RECOUSU.** Le fait « **le solde AZK du compte Büro de cet homme** » avait
**deux autorités** sur le MÊME document : le panneau (qui appliquait la décision du `n°63` et
disait `0`) et le journal (qui l'ignorait et disait `−76`). Ce n'était pas deux concepts
voisins qu'on pouvait documenter comme distincts — c'est **le même fait**, sur la même page,
avec deux valeurs. Une seule autorité désormais : `nachweis.js#ohneEigenenSollFuer`, lue par
les trois portes. **Prouvé à l'écran** : panneau `AZK NEU 0` ⇄ journal « *Noch keine
AZK-Bewegung* » ⇄ chaîne (Vormonat de décembre) `0`.

**TIME — RÉPARÉ.** Un compte-temps officiel, sur un document remis au Mitarbeiter, portait
un **Abbau de 76 h** qui n'avait aucune référence pour exister : les 4 h de bureau étaient
mesurées contre les **80 h du contrat de CHANTIER**, celui-là même que la page déclarait
inapplicable deux lignes plus haut. L'heure de bureau était donc comptée dans un budget qui
n'était pas le sien. Après correctif, elle est **documentée** (`Iststunden 4`, damier
`BÜRO 4`, ligne `Mo 10.08.`) sans être **jugée** — ce que le `n°63` avait tranché et que la
campagne n'avait câblé qu'à une porte sur trois.

**MONEY — NON TOUCHÉ, ET VÉRIFIÉ.** Aucun euro n'était en jeu : l'AZK est un compte
d'heures. Témoin re-lu après déploiement : `Lohn-Monat` août `T4-MA-STORNO
1 · 4:00 · 88,00 € · −6,98 € · 81,02 €`, `Summe 3 · 19:00 · 88,00 €` — identique au cent.
Le document Büro lui-même : `Grundlohn 4 × 15,00 = 60,00 €`, `Büro 4 × 15,00 = 60,00 €`,
`Gesamt 60,00 €`, inchangé.

**CE QUE L'INVARIANT APPREND POUR LA SUITE** : un fait calculé peut avoir **une** autorité et
**plusieurs points d'appel**, et c'est le point d'appel oublié qui fabrique la seconde
autorité. Le contrôle utile n'est donc pas « ce fait a-t-il une fonction unique ? » mais
« **tous ses appelants lui posent-ils la même question ?** » — vérifié ici paramètre par
paramètre, appel par appel (tableau au SZENARIEN § ⑩).

---

## 19.08.2026 — `n°277` : **TIME**, **MONEY** et **SINGLE_SOURCE** sur le document remis au Mitarbeiter

**TIME — « chaque heure réelle a la bonne destination et n'est jamais comptée deux fois ».**
Le PDF du Mitarbeiter-Verlauf faisait pire que compter deux fois : il **déplaçait** les
heures. Les 4 h de bureau du lundi 10.08 arrivaient dans le compte-temps du **chantier** et y
remboursaient 4 h de sous-couverture — `AZK NEU −72` au document contre **`−76`** à l'écran.
Et l'écart ne restait pas sur sa page : il ouvrait décembre à `−72`, janvier à `−144,5`,
février à `−217`. Un compte-temps officiel faux **pour toujours**, sur le papier remis au
salarié. **RÉTABLI ET RE-MESURÉ** : les deux comptes sont séparés — chantier `−76 → −148,5 →
−221 → −293,5`, bureau `0` (sans Konditionen Büro, il ne se mesure contre rien, `n°63`) — et
la dernière valeur du PDF **est** le `AZK Vormonat` que l'écran affiche au mois suivant.

**MONEY — « aucun euro perdu, inventé ni compté deux fois ».** L'argent n'a jamais été faux,
il était **mal réparti** : `Lohnkosten-Gesamt 148,00` sur une page unique, là où la règle
exige `88,00 €` (chantier) et `60,00 €` (bureau) sur deux documents. Après correction :
`88,00 + 60,00 = 148,00` — **les mêmes euros**, deux documents, aucun total commun.
`Lohn-Monat` d'août **inchangé** (`Summe 3 · 19:00 · 88,00 €`), et le tick n'a produit
**aucune écriture** (`{"GET":526}` sur `/rest/v1/`).

**SINGLE_SOURCE — le fait « la répartition Büro / Baustelle d'un mois ».** Il avait, jusqu'à
ce tick, **une autorité et demie** : la coupe complète dans `NachweisTab` (locale, invisible),
et *rien du tout* dans la série — qui produisait donc sa propre réponse par défaut (« tout sur
un document »). Deux réponses, un fait. **RÉSOLU** : `nachweis.js#nachweisAufteilung` est
l'autorité, l'écran et la série y lisent la même chose, et le banc KETTE éprouve l'égalité des
deux côtés. Troisième fait de la même famille rendu à une autorité unique en une journée,
après « le Soll d'un compte AZK » (`n°276`) et « la durée d'une Schicht » (`n°275`).

**CE QUE L'INVARIANT APPREND POUR LA SUITE** : les trois défauts du 19.08 ont la même forme —
une décision juste, prise au bon endroit, **qui ne voyage pas jusqu'à tous ceux qui en
dépendent**. Le contrôle qui les aurait tous attrapés n'est pas « ce calcul est-il correct ? »
mais « **qui d'autre produit ce même fait, et avec quelle réponse ?** ». Un consommateur qui
n'a AUCUN chemin vers la décision (la série, ici) est le plus dangereux des trois : il ne se
trompe pas, il ignore — et rien dans le code ne signale une question qu'on n'a pas posée.

## 19.08 · `n°278` — arêtes NEUVES (la quatrième porte)

`BstManuell#add` (geste écran) → `fin.rechnungen` (écriture) → `buildGeld#alloc`
→ `G.erloes` → **carte *Kosten & Erlöse*** (`500,00 €`, `GEWINN 412,00 €`).
`BstManuell#add` → `propagateNr` → **`lib/geld.js#kaestenFuerZeitraum`** (NŒUD
NEUF, autorité unique) → `updateWeek` → `blocks[bi].rechnr` → `geld.js#rnOf`.
`propagateNr` → `auditZuordnung(…,{betrag})` → `rechnungRepository.bestaetigen`
→ `state:rechnungzuordnung` **+** `logEreignis` → **Verlauf** (une ligne, une
seule) et → `herkunftFuerRechnung` → **Baustellen-Postfach**.
`BstManuell#add` → `auditManuell` (NŒUD NEUF) → **même journal**, seulement
quand `propagateNr` n'a rien écrit (pas de numéro / aucun Kasten libre).
`BstManuell#×` → `auditManuellWeg` (NŒUD NEUF) → `aufheben` **si la trace parle
de CETTE facture**, sinon `logEreignis` seul — l'audit d'une autre facture
n'est jamais détruit.
`fin.rechnungen` → **`lib/geld.js#manuelleRechnungenFuer`** (NŒUD NEUF) →
**Baustellen-Postfach ▸ RECHNUNG** (l'arête qui MANQUAIT : le Postfach ne lisait
que `rechnreg.rows`).
`setFin` → `queryClient.invalidateQueries(["fin"])` → la requête `["fin","raw"]`
du Postfach (arête exigée par le banc `interaktion.invalidation-clefs`).

**ARÊTE QUI N'EXISTE TOUJOURS PAS, nommée** : `LN ▸ Rechnungen` ne lit pas
`fin.rechnungen` — il ne connaît que le Rechnungsausgang importé. Une recette
manuelle y reste donc « OHNE RECHNUNG IM REGISTER ». Vrai par construction (le
LN rapproche des factures du **registre**), mais non prouvé comme voulu :
inscrit en RETEST `P2`.

## 19.08 · `n°278` — INVARIANTS touchés

**MONEY** : 500,00 € entrés puis retirés ; la carte et le Postfach affichent le
**même** euro (`500,00 €`) ; sol rendu à `0,00 € ERLÖS DER PERIODE` /
`VERLUST -88,00 €`. Aucun euro perdu, inventé ni compté deux fois.
**SINGLE_SOURCE** : deux autorités neuves (`kaestenFuerZeitraum`,
`manuelleRechnungenFuer`) remplacent deux règles recopiées ; la borne de période
n'a plus qu'une maison (`lib/dates.js#tagStart`/`#tagEnde`).
**STATUS** : le `RE ✓` du Postfach ne peut plus apparaître seul — la facture qui
le justifie est nommée sur la même page.

## 19.08 · `n°278` — EVENT → EFFECT (famille iii)

geste **« speichern ✓ » de la voie Manuell** → `BstManuell#add` → écriture
`state:finanzen` **+** `blocks[bi].rechnr` **+** `state:rechnungzuordnung` **+**
`state:eventlog` → consommateurs : carte *Kosten & Erlöse*, Baustellen-Postfach,
Verlauf. **AVANT** : les trois dernières écritures n'avaient **aucun
déclencheur** dès que `propagateNr` ne trouvait pas de cible — la fonction était
juste, personne ne l'appelait au moment où le fait arrivait.
geste **« × » (retrait)** → `auditManuellWeg` → `aufheben` **ou** `logEreignis` →
Verlauf. **AVANT** : aucun déclencheur du tout.

## n°279 — MONEY et SINGLE_SOURCE sur la recette manuelle (19.08, worker 37)

**MONEY** — `250,00 €` posés une fois, lus **au même euro** par les trois
fenêtres (carte `250,00 €` / Postfach `250,00 €` / LN `250 €`, arrondi de
format nommé en file `P3`), jamais additionnés deux fois : le bénéfice du
chantier vaut exactement `250,00 − 88,00 = 162,00 €`, et le Lohn témoin
(`88,00 €`) n'a pas bougé d'un centime. Au retrait, l'argent **disparaît des
trois** — sol rendu à `0,00 € ERLÖS DER PERIODE` / `VERLUST -88,00 €`. Aucun
euro perdu, inventé ni compté deux fois. Le banc ⑤ fixe la règle voulue pour
deux lignes du même numéro sur le même chantier : elles **s'additionnent**
(`250 + 50 = 300`), ce n'est pas un doublon mais deux encaissements.

**SINGLE_SOURCE** — le fait « montant d'une recette manuelle » n'a **qu'une**
autorité, `lib/geld.js#manuelleRechnungenFuer`, désormais lue par les trois
consommateurs. Aucun troisième filtre n'a été recopié dans le module LN. La
`queryKey ["fin","raw"]` est partagée avec le Baustellen-Postfach : un seul
cache, donc pas de divergence possible entre deux écrans ouverts en même
temps. **Ce qui reste écrit deux fois** : le FORMAT de l'euro (`eur()` du
composant LN arrondit à l'entier) — nommé, pas tu, file RETEST `P3`.

**STATUS** — le `RE ✓` et la ligne `ZUGEORDNET` ne peuvent plus apparaître
sans que la facture qui les justifie soit **chiffrée** sur la même page ; et
quand le fait est retiré, le statut suit dans le même mouvement (`RE FEHLT`),
sans état fantôme.

**INVARIANT NON PROUVÉ, ÉCRIT TEL QUEL** : que cette même recette manuelle
atteigne la comptabilité. L'export DATEV emporte `fin.ausgaben` mais pas
`fin.rechnungen` — **de l'argent qui sort de la maison sans sa ligne** : file
RETEST `P1`, non corrigé à l'aveugle (le choix du compte et du sens est une
règle métier, pas une évidence de code).

---

## `n°280` — MONEY : L'ARGENT QUI **SORT** DE LA MAISON (20.08.2026)

**L'invariant que le `n°279` avait laissé ouvert est refermé, et il l'est sur
le fichier lui-même, pas sur une lecture de code.**

**MONEY — aucun euro perdu.** Le CSV livré au Steuerberater emportait
`fin.ausgaben` (les SEPT dépenses saisies à la main, 3 108,00 €) et laissait
`fin.rechnungen` à la maison. Mesuré, pas déduit : **13 écritures ·
5 871,98 €** avec une recette de 1 234,56 € affichée sur l'écran qui **porte**
le bouton. Après correctif : **14 écritures · 7 106,54 €** — l'écart vaut
**exactement** l'`ERLÖS DER PERIODE`, et les treize lignes de charges sont
inchangées, même ordre, même centime. L'euro que trois fenêtres montrent est
désormais celui que la comptabilité reçoit.

**MONEY — aucun euro compté deux fois.** Le revers a été joué, et c'est lui
qui manquait aux preuves du moteur : une saisie manuelle portant le numéro
**vivant** `2167` du Rechnungsausgang ajoute un chip de 999,99 € à l'écran, et
le fichier reste **identique à l'octet** (2 086 o, 14 écritures, 7 106,54 €).
Le registre est l'autorité de ce numéro ; l'export s'efface devant elle.

**SINGLE_SOURCE.** La règle « quels numéros vivent au registre » avait deux
lecteurs possibles et **un seul corps caché** — la boucle de `buildGeld`
(`usedNr.add`). Un consommateur hors du moteur d'argent ne pouvait que la
recopier, donc en fabriquer une seconde qui dérive. Elle s'appelle maintenant
`geld.js#registerNummern`, et le moteur comme l'export l'appellent. Une règle,
une maison.

**STATUS.** Un `storno` du registre n'est pas de l'argent : son numéro ne
bloque rien, ni au moteur ni à l'export — même lecture des deux côtés, prouvée
au banc (⑫) dans les deux sens.

**CE QUI RESTE ÉCRIT, NON PROUVÉ ICI.** Le rapprochement des recettes avec
des factures **réelles** (réserve (k)) : ce tick n'a joué que des objets
`P-*`. Et le `Konto`/`Gegenkonto` reste **vide** dans le fichier — c'est la
convention de tout le stapel depuis l'origine, le mapping appartient au
Steuerberater à l'import ; si le propriétaire veut des comptes nommés, c'est une
décision qui lui revient et qui n'a **pas** été prise ici.

---

## `n°281` (20.08.2026) — MONEY et SINGLE_SOURCE à la LOUPE, et une ombre sur la DURABILITÉ

**SINGLE_SOURCE — `PROVED` pour le fait « ce numéro est-il déjà porté par le
registre ? ».** Ce fait a maintenant **trois** consommateurs, et aucun ne
recopie la règle : `geld.js#buildGeld` (la carte), `export/datev.js` (le
fichier), `lib/globalSuche.js#sucheAlles` (la loupe) — tous appellent
`geld.js#registerNummern`. **Prouvé à l'écran** par le différentiel `B′` :
deux saisies manuelles visibles dont une portant le numéro **vivant** `2167`,
`ERLÖS DER PERIODE` immobile à `777,77 €` **et** une seule ligne `2167` dans la
loupe. Les deux surfaces répondent pareil parce que c'est la même fonction.

**MONEY — aucun euro déplacé par ce correctif.** La loupe est une **lecture** :
les quatre états du différentiel ont rejoué la carte sans un centime d'écart
(`A` `0,00 € / VERLUST -88,00 €` → `B` `777,77 € / GEWINN 689,77 €` → `B′`
**inchangé** malgré une seconde puce de 111,11 € → `A′` retour exact au sol).
Le seul euro qui bouge est celui que l'utilisateur tape.

**⚠ OMBRE MESURÉE SUR MONEY + STATUS, NON RÉSOLUE.** La seconde saisie du `B′`
(`2167 · 111,11 €`) **a disparu seule** : relue deux fois à l'écran sur plus
d'une minute, absente ensuite de `fin.rechnungen`, **et absente du serveur
après rechargement complet** — sans geste et **sans un mot de l'application**.
Une porte d'argent peut donc perdre une écriture en silence. **L'invariant
MONEY n'est pas violé au sens du calcul** (aucun euro n'a été créé ni compté
deux fois ; la ligne perdue ne portait de toute façon aucun euro, avalée par
`registerNummern`) — **mais la DURABILITÉ de l'écriture n'est pas prouvée**, et
c'est écrit comme tel : file RETEST `P0` NEUVE, différentiel exact à jouer.

---

## 20.08 · `n°282` — MONEY · TIME · SINGLE_SOURCE

**TIME — chaque heure réelle a UNE destination, et une seule.** C'était
l'invariant cassé : sous le régime `zuschlag`, les heures au-delà du contrat
étaient **payées** (`UEZ – 25 %`) **et** retirées du compte (`ist =
Math.min(ist, soll)`, panneau `« Noch keine AZK-Bewegung »`). Mesuré à l'écran
le 20.08 sur `T4-MA-STORNO` : 4 h faites, Soll 2 h → **Ist affiché 2**. Deux
heures réelles n'étaient plus comptées nulle part en tant qu'heures. Après le
`n°282` : `Ist 4 · Überschreitung 2 · Aufbau +2 · NEU 2` — **prouvé**.

**MONEY — aucun euro inventé, aucun perdu.** Aucune paie réelle ne change : les
69 Mitarbeiter étaient sur `azk`, mesuré **avant** le code. Témoins immobiles au
centime après déploiement : Lohn-Monat août 2026 `88,00 € · – · 88,00 € ·
−6,98 € · 81,02 €`, Summe `19:00 · 88,00 €` ; Nachweis `Gesamt 88,00 €`. Le
seul euro que le régime aurait versé — **7,50 €** en état `B` — ne peut plus
naître : `ueberzeitZuschlagFuer` n'existe plus, et `datevZeilen` n'a plus de
Lohnart `Überzeit (ÜZ)` à écrire (prouvé au banc KETTE, aval).

**SINGLE_SOURCE — obtenu par SOUSTRACTION.** L'excédent avait deux autorités
concurrentes (`azkMonat` **et** `ueberzeitZuschlagFuer`), arbitrées par un
réglage par Mitarbeiter que personne ne surveillait. Il n'en reste qu'une :
`vertrag.js#azkMonat`, qui **ne reçoit aucun Mitarbeiter** — la règle ne peut
donc plus être déviée par une donnée de fiche. C'est la forme la plus solide de
cet invariant : non pas « une autorité que tous lisent », mais « une autorité
que rien ne peut contourner ».

**STATUS · IDENTITY · MATERIAL** : hors sujet, non touchés.

**Re-validation enfilée** : la clause des **cumuls** du TEST 48 lit
`lohnkosten.zuschlaege` et `A.zuschlaege`, dont la clé `uez` vient de
disparaître → sa preuve écran du 17.08 est **STALE**, ligne `P1` à la file.

## `n°283` — MONEY et STATUS, 20.08

**MONEY — VIOLÉ, puis rétabli.** Un euro encaissé par la porte « 2 · Manuell »
était **accepté par le serveur** et **absent de l'écran** au même instant :
`P-N283-C` / 22,22 € — SET `state:finanzen` **v54 → v55** (4 lignes relues au
serveur) pendant que la carte affichait `3 puces · 155,55 € ERLÖS DER PERIODE ·
GEWINN 67,55 €`. Rejoué sur `P-N283-F` / 66,66 € : SET **v57 → v58** (7 lignes)
contre `6 puces · 255,54 €`. **L'application n'a rien dit** — ni toast, ni
bandeau, ni `console.error`.

La perte d'argent n'est pas l'affichage : c'est que **l'écran et l'écrivain
lisent le même objet** (`FinanzenView#F` → prop `F` de `BstManuell` →
`neu=[...F.rechnungen,x]`). Une saisie faite pendant la retombée repart donc
avec la liste d'AVANT, et l'écriture précédente est écrasée **au serveur**,
sans message. C'est le mécanisme qui explique la mesure du 20.08 (`n°281`,
différentiel `B′`) : la puce vue deux fois, puis absente après rechargement
complet.

**STATUS — même racine, sens inverse.** Une suppression jouée pendant la
retombée réécrit une ligne déjà retirée : un objet peut redevenir vivant sans
transition tracée. Non joué à l'écran (fenêtre trop courte pour un clic —
mesurée ~200 ms en conditions naturelles) : **écrit comme conséquence établie
par le chemin de code, pas comme mesure**.

**Rétabli et re-mesuré** (chunk `index-B2n9kXbV.js`) : lecture retenue 9 000 ms
livrée **2,9 s après** un SET accepté (v59 → v60), écran échantillonné toutes
les 40 ms pendant 26 s → **un seul état**, `7 puces · 299,97 €`. Sol rendu
identique à l'octet au sol du boot.

**Ce que l'invariant NE dit pas encore** : la destruction serveur elle-même
n'a pas été jouée à l'écran (il aurait fallu deux gestes dans une fenêtre de
~200 ms). Elle reste une conséquence prouvée par le chemin, et le banc `n283`
la tient aux deux bouts. Ligne `P1` à la file pour la propagation distante.

---

## MONEY + SINGLE_SOURCE + TIME + IDENTITY — RETEST `P1` l.129 (TEST 48 · cumuls) · 2026-08-20

**MONEY — le même euro à six portes, deux fois de suite.** Cumul NZ+SZ :
`621,29 €` au Stundenzettel remis au Mitarbeiter, au Lohn-Monat module, à
l'écran legacy (`Brutto` ET `Auszahlung`), au `Mitarbeiter-Verlauf`, au CSV
mensuel (`621.29`) et à la somme des Lohnarten DATEV
(`270.00 + 288.00 + 12.66 + 50.63`). Cumul NZ+SZ+FZ : `747,85 €` aux mêmes
portes (`+ 126.56`). Aucun euro perdu, inventé ni compté deux fois ; sol rendu
à `88,00 €`. Le témoin `T4-MA-STORNO` n'a pas bougé d'un centime
(`88,00 € · −6,98 € · 81,02 €`) à travers les sept états.

**SINGLE_SOURCE — la doctrine d'arrondi du `n°230` tient à TROIS lignes.** Un
seul fait « majorations du mois », une seule autorité (`lib/lohn.js#geldLinie`
sur la LIGNE de Lohnart), et le total n'est **que** la somme de ses lignes déjà
arrondies : `12,66 + 50,63 = 63,29` (et non 63,28), `12,66 + 50,63 + 126,56 =
189,85` (et non 189,84, qu'affichait le build d'avant `n°230`). Le retrait de
la clé `uez` par le `n°282` **n'a pas rouvert le centime** — c'était le risque
exact que la ligne de file nommait.

**TIME — un jour férié travaillé ne compte pas deux fois.** Le 23.08 déclaré
férié, l'homme a travaillé : il reçoit la **majoration** `FZ 125 %` et le
damier ne porte **aucune** ligne de catégorie `Feiertag`, `Grundlohn` restant à
31 h. Wortlaut 152 (« le férié ne se paie qu'au travail réellement fait »)
tenu dans les deux sens. Les 7,5 h nettes se répartissent `2,8125 h` de nuit et
`5,625 h` de dimanche — les deux majorations portent sur la MÊME heure et
s'**ajoutent** (c'est la règle, l'écran l'annonce) ; l'heure, elle, n'est
comptée qu'une fois au Grundlohn.

**IDENTITY — TOUCHÉ, ET LE DÉFAUT EST NOMMÉ SANS ÊTRE CORRIGÉ.** Le même fait
métier (« majoration de dimanche ») ne garde pas la même identité d'un export à
l'autre : `Sonntagszuschlag` porte la Lohnart `8101` quand la règle de nuit est
active et `8100` quand elle ne l'est pas — même mois, même Mitarbeiter, mêmes
euros. `8102` désignait « Überzeit (ÜZ) » au ledger du 17.08 et désigne
`Feiertagszuschlag` aujourd'hui. Les constantes `1000`, `1001..1004` et `2000`
ne sont pas concernées. **Quel numéro porte quel Zuschlag est un plan
comptable — décision de le propriétaire** : `Q3` ouverte dans `FRAGEN-LE PROPRIÉTAIRE.md`,
sujet **GELÉ**, ligne `P1` à la file. L'invariant est donc **NOMMÉ NON RÉSOLU**,
jamais déguisé en vert.

---

## 20.08.2026 — RETEST `P1` l.132 · propagation DISTANTE (les quatre invariants, tous VERTS)

Re-mesure pure : **aucune ligne de code touchée**. Instrument : le pont brut
`window.storage.set`, qui n'estampille rien localement — pour l'app, un autre
appareil.

**STATUS — VERT.** Le risque nommé était qu'un objet reste dans un état d'un
côté et dans un autre à l'écran, parce que la garde du `n°283` aurait refusé la
réponse qu'il fallait appliquer. Les trois clés jouées ont fait l'aller **et**
le retour : `plan:week:10.08-16.08.76` revient à `blocks: []` (valeur serveur
relue **octet pour octet**), `state:msgs` revient à **69** entrées sans trace
`P-*`, `state:ist` revient à sa valeur d'origine **caractère pour caractère**.
Aucun objet ne reste actif ici et modifié là.

**IDENTITY — VERT.** La carte du plan, la ligne du chat et la ligne de paie
désignent le **même** objet aux deux bouts : semaine `10.08-16.08.76` (et non
une semaine voisine du même `KW 33` — il y en a **quatre** dans le sélecteur :
`10.08-16.08.26`, `14.08-20.08.28`, `11.08-17.08.36`, `10.08-16.08.76`) ;
`alain-pierre-nguemnang` (et non un homonyme — le `maId` a été lu dans
`app:stammdaten` avant l'écriture) ; `17.08-23.08.26_2_3_0`, dont les quatre
segments ont été décodés au plan (bloc 2 · jeudi 20.08 · pers 0) et vérifiés
contre `P-TEST17-STORNO` / `T4-MA-STORNO`.

**MONEY — VERT, ET LE SOLL VENAIT DES RÉGLAGES.** `88,00 € → 99,00 € →
88,00 €`, `Summe` et entête suivant au centime, `Auszahlung 81,02 → 92,02 →
81,02 €`. Le SOLL a été **lu au magasin avant la mesure** — `pausenregel
5h→30min` et taux `15,00 + 7,00 = 22,00 €/h` — et non calculé de tête : la
première estimation de ce worker (`5:00 h / 110,00 €`) oubliait la pause, les
réglages donnent `4:30 / 99,00 €`, et c'est ce que l'écran a rendu. La règle
tient : **le SOLL se lit, il ne s'estime pas.**

**TIME — VERT.** `4:00 → 4:30 → 4:00`. La demi-heure ajoutée est exactement
celle du palier `5 h → 30 min` de la Pausenregel, franchi parce que l'Ist brut
passait de 4,00 h à 5,00 h — et d'aucune autre règle. Aucune heure comptée deux
fois : le témoin `T14-MA-B` (`2 · 15:00`) et `T14-MA-C` (`0 · 0:00`) sont
**immobiles aux trois relevés**.

**SINGLE_SOURCE — non sollicité par cette unité** : aucune autorité concurrente
n'a été mise en jeu ; `state:ist` est le seul porteur du fait « Ist-Zeit d'une
Schicht », et `berechneLohnMonat` en est le consommateur unique mesuré ici.

---

## IDENTITY — RETEST `P3` l.106 (`n°271`) · défaut `n°284` · 2026-08-20

**IDENTITY — CASSÉ, DANS LE REGISTRE DES EXIGENCES LUI-MÊME.** Ce n'est pas un
objet métier qui perd son identité ici : c'est **la règle**. Depuis le commit
`11611c0d` (20.08 03:23), deux exigences distinctes du Wortlaut portent le
**même** numéro de registre `155` — « UNE FACTURE, UN CHANTIER, UNE SEULE
AUTORITÉ » (19.08, l. 644) et « LE RÉGLAGE `ÜZ %` ET LA COLONNE `ÜZ` RESTENT »
(20.08, l. 669). Mesuré par `szenario.28-rezeptur › 1.4` : **139 occurrences
pour 138 numéros distincts**. Établi par git, pas supposé : à `11611c0d~1` le
registre était **sans doublon**.

La conséquence est exactement celle que l'invariant décrit : **une citation ne
désigne plus un objet unique.** « Wortlaut 155 » — écrit trois fois dans
`WORTLAUT-COVERAGE` et une fois à la ligne `P3` l.131 de la file — cesse d'être
une adresse. *(Vérifié citation par citation ce jour : les quatre visent
l'entrée du 19.08 ; aucune ne vise l'entrée `ÜZ`. L'ambiguïté est donc réelle
mais aucune preuve existante ne s'est trompée de règle.)*

**NON RÉPARÉ, ET C'EST DÉLIBÉRÉ** : `docs/ANFORDERUNGEN-WORTLAUT.md` est en
lecture seule pour un worker — l'interdit ne souffre aucune exception, pas même
pour changer un chiffre. `Q4` ouverte, sujet gelé.

**MONEY · TIME · MATERIAL · STATUS · SINGLE_SOURCE — non touchés** : ce tick
n'a modifié aucune ligne de code applicatif et n'a écrit aucun objet en
production.

---

## 20.08 · tick `n°286` — MONEY et SINGLE_SOURCE, mesurés sur trois écrans

**MONEY — un euro ne se perd ni ne s'invente, pas même à l'affichage.**
Mesuré en production : la MÊME recette de **250,49 €** s'écrit `250,49 €` à la
carte `Kosten & Erlöse`, `250,49 €` au `Baustellen-Postfach` et **`250 €`** au
module `LN ▸ Rechnungen`. Ce n'est pas un total mal arrondi : la chaîne
`250,49` a **zéro** occurrence sur l'écran du LN.

Et la portée n'est pas l'objet de test. `state:rechnreg` (stand 11.08, relu au
pont) porte **310 lignes à centimes sur 413** — `Nr. 2167` = 1686,63 € affiché
« 1687 € », `Nr. 2174` = 7898,92 € affiché « 7899 € ». Écart max **0,50 €** par
ligne ; sur **2 117 112,93 €** de registre, **21,07 €** d'écart cumulé. Le sens
va **dans les deux directions** : 250,50 € s'affichait 251 € — de l'argent
**inventé**, pas seulement perdu.

*État* — **DÉFAUT NOMMÉ `n°286`, CORRIGÉ AU DÉPÔT, NON DÉPLOYÉ.** La production
affiche toujours « 250 € » : la suite reste rouge sur le seul `n°284`, gelé par
`Q4`. L'invariant MONEY est donc **rétabli au dépôt et tenu par le banc**, mais
**pas encore à l'écran** — et c'est écrit ici plutôt que tu.

**SINGLE_SOURCE — une autorité de format, trois lecteurs.**
`lib/format.js#euro` (posée au `n°90`) est l'autorité de la maison ; le module
LN en avait **recopié une variante privée** dans deux composants, plus deux
nombres bruts. `#euroOderStrich` est bâtie **sur** `euro` — pas une troisième
copie — et garde le tiret « aucun montant connu », qui n'est pas « 0,00 € ».
Après correctif : **zéro** concaténation d'euro dans `src/`, `.jsx` compris
(garde `n286 ⑬`, prouvé non aveugle par ⑭).

*Différentiel qui l'établit* : le retrait de la recette à la carte fait
**disparaître l'euro du LN dans le même mouvement** — le LN **lit**, il ne
mémorise pas.

**TIME · MATERIAL · IDENTITY · STATUS — non touchés.** Aucune heure, aucun
stock, aucune identité ni aucun statut n'a été modifié ; le sol de production a
été rendu à l'identique (`fin.rechnungen = []`, deux champs Kasten vides relus à
`input.value`, aucun objet `P-*` restant).

---

## TEST 60 · 20.08 — MATERIAL fermé au différentiel, IDENTITY nommé rompu

**MATERIAL — PROUVÉ, À L'ÉCRAN, PAR DIFFÉRENTIEL A→B→A.**
`stock0 + entrées − sorties + retours = stock1`, joué sur `SH2 Scheibe`
(`std-sh2-scheibe`) avec l'unité QR n° 1 :

| moment | im Lager | draußen | jeBaustelle |
|---|---|---|---|
| A · avant | **37** | 0 | — |
| B · après Ausgabe 1 pièce (unité 1 → `P-TEST13-BAU`) | **36** | **1** | `P-TEST13-BAU: 1` |
| A' · après Rückgabe 1 pièce | **37** | 0 | — |

37 − 1 + 1 = 37. **Rien de perdu, rien d'inventé.** Toasts cités :
`✓ Ausgegeben an P-TEST13-BAU · 1` puis `✓ Zurück ins Lager · 1`.

**MATERIAL — LA DOUBLE SORTIE NE L'ENTAME PAS.** Le second Ausgabe de la
**même** unité 1 est refusé au moment de l'écriture
(`err :: Diese QR-Einheit ist bereits ausgegeben`) et le stock reste à
**36 · 1**. L'invariant tient ; c'est le **chemin** vers le refus qui est
défectueux (`n°288`), pas le compte.

**MATERIAL — LE RETOUR IMPOSSIBLE NE L'ENTAME PAS NON PLUS** (mesuré le
20.08, sens `rueckgabe`, le second bout du `n°288`). Retour de l'unité **3**
de `P-TEST40-Kegel` — unité **au Lager**, article à **6 dehors** : refus
`.toast err` « **Diese QR-Einheit ist bereits im Lager** » au clic final, et
le stock relu **avant** puis **après** vaut **4 im Lager · 6 draußen** dans
les deux cas. **Un refus n'écrit rien** — le banc `n288 ⑯` le rejoue sur le
magasin réel : `bewegungen.length` identique, `imLager`/`draussen`
identiques. L'invariant est **prouvé aux deux bouts** ; seul le **chemin**
restait faux, et il est corrigé au dépôt.

**IDENTITY — ROMPU, ET C'EST LE DÉFAUT `n°287`.**
« le même objet garde une identité cohérente à travers les modules » : deux
articles distincts — `std-fa-magnet` (Absperrung) et `std-gleismagnet`
(Signalmittel) — partagent l'identifiant que l'app **imprime sur leurs
étiquettes physiques** (`M-MAGNET`), et la porte de saisie manuelle en
choisissait un en silence. Un objet physique pouvait donc être booké sous
l'identité d'un autre. **Corrigé au dépôt** (le code ambigu ne résout plus,
il nomme les deux) — **non déployé** : l'invariant reste **rompu en
production** tant que `Q4` gèle le déploiement. Écrit tel quel.

**MONEY · TIME · STATUS — non touchés.** Aucun euro, aucune heure, aucun
statut de Schicht n'a été lu ni écrit par ce TEST. Le seul réglage modifié
(`qrEinzelKategorien.sonstiges`) a été **restauré** à `false`, les six
interrupteurs relus à `input.checked`.

---

## TEST 61 — UMBUCHUNG A → B · 20.08.2026

**MATERIAL — FERMÉ, mesuré aux deux bouts.** `stock0(Lager 4 · draußen 6)` →
quatre mouvements (2 `rueckgabe` + 2 `ausgabe`, deux `transferId`) →
`stock1(Lager 4 · draußen 6)`. Le transfert **ne rend rien au Lager** : il pose
un retour sur la source ET une sortie sur la cible, et `MENGE DRAUSSEN` reste
**immobile à 6** pendant que `BAUSTELLEN MIT MATERIAL` passe 1 → 2 → 1. Aucune
pièce créée, aucune perdue.

**IDENTITY — tenu.** La position transférée change de porteur (`Alex Nguefack`
→ `T4-MA-STORNO` → `Alex Nguefack`) et les trois écrans qui la nomment (liste
des retours ouverts, ECHTZEIT-ÜBERSICHT, carte du porteur) disent **le même
nom** au même instant.

**STATUS — tenu, et la transition est TRACÉE.** Une remise `depot` non
confirmée est `UNTERWEGS` ; confirmée, elle devient `ZUGEWIESEN`, et le journal
retire l'action `⚠ Nicht angekommen`. Aucun passage implicite : la
confirmation est un geste, à deux temps (bouton puis fenêtre « Material
geprüft und ALLES erhalten? »).

**TIME — BLESSÉ, et c'est le `n°290`.** La durée affichée d'une position
(`seit`) était calculée sur des sorties **déjà éteintes** : six jours de
détention attribués à un porteur qui détenait depuis six minutes. Corrigé au
dépôt (`seitFuerMenge`, autorité unique), **non déployé** (`Q4`) — donc
l'invariant TIME reste **à re-mesurer à l'écran** au dégel.

**MONEY — non touché.** Aucun euro lu ni écrit par ce TEST.
**SINGLE_SOURCE — renforcé** : `seit` avait deux calculs (un par écran
producteur) ; il n'en a plus qu'un, lu par les deux et rendu à cinq écrans.

---

## 20.08.2026 — `n°284` fermé · IDENTITY sur le registre du Wortlaut

**IDENTITY — RÉTABLI, et mesuré des deux côtés.** L'invariant blessé n'était pas
celui d'un homme ni d'un objet, mais celui d'une **citation** : deux règles
portaient le numéro `155`, donc « Wortlaut 155 » ne désignait plus rien de
déterminé — ni pour un worker, ni pour le propriétaire, ni pour les bancs qui s'y
adossent.

| | occurrences du registre (`n ≥ 10`) | distincts | doublons |
|---|---|---|---|
| **AVANT** (`44ed09e2~1`) | 139 | **138** | **`[[155, 2]]`** |
| **APRÈS** (`HEAD` `7ffb8a53`) | 139 | **139** | **`[]`** |

Le compte d'occurrences est **identique** : rien n'a été retiré du Wortlaut,
l'entrée `ÜZ` a seulement changé de numéro (`155 → 158`, l. 644) et l'entrée
`FACTURE` garde `155` (l. 673). **Décision de le propriétaire seul** (`44ed09e2`) — le
Wortlaut est en lecture seule pour la campagne, y compris pour un numéro.

**Preuve de non-régression des citations** : les 12 citations vivantes de `155`
(7 dans `WORTLAUT-COVERAGE`, 5 dans `RETEST-QUEUE`) visent **toutes** l'entrée
FACTURE ; aucune ne pointait sur l'entrée `ÜZ`. Aucune citation n'a donc eu à
être reportée. Banc `szenario.28-rezeptur` **33/33**.

**CE QUE L'INVARIANT NE COUVRE PAS ENCORE** : la règle d'unicité n'a **aucun
déclencheur** à l'instant de l'écriture (famille (iii)) — elle ne parle qu'au
bout de la suite complète. Deux ticks se sont fermés entre l'écriture fautive
(03:23) et sa détection, et cinq correctifs prouvés sont restés immobilisés
~5 h. Ligne `P3` neuve à la `RETEST-QUEUE`.

**MONEY / MATERIAL / TIME / STATUS — non touchés** par ce tick : aucune
écriture en production, aucun geste métier joué.
**SINGLE_SOURCE — non touché.**

---

## RETEST `P1` l.135 — `n°287` · 20.08.2026

**MATERIAL — PROUVÉ, et sur les trois temps de l'emprunt.**
`P-TEST40-Kegel` : `Bestand gesamt 10 = 4 im Lager + 6 draußen` — identique
**avant** la pose de `qrAnzahl=3`, **pendant** (carte QR relue : `4 im Lager ·
6 draußen`), et **après** la restitution. `stock0 + entrées - sorties +
retours = stock1` tient trivialement : **aucune entrée, aucune sortie, aucun
retour** n'ont été créés. `qrAnzahl` est un paramètre d'impression, pas une
quantité — l'écran vient de le démontrer plutôt que de le supposer.

**IDENTITY — PROUVÉ PAR SON CAS LE PLUS DUR : deux objets, un seul code.**
`FA Magnet` (Absperrung, groupe FA) et `Gleismagnet bis 1000 Hz`
(Signalmittel, groupe Signalisierung) portent réellement `M-MAGNET` en
production. L'invariant ne dit pas « un code = un objet » — il dit que le
même objet garde **une** identité cohérente d'un module à l'autre. Ici
l'application refuse d'**élire** l'un des deux et les **nomme** tous les
deux, aux deux endroits qui comptent : là où l'étiquette se fabrique (chip
sur chaque carte, nommant l'autre) et là où elle se lit (refus nommé). Un
code ambigu ne fabrique donc plus une fausse identité.
⚠ **La donnée, elle, reste ambiguë** : l'écran la signale, il ne la répare
pas. Réparer une Stammdaten est une décision de le propriétaire.

**MONEY / TIME — non touchés** : les deux seules écritures du tick sont
l'aller-retour de `qrAnzahl` (`state:material` 114→115→116), sans euro ni
heure. Vérifié au journal réseau : aucune autre `PATCH`/`POST` de la session.

**STATUS — non touché** : aucun objet n'a changé d'état. La garde d'unité
« 🚫 Diese QR-Einheit ist bereits im Lager » s'est affichée sur les deux
fiches ouvertes par code d'unité — elle **empêche** une transition, elle n'en
provoque aucune.

**SINGLE_SOURCE — un point renforcé.** Le texte du code d'unité a **deux**
producteurs (`MaterialVerfolgung.jsx` l. 266 pour l'imprimeuse,
`MaterialAktionSheet.jsx` l. 77 pour la fiche) — mais c'est **la même
expression** `matArtikelCode(a) + "-" + padStart(nr,3,"0")`, et la boucle
imprimée → relue l'a confirmée à l'écran (`M-DAFD86-002` des deux côtés).
Ce n'est pas encore **une** autorité au sens strict : deux copies d'une
expression peuvent diverger en silence. **Consigné, non traité** — extraire
un `matEinheitCode(artikel, nr)` unique serait un refactor, hors de la SOLL
de ce retest.

---

## `n°292` · 20.08.2026 — LE NUMÉRO DE LOHNART D'UN ZUSCHLAG

**Fait critique** : quel numéro de Lohnart DATEV porte un Zuschlag donné.

| | |
|---|---|
| **source d'autorité** | `state:stammdaten → zuschlaege.regeln[i].lohnart` — **la règle elle-même** |
| **écrivains** | réglet `Konditionen` (champ saisissable) · écran legacy `Zuschläge & Feiertage` (saisie, création, suppression) — les deux passent par `mitFestenLohnarten`, qui gèle la liste entière avant d'écrire |
| **déclencheur** | aucun : la valeur est un réglage, lu à la demande. Le **défaut** se pose une fois, à la création (`naechsteFreieLohnart`) ou au premier gel (`lohnartFuerRegel`) |
| **consommateurs** | `zuschlaegeFuer` → `berechneLohnMonat` / `maVerlauf` / agrégat legacy → **les deux portes DATEV** (`datevZeilen`+`csvDatev`, `legacy#datev`) |
| **avant le 20.08** | **deux autorités concurrentes, aucune écrite** : chaque porte d'export attribuait `8100, 8101, …` dans l'ordre d'apparition **de son propre fichier**. Deux exports du même mois pouvaient diverger, et le contenu d'un mois décidait de l'identité comptable d'une ligne |
| **preuve** | RETEST `P1` l.7 — différentiel A/B mesuré à l'écran avant ET après |

**`SINGLE_SOURCE` — RÉTABLI ET RE-MESURÉ.** Un fait, une autorité écrite, deux
lecteurs qui la LISENT. Vérifié aux deux portes dans le même état : `8101`.

**`IDENTITY` — RÉTABLI ET RE-MESURÉ.** Un Zuschlag garde son numéro quand une
autre règle est désactivée (mesuré à l'écran), supprimée ou déplacée (mesuré au
banc, `RESERVE (r)` pour la suppression à l'écran).

**`MONEY` — INTACT, ET VÉRIFIÉ PLUTÔT QUE SUPPOSÉ.** Aucun euro ne change :
Lohn-Monat août 2026 rendu à `88,00 € · – · 88,00 € · −6,98 € · 81,02 €`, au
centime, après retrait du semis. Les Lohnarten constantes (`1000` Grundlohn,
`1001..1004` absences, `1010/1011` Büro, `2000` Abzug) sont inchangées.

---

## 20.08.2026 — RETEST `P1` l.137 (`n°288`) · trois invariants touchés

**`MATERIAL` — FERMÉ, ET SUR UN DIFFÉRENTIEL, PAS SUR UNE PHOTO.**
`stock0 + sorties − entrées = stock1` vérifié aux **trois** temps de
l'aller-retour de l'unité 3 de `P-TEST40-Kegel` :
`4 im Lager + 6 draußen = 10` → `3 + 7 = 10` → `4 + 6 = 10`.
`Bestand gesamt` lu à l'écran à chaque temps, jamais déduit.

**`STATUS` — ROUVERT PAR LE `n°293`.** La règle dit : « le même objet ne peut
pas être actif ici et annulé là sans transition tracée ». Mesuré :
l'unité `M-DAFD86-003` est **`im Lager`** pour l'entrepôt (le juge d'unité le
dit, le bouton de retour est grisé) et **`bei mir`** pour `T4-MA-STORNO`
(`NOCH BEI MIR (1)`, `seit 10:41`) — et **la transition manque côté personne** :
son `MEIN VERLAUF (17)` ne porte que l'aller. Ce n'est pas un retard
d'affichage : c'est une dérivation qui ne lit pas le fait.

**`IDENTITY` — ROUVERT PAR LE MÊME.** Une unité numérotée est un objet, pas
une quantité. `meinMaterial` la traite en quantité d'article sur une
Baustelle, donc six pièces anonymes suffisent à masquer le retour de la
septième nommée. `DATA-LINEAGE` l. 458-467 avait écrit d'avance que la
divergence `meinMaterial` ↔ réalité de la position « serait un défaut
IDENTITY, pas une préférence » : elle est mesurée.

**Condition de fermeture des deux** : re-mesurer à l'écran, après le
correctif du `n°293` et **sans aucune écriture nouvelle**, que la vue
`Mitarbeiter-Ansicht ▸ T4-MA-STORNO ▸ Material` rende `NOCH BEI MIR (0)`
pour `P-TEST40-Kegel` et `0 Teile bei dir`, les six pièces non numérotées de
`T12-C` restant, elles, immobiles.

---

## MATERIAL — RETEST `P1` l.141 (`n°291`) · 20.08.2026 · **FERMÉ**

`stock0 + entrées − sorties + retours = stock1`, mesuré **à l'écran** aux trois
temps sur `P-TEST40-Kegel`, build `index-CsxoSj3H.js` :

* **T0** `10 = 4 im Lager + 6 draußen` (`T12-A = 0`)
* **T1** après Ausgabe `depot` de 2 vers `T12-A` : `10 = 2 + 8`
* **T2** après refus motivé : `10 = 4 + 6`, `T12-A` de retour à **0**

Le différentiel est **complet** : la condition a été posée puis retournée par
le geste de l'application, jamais par une écriture directe. Aucun autre
chantier, porteur ou article n'a bougé (`T12-C` : cinq lignes identiques,
caractère pour caractère). Corrélation `P-K62-20260820-003`.

## STATUS — RETEST `P1` l.141 · **RENDU pour la remise refusée**

Une `Übergabe` refusée ne reste pas ouverte : la section « ÜBERGABE AM
EINSATZORT BESTÄTIGEN » **disparaît** après le refus motivé, l'écriture
d'origine est **marquée** `abgelehnt` (elle ne s'efface pas), et le compteur
`0 in Prüfung` de la vue Mitarbeiter revient à sa valeur d'avant.
Symétriquement, le refus **sans** motif ne tranche RIEN : la section reste
« (1) » et aucune écriture n'a lieu.

**⚠ CE QUI RESTE ROUVERT, ET QUI N'EST PAS CE TICK** : `STATUS` et `IDENTITY`
sur le **`n°293`** — la même unité peut être `im Lager` pour l'entrepôt et
`bei mir` pour le Mitarbeiter. Ce tick ne l'a ni corrigé ni aggravé : la carte
fantôme a été relue **inchangée** après le sol rendu.

---

## STATUS + IDENTITY — RETEST `P1` l.144 (`n°293`) · **REFERMÉS le 20.08**

Les deux invariants rouverts par le `n°288` sont refermés, mesurés à l'écran sur
`index-DNwK51yk.js`.

**STATUS.** La même unité n'a plus deux états. `M-DAFD86-003` est rentrée au
comptoir du Lager à 10:45 ; l'entrepôt le disait déjà (`4 im Lager · 6
draußen`, juge d'unité « bereits im Lager »), la personne le dit maintenant :
`NOCH BEI MIR (0)`, KPI `0 offene Positionen · 0 Teile bei dir`, badge éteint.
La **transition est tracée du côté de la personne** — c'est ce qui manquait :
`MEIN VERLAUF` passe de 19 à 20 lignes et porte
`↩ zurückgebracht · T12-C · 1 · 20.08.2026, 10:45`.

**IDENTITY.** Un seul homme est nommé porteur, et c'est celui qui porte.
L'aperçu du suivi rendait `1 · T4-MA-STORNO` **et** `5 · Alex Nguefack` pour six
pièces qui étaient toutes chez Alex ; il rend désormais `6 · Alex Nguefack`, et
la ligne de l'autre a disparu. La relance de retour suit la même autorité
(banc ⑬ : aucune demande pour celui qui a rendu, six pièces réclamées à celui
qui les a).

**MATERIAL — fermé, et fermé DES DEUX CÔTÉS DE LA CORRECTION.** `10 = 4 im
Lager + 6 draußen` avant, `10 = 4 + 6` après : la règle **redistribue** les
soldes personnels (`1 + 5 = 6` → `0 + 6 = 6`), elle ne crée ni ne perd une
pièce. Le total de la position (`RÜCKGABEN OFFEN` : `6 draußen`) n'a pas bougé
d'une unité, ce qui est exactement la preuve qu'aucune écriture n'a eu lieu.

**SINGLE_SOURCE.** Le fait « qui tient l'unité n » a désormais **une** autorité,
`einheitTraeger`/`einheitHalter`, et trois lecteurs qui la lisent au lieu d'en
refaire chacun une (`meinMaterial`, `traegerAnteile`, `meinVerlauf`).

**⚠ CE QUI RESTE ROUVERT, ET QUI N'EST PAS CE TICK** : `IDENTITY` sur le
**`n°294`** — la puce « 👤 zuletzt bei » de `RÜCKGABEN OFFEN` nomme encore
`T4-MA-STORNO`, qui ne porte plus rien, et c'est ce nom qui arme « den letzten
Träger anschreiben ». Mesuré, écrit, non corrigé (ligne `P2`).


---

## MATERIAL — fermé sur le différentiel de transfert du `n°290` — 20.08.2026

`stock0 + entrées − sorties + retours = stock1`, mesuré à **trois** états
successifs et **aux deux bouts** (Lager et personne), sur `P-TEST40-Kegel` :

| état | Lager `MENGE DRAUSSEN` | par Baustelle | chez Alex (`Teile bei dir`) |
|---|---|---|---|
| A (avant) | **6** | `T12-C : 6` | **6** |
| B (après transfert de 2) | **6** | `T12-C : 4` + `T12-B : 2` | **6** |
| A′ (après Rückumbuchung) | **6** | `T12-C : 6` | **6** |

**Aucune pièce créée, aucune perdue** : le transfert **redistribue**, il
n'invente pas. Le total dehors ne bouge d'aucune unité aux trois états, et le
compteur personnel du porteur suit exactement le compteur du Lager — les deux
lectures sont **indépendantes** (`artikelStand.jeBaustelle` d'un côté,
`meinMaterial` de l'autre) et elles concordent.

**SINGLE_SOURCE — confirmé, pas seulement affirmé.** Le fait « depuis quand
cette position est dehors » a **une** autorité, `logic.js#seitFuerMenge`
(n°290). Ses deux lecteurs (`offeneRueckgaben`, `meinMaterial`) alimentent
**cinq** écrans. Les quatre écrans qui rendent une valeur ont affiché **la même
date** aux trois états ; le cinquième (`RÜCKGABE-RADAR`) est vide par son propre
filtre. Aucune divergence : il n'existe pas de second calcul concurrent de ce
fait.

**IDENTITY — intact.** `Alex Nguefack` porte les deux positions de l'état B et
est nommé identiquement côté Lager (`👤 zuletzt bei Alex Nguefack`) et côté
personne (`NOCH BEI MIR`) — le même homme, une seule identité, deux modules.

**STATUS — non touché par ce tick** : aucun objet ne change d'état ; un transfert
déplace une position, il ne l'annule ni ne la termine.



## `n°294` — 20.08, `index-BMq-Zt_M.js` (RETEST `P2` l.145)

**MATERIAL — fermé, aux deux échelles.** La position `P-TEST40-Kegel × T12-C`
affiche `6 draußen` ; les parts nommées valent `1 + 5 = **6**` et le reste
anonyme `0` — la somme est le nombre que la ligne affiche elle-même. L'article
entier : `4 im Lager · 6 draußen · **gesamt 10**`. Aucune pièce inventée,
aucune oubliée. Le banc le tient comme règle (② et ⑫ : `parts + reste = menge`).

**SINGLE_SOURCE — refermé, et c'était l'objet du défaut.** « Quelle part de
cette position cet homme porte » avait **deux** producteurs :
`traegerAnteile` (l'autorité, n°265) et `letzterEmpfaenger` (un raccourci qui
ignorait les retours par construction). Le second est **supprimé**. Vérifié à
l'écran sur **deux écrans distincts** : `RÜCKGABEN OFFEN` dit `T4-MA-STORNO ·
1` + `Alex Nguefack · 5`, `ECHTZEIT-ÜBERSICHT (32)` dit `1 · T4-MA-STORNO`
et `2 + 3 · Alex Nguefack` — même répartition, deux lecteurs.

**IDENTITY — réparé sur le parcours qui compte.** L'écran armait le contact du
dernier **servi** ; il arme désormais celui de chaque **porteur**
(`wa.me/491635136353` pour Alex Nguefack), et nomme dans le chip 📵 celui dont
les coordonnées manquent au lieu de le taire. Un injoignable ne masque plus un
joignable.

**IDENTITY — ⚠ UNE BRÈCHE MESURÉE, NON REFERMÉE, ET C'EST DIT.** Sur le **même
homme**, au **même instant** : `RÜCKGABEN OFFEN` attribue **5** pièces à Alex
Nguefack, sa propre carte `NOCH BEI MIR` lui en attribue **6** (KPI « 6 Teile
bei dir »). L'écart vaut exactement la pièce que **deux** lecteurs attribuent à
T4-MA-STORNO. `DATA-LINEAGE` avait écrit d'avance que « les faire se
contredire à l'écran serait un défaut IDENTITY, pas une préférence ». La
contradiction est mesurée → ligne `P1` de la `RETEST-QUEUE`. **Cet invariant
n'est donc PAS clos pour le module `material`** tant que cette ligne est
ouverte.


## 20.08 · n°295 — MATERIAL passe de « au plus » à « exactement »

**AVANT** : la somme des parts nommées valait *au plus* ce que la position tient,
parce qu'un plafond la rabotait. Les soldes bruts, eux, dérivaient sans limite —
mesuré sur `P-TEST40-Kegel × T12-C` : **15 revendiquées pour 6 réellement
dehors**. Le plafond sauvait l'apparence de la ligne du magasin ; il ne sauvait
pas la vue personnelle, qui plafonnait *chacun* par le TOTAL de la position —
d'où **7 pièces revendiquées par deux hommes** (Alex 6 + T4-MA-STORNO 1) sur une
position qui en tient 6.

**MAINTENANT** : chaque Rückgabe décharge un porteur (ou personne, si aucun n'est
servi), et la contre-écriture d'une remise écartée s'écarte avec elle. La somme
des soldes vaut donc ce que `artikelStand` compte dehors sur la position — une
paire storno/fehlschlag y valant `+n −n = 0` des deux côtés. Prouvé au banc
`n295` ③ (« les soldes réels totalisent six ») et ⑧ (aucun solde négatif).

· **MATERIAL** — refermé sur cette position : `6 = 6` à l'écran du magasin, à
  l'aperçu (2 unterwegs + 4 zugewiesen) et sur la carte du MA.
· **IDENTITY** — refermé sur le même homme aux deux écrans : Alex Nguefack **6**
  et **6**. ⚠ **reste à mesurer** : la carte de T4-MA-STORNO doit être VIDE
  (elle affichait **1**) — prouvé au banc, pas encore à l'écran (BROWSER-WEDGED).
· **SINGLE_SOURCE** — refermé : la part d'une personne sur une position n'a plus
  qu'un producteur, `traegerAnteile`. Cinq lecteurs, une vérité.

### 20.08 à 15:07 — la mesure qui manquait est faite : IDENTITY est refermé À L'ÉCRAN

La carte MA de **`T4-MA-STORNO`** (profil Geschäftsführung → accordéon
`Mitarbeiter-Ansicht` → onglet Material, chunk `index-BOzQvyj0.js`) affiche
« **NOCH BEI MIR (0)** · ✓ *Alles zurückgegeben* » et un KPI « **0** offene
Positionen · **0** Teile bei dir · **0** Baustellen · **0** in Prüfung ».
**Elle en revendiquait 1.** Le troisième lecteur le dit aussi : dans
l'`ECHTZEIT-ÜBERSICHT`, **zéro ligne** ne porte plus son nom sur cet article (il
en portait une, « 1 · zugewiesen »). Les trois écrans qui se contredisaient le
20.08 à 13:50 — magasin **5**, carte **6**, aperçu **1** — disent aujourd'hui le
même nombre : **6 chez Alex Nguefack, 0 chez T4-MA-STORNO**, pour **6 draußen**.
Console `error` **0** et **852** requêtes `/rest/v1/` toutes en `200` sur les
deux écrans. → **IDENTITY et SINGLE_SOURCE : refermés pour `material` sur cette
position**, la ligne `P1` l.147 qui les tenait ouverts est `CLOSED`.

⚠ **CE QUI N'EST PAS REFERMÉ, ET QUI EST NOMMÉ PLUTÔT QUE TU** : IDENTITY a une
seconde face, la **traçabilité de l'homme**. Sur cette carte, `MEIN VERLAUF (21)`
montre « ➡ mitgenommen · **1** · 13:09 » et **aucune décharge en face**, sous le
bandeau « ✓ Alles zurückgegeben » — l'image exacte que le `n°157` (l'en-tête de
`meinVerlauf`, `logic.js` l. 1560-1574) existait pour faire disparaître : « *un
registre qui n'inscrit que les dettes n'est pas un historique, c'est une
accusation* ». Le solde est juste ; le récit ne l'est pas. **IDENTITY reste donc
OUVERT sur `meinVerlauf`** → `RETEST-QUEUE` `P2` l.150.

---

## 20.08 · RETEST `P2` l.149 — MATERIAL, IDENTITY et SINGLE_SOURCE re-prouvés **par une bascule**, pas par une photo

Différentiel `P-RT149-20260820-001` (un second porteur entre, puis sa reprise au
comptoir le décharge), joué sur `index-BOzQvyj0.js`, trois temps mesurés.

**MATERIAL — fermé aux trois temps.**
`10 = 4 im Lager + 6 draußen` → `10 = 3 + 7` → `10 = 4 + 6`. Le total ne bouge
jamais ; ce qui bouge, c'est la répartition. Et la somme des lignes de l'aperçu
par porteur **égale la MENGE DRAUSSEN à chaque temps** : `2+4 = 6`, puis
`1+2+4 = 7`, puis `2+4 = 6`.

**IDENTITY — fermé, et éprouvé par le voisin.**
L'arrivée d'un second porteur sur la MÊME position **n'a rien retiré au
premier** : Alex Nguefack porte **6** avant, **6** pendant, **6** après, et il
porte 6 **des deux côtés** (puce du magasin ET sa propre carte). C'est la
contre-épreuve du défaut d'origine — le `n°295` était né d'un écart 5 / 6 / 1
entre trois écrans sur le même homme.

**SINGLE_SOURCE — quatre lecteurs, une autorité, aucun écart.**
`traegerAnteile` est lue par l'aperçu (`echtzeitUebersicht`), par la puce du
magasin (`positionsTraeger`), par la carte MA (`meinMaterial`, qui **délègue**
depuis le `n°295`) **et par la sentinelle des cloches** (`MaterialWaechter.jsx`
l.49). Aux trois temps les quatre disent le même nombre — y compris la cloche,
qui a réclamé **1 Stück** à T14-MA-B (sa part) et non les 7 de la position.

**TIME — hors sujet ici, sauf pour l'horloge `seit`**, qui s'est révélée
**par porteur** et non par position : 15:35 pour le nouvel arrivant pendant que
l'ancien gardait 08:24 sur la même position (article × Baustelle).

**CE QUI RESTE OUVERT** : rien de neuf. `IDENTITY` sur `meinVerlauf` reste
ouvert (`P2` l.150) — et ce tick **confirme sa frontière** : la décharge s'est
bien inscrite dans le registre de T14-MA-B **parce que la pièce portait un
numéro d'unité**. Sans numéro, elle resterait muette.


---

## 20.08 — `n°296`, mesuré sur les registres de DEUX hommes

**IDENTITY — L'INVARIANT OUVERT DEPUIS LE `n°157` EST FERMÉ.** La frontière que
le tick précédent avait notée (« la décharge s'inscrit **parce que** la pièce
porte un numéro d'unité ») n'existe plus : les trois portes du registre sont
prouvées à l'écran. `T4-MA-STORNO` ne porte plus une dette sans sa décharge.

**MATERIAL — FERMÉ SUR LES DEUX CARTES, PAR LE CALCUL, PAS PAR L'IMPRESSION** :
· `T4-MA-STORNO` : 29 lignes → dettes réelles **34** = décharges réelles **34** ;
· `Alex Nguefack` : 24 lignes → **26 − 20 = 6**, exactement son bandeau.

⚠ **LA MÉTHODE DE COMPTAGE FAIT PARTIE DE L'INVARIANT** : une dette annulée
s'affiche **⊘** ET sa contre-écriture s'affiche comme décharge (`n°157`). Les
compter d'un seul côté fabrique un faux résidu — ce piège a été rencontré ici,
puis tranché en rejouant les grand-livres `T12-B` (18 mouvements) et `T12-C`
(28 mouvements), mouvement par mouvement.

**SINGLE_SOURCE — RENFORCÉ, ET STRUCTURELLEMENT** : le bandeau et les lignes du
même panneau descendent maintenant du même rejeu. Ils ne peuvent plus diverger
sans que le rejeu lui-même soit faux — un seul endroit à surveiller au lieu de
deux à réconcilier.

**AUCUN FANTÔME** : le retour `transfer` de 4 pièces du 14.08 07:23 sur `T12-B`
n'apparaît dans **aucun** registre — la seule Ausgabe antérieure était
`STORNIERT`, il ne déchargeait donc personne. Le rejeu ne descend jamais sous
zéro, et il ne comble pas les trous par politesse.

## 20.08 · RETEST `P3` l.132 — MONEY et SINGLE_SOURCE, **CLOS À L'ÉCRAN**

Le bloc du tick `n°286` (l.1362) portait *« DÉFAUT NOMMÉ, CORRIGÉ AU DÉPÔT, NON
DÉPLOYÉ »*. **Cet état est terminé.** Mesure du 20.08 sur `index-CC1A6IK4.js` :

**MONEY — PROUVÉ.** Aucun euro perdu ni inventé à l'affichage. Le montant
`250,49 €` s'écrit `250,49 €` sur les **trois** surfaces ; la chaîne `250 €` a
**0** occurrence là où elle en avait 1. L'ancienne formule perdait jusqu'à
0,49 €/ligne **et en inventait autant** dans l'autre sens (elle rendait `251 €`
pour 250,50 €) : sur le registre réel de 413 factures — 310 à centimes, somme
`2 117 112,93 €` — l'écart cumulé mesuré valait **21,07 €**. Il vaut désormais
**0,00 €**, puisque aucun arrondi n'est plus appliqué à l'affichage.

**SINGLE_SOURCE — PROUVÉ PAR LA DISPARITION, PAS PAR LA COÏNCIDENCE.** Retirer
la recette à la carte fait perdre au LN son montant **dans le même mouvement** :
sa ligne devient « nicht im Register · RE FEHLT », **sans aucun euro**. Trois
nombres égaux peuvent l'être par accident ; un nombre qui s'efface quand sa
source s'efface prouve qu'il la LIT. `lib/format.js#euroOderStrich` est
l'autorité unique de forme, `lib/geld.js` l'autorité unique de valeur, et les
deux variantes privées qui doublaient la première n'existent plus.

**MATERIAL / TIME / IDENTITY / STATUS** — non touchés : ce tick n'a modifié
aucun code et n'a laissé aucun objet en production.

### n°297 (20.08) — IDENTITY, prouvée par ce que le geste NE change pas

**IDENTITY** — « le même utilisateur garde une identité cohérente à travers les
modules ». Le passage Disposition → vue empruntée → Disposition a été mesuré
aux deux bouts, **avant et après correctif** : `sessionStorage.josan_drole` =
`chefin` inchangé, et `localStorage.sb-…-auth-token` présent et de **longueur
identique (1921 caractères)** aux quatre relevés. Aucun écran de connexion,
aucun toast. **L'invariant tient — et c'était le cœur du défaut** : un bouton
annonçait la rupture de cette identité alors que rien ne la touchait.

**MONEY · MATERIAL · TIME · STATUS** : non touchés — le tick n'écrit aucune
donnée métier (aucun objet `P-*` créé, aucun stock, aucune heure, aucun euro).
Réseau du tick : **1005 appels `/rest/v1/`, tous `[200]`**.

---

## IDENTITY — `n°298` · un numéro de registre désigne UNE exigence · 20.08.2026

**L'INVARIANT** : dans `docs/ANFORDERUNGEN-WORTLAUT.md`, un numéro de registre
`[→ (n)` (n ≥ 10) désigne **une** exigence de le propriétaire et une seule. Deux
exigences sous le même numéro, et toute la traçabilité clause par clause de la
campagne — `WORTLAUT-COVERAGE`, les renvois des ledgers, les bancs qui citent
« Wortlaut 155 » — se met à parler de deux choses à la fois sans le dire.

**ÉTAT MESURÉ CE TICK** : **140 numéros ≥ 10, aucun doublon, le plus haut =
159**. Trous **voulus** : 13, 15, 145-151 (la numérotation suit les dictées de
le propriétaire, elle ne remplit pas les vides — c'est pourquoi le garde ne propose
**aucun** numéro de remplacement).

**CE QUI A CHANGÉ** : l'invariant était **vérifié**, il n'était pas **gardé**.
La règle ne s'exécutait qu'au bout de la suite complète, donc seulement quand
un tick touchait du code — mesuré : **~5 h et deux ticks** entre l'écriture du
doublon (`11611c0d`) et sa découverte, cinq correctifs prouvés immobilisés.
Depuis ce tick, la violation est prise **à la porte du commit**, avant d'entrer
dans l'histoire.

**COMMENT IL EST GARDÉ, ET CE QUE LE GARDE NE PEUT PAS** :

| ce qui garde | portée | limite écrite |
|---|---|---|
| `scripts/githooks/pre-commit` | tout auteur qui commit dans un clone **armé** — agent comme éditeur de texte | `--no-verify` reste ouvert : **un garde, pas une serrure**. le propriétaire reste maître de son document |
| `core.hooksPath` | ce clone-ci (**armé et vérifié** : `git rev-parse --git-path hooks/pre-commit` → `scripts/githooks/pre-commit`) | réglage **local au clone** : dans un clone neuf le garde est **inerte** tant qu'on ne l'arme pas |
| ~~`run-marathon.ps1` (bloc registre)~~ | **RETIRÉ le 20.08** (`RETEST` `P2` l.153) | le superviseur **ne relit jamais son fichier tant qu'il vit** : bloc écrit à 19:07:18, processus démarré à 02:50:25 → **inobservable par tout worker**. Un garde que personne ne peut éprouver n'est pas un garde. Ce qui est PERDU et assumé : plus de ré-armage automatique |
| banc `n298` ⑪ | fait **rougir la suite** si `core.hooksPath` est désarmé | c'est le filet du filet : il voit le désarmage, pas le doublon ; son message porte la commande qui arme |
| banc `n298` ⑫ | **mesure le prix** de l'absence d'armage : même doublon, même crochet livré, clone **non armé** → `git commit` **passe** (`status 0`) | ne protège rien : il **chiffre** ce que ⑪ garde, pour que la limite ne redevienne jamais une supposition |
| `szenario.28` § 1.4 | second filet, **même implémentation** (plus de regex recopiée) | ne sort qu'au bout de la suite — c'est le retard que ce défaut corrige |

**PREUVE** : `SZENARIEN.md` l. 23900 · différentiel sur le VRAI document via un
index temporaire — `EXIT=0` propre, `EXIT=1` sur `(155)` avec ses lignes réelles
**696 et 3499** — et **empreinte du Wortlaut identique avant/après**
(`0b02c0470ead2ef4bfe33f958b5168cddb7f8722`) : l'invariant a été prouvé **sans
que le document soit touché**.

---

## `SINGLE_SOURCE` — LE TEXTE DE L'ÉTIQUETTE (`n°299`, 20.08.2026)

**ÉTAT : PROUVÉ.** Le fait « *le texte que l'homme lit sur l'objet et retape
quand le scan échoue* » avait **trois** producteurs indépendants ; il en a
**un**.

| garde | ce qu'il tient | ce qu'il ne tient pas |
|---|---|---|
| `material/logic.js#matEinheitCode` | l'**unique** fabrication du texte `M-XXXXXX-00N`, sortie par la porte publique du module | il ne décide pas *combien* d'unités existent — c'est `#qrEinheiten` |
| banc `n299` ⑩ | les **trois** écrans nommés appellent l'autorité | ne verrait pas un **quatrième** écran : c'est le rôle de ⑪ |
| banc `n299` ⑪ | balaie **tout `src/`** : plus une seule main ne fabrique un code d'unité (`padStart(3` voisin de `matArtikelCode`) | exclut à dessein le `N-007` des Nachträge (`projekte/logic.js`), **autre** autorité |
| banc `n299` ⑫ | l'autorité sort par `material/index.js` — un 4ᵉ écran ne peut l'atteindre **que** par là | — |
| banc `n299` ⑦ | les **deux faces** d'une étiquette (texte lisible ↔ `matDeepLink`) rendent le **même** couple article + unité | ce ne sont **pas** un doublon d'autorité : deux encodages, un seul objet |

**CE QUI N'ÉTAIT PAS UN DÉFAUT, ET COMPTE QUAND MÊME.** Les trois copies
disaient la **même** chose le 20.08 — l'écran l'a confirmé de bout en bout.
L'invariant n'a pas été **violé** : il était **indéfendable**, faute d'un banc
qui compare les surfaces *l'une à l'autre*. C'est la forme dont le `n°287`
était né. Un invariant que rien ne peut éprouver n'est pas tenu — c'est la
même leçon que la ligne `P2` l.153, appliquée cette fois à du code métier.

**PREUVE** : `SZENARIEN.md` § RETEST `P3` l.143 · rouge-avant `COPIES_AVANT=3`
→ **0** · les trois surfaces citées à l'écran sur `index-D2VB697X.js` :
planche `M-DAFD86-001 · M-DAFD86-002 · M-DAFD86-003`, fiche de lecture
`📦M-DAFD86-002`, fiche salarié `📦M-DAFD86-002`.

**RESTE OUVERT, ET NOMMÉ** : `lib/globalSuche.js` n'indexe pas le code
d'unité — la recherche globale **refuse le code que l'application vient
d'imprimer** (ligne `P2` l.154). L'autorité est unique ; **un consommateur
manque**, ce qui est un défaut de famille (iii), pas de `SINGLE_SOURCE`.


---

## `n°300` — INVARIANTS TOUCHÉS

* **SINGLE_SOURCE** — ✅ **PROUVÉ, ET IL A GAGNÉ UN NŒUD.** La lecture d'un code
  avait autant d'auteurs qu'il y a de surfaces qui la font : le scan la
  possédait, les trois recherches ne la faisaient **pas du tout** (elles
  comparaient des chaînes). Il y a désormais **une** autorité de lecture
  (`scanTreffer`) et **une** autorité d'écriture (`matEinheitCode`, `n°299`),
  et le banc ⑫ interdit à une surface de s'en passer. **Corollaire mesuré** :
  le jour où la règle du suffixe changera, les **quatre** consommateurs
  suivront ensemble — c'est structurel, plus une coïncidence.
* **IDENTITY** — ✅ **PROUVÉ À L'ÉCRAN.** L'objet que l'homme tient dans la main
  garde **le même nom d'un écran à l'autre** : l'étiquette dit
  `M-DAFD86-002`, la loupe répond `M-DAFD86-002`, la fiche s'ouvre sur
  `P-TEST40-Kegel · Einheit 2` et affiche `📦M-DAFD86-002`. Avant ce tick, le
  même homme, avec le même objet et le même texte, obtenait « Nichts
  gefunden. » — l'objet perdait son identité en franchissant une porte.
* **MONEY / MATERIAL / TIME / STATUS** — **non touchés, et c'est vérifié, pas
  supposé** : aucune écriture de tout le tick (307 `GET`, zéro `POST`/`PATCH`),
  aucun mouvement de stock booké, `4 im Lager · 6 draußen · Bestand gesamt 10`
  identique avant et après sur `P-TEST40-Kegel`.

---

## RETEST `P2` l.155 — le `n°287` rejoué sur le chunk neuf · 20.08.2026

* **IDENTITY** — ✅ **RE-PROUVÉ SUR LE BUILD COURANT**, et par les deux
  moitiés opposées de la même règle. **Un objet, un nom** : le texte
  `M-DAFD86-002` que l'application imprime sous le QR rouvre exactement
  `📦 P-TEST40-Kegel · Einheit 2`, dont le corps réaffiche `📦M-DAFD86-002` —
  l'objet traverse la porte sans rien perdre. **Deux objets, deux noms** :
  `M-MAGNET` désigne `FA Magnet` **et** `Gleismagnet bis 1000 Hz`, et l'écran
  **les nomme tous les deux au lieu d'en élire un**. C'est l'invariant dans
  son sens fort : l'application n'a pas le droit de **fabriquer** une identité
  unique là où la donnée en porte deux. La collision elle-même reste **non
  réparée** — la nommer est le devoir de l'app, la corriger est une décision
  de le propriétaire sur ses Stammdaten.
* **MATERIAL** — ✅ **INTACT, MESURÉ AUX DEUX BOUTS** :
  `Bestand gesamt 10 = 4 im Lager + 6 draußen`, sur `P-TEST40-Kegel`, avant
  comme après les trois gestes, avec `🚧 T12-C 6` inchangé. Aucun mouvement
  n'a été booké : la garde `🚫 Diese QR-Einheit ist bereits im Lager` a été
  **lue**, jamais franchie.
* **MONEY / TIME / STATUS** — **non touchés, et vérifié plutôt que supposé** :
  **937** appels `/rest/v1/` sur tout le tick, **937 `GET`**, **zéro**
  `POST`/`PATCH`/`PUT`/`DELETE`. Une unité de lecture qui n'écrit rien, c'est
  une propriété qu'on **prouve au réseau**, pas qu'on affirme.
| MATERIAL | Conservation du matériel (re-preuve) | stock0 + entrées − sorties + retours = stock1 | **RETEST `P3` l.148 — semis P-RETEST-l148, 20.08** : quatre états successifs sur `P-TEST40-Kegel` (bestand **10**) — sol `4 im Lager · 6 draußen` → Ausgabe 2 → `2 · 8` → Ausgabe 1 → `1 · 9` → Rückgabe 3 → `4 · 6`. **La somme fait 10 aux quatre états**, et `4 − 3 + 3 = 4`. Lu à **trois écrans indépendants** : carte `📦 Artikel`, KPI `📊 Übersicht` (`MENGE DRAUSSEN` 6→9→6), tableau `INVENTAR — LAGERBESTAND (25)` (`10 Stück · 9 draußen · 1 verfügbar · Mindest 3`). **Rien n'a fui vers la position voisine** : `T12-C` est restée `6 draußen · noch bei Alex Nguefack · 6` mot pour mot du début à la fin | 2026-08-20, `index-CFQtxrWI.js` | **PROUVÉ** |
## `n°301` — INVARIANTS TOUCHÉS : AUCUN EN VALEUR, UN EN ACCÈS

`MONEY` / `MATERIAL` / `TIME` / `IDENTITY` / `SINGLE_SOURCE` : **intacts et non re-prouvés par ce tick** — motif : **zéro écriture** (996 appels réseau, tous `GET`, tous `[200]`). Aucun euro, aucune pièce, aucune heure, aucune identité n'a été lue autrement ni écrite. Un tick qui n'écrit pas ne peut pas casser un invariant de conservation, et prétendre le « re-prouver » ici serait de la décoration.

`STATUS` : **touché en ACCÈS, pas en valeur.** Une modale dont le bouton de fermeture est hors d'atteinte est une **transition d'état bloquée à l'écran** — l'objet garde son statut, mais l'homme ne peut plus rendre la main sans quitter la vue par la barre latérale. La correction rend la sortie ; aucun statut d'aucun objet n'a changé.

**Invariant neuf, posé par ce défaut et gardé par le banc `n301`** :
> **ACCÈS** — *tout déclencheur monté à l'écran doit être ATTEIGNABLE par le geste qu'il annonce.* Un `onClick` correct qui ne reçoit jamais son clic est un défaut de famille (iii), au même titre qu'un handler absent. Mesure : `document.elementFromPoint` au centre du bouton doit rendre le bouton lui-même.
Ce que le banc garde : la condition **structurelle** qui rendait l'invariant infaisable (`.content>*` bloc conteneur des `position:fixed`), plus le recensement de la famille sur toute la feuille.


## 20.08 · `n°302` — INVARIANT `IDENTITY` : UN FAIT SUR QUELQU'UN NE NAÎT QUE DE LUI

**Énoncé** : quand l'application écrit qu'une personne a **lu**, **vu**, **compris** ou **signé**, cette écriture ne peut naître que de la présence de cette personne. Une vue ouverte **au nom** de quelqu'un d'autre n'en produit aucune.

**Pourquoi c'est un invariant et pas un droit** : un droit se discute (`Q7` en discute), un fait faux ne se discute pas. « Il l'a lu » quand il n'était pas là est faux sous toutes les branches de `Q7`.

**Portée mesurée** : trois portes dans la vue empruntée (chat, cloche, Schwarzes Brett) ; une quatrième écriture automatique inspectée et **exclue** avec motif (le message d'anniversaire — un message *vers* lui, pas un acte *de* lui).

**Ce que le banc garde** (`n302`, 16 assertions) : la règle et son repli (`undefined`/`null`/`""` = sa propre vue, jamais un silence par accident), le branchement des trois portes, l'**intégrité des actes métier** (Bestätigen/Ablehnen inchangés — la garde ne doit pas déborder sur un droit), et le compteur réel : `30` restent `30` sous des yeux étrangers, `30` deviennent `29` dans sa propre vue.

**Non re-prouvés ce tick, et c'est dit** : `MONEY`, `MATERIAL`, `TIME`, `SINGLE_SOURCE` — motif : **zéro écriture** de tout le tick, aucun euro, aucune heure, aucune pièce n'a bougé. Le prétendre serait de la décoration.


## 21.08 · TEST 60 · INVARIANT `MATERIAL` — REFERMÉ À L'UNITÉ PRÈS SUR LE BUILD COURANT

**Énoncé** : `stock0 + entrées − sorties + retours = stock1`.

**Mesuré**, `SH2 Scheibe` unité 1, en trois temps sur `index-DOh7t1Rx.js` :
**37 im Lager · 0 draußen** → *Ausgabe 1* → **36 im Lager · 1 draußen**
(`Bestand gesamt: 37` **inchangé**) → *Rückgabe 1* → **37 im Lager**. Le total
ne bouge jamais ; seule la **répartition** bouge. Deux lignes au
`JOURNAL — MATERIALBEWEGUNGEN (85)`, horodatées et signées de l'opérateur.

**Et l'invariant vaut aussi pour ce qui N'A PAS bougé** : `P-TEST40-Kegel` lu
au début et à la fin — **4 im Lager · 6 draußen · gesamt 10**, `🚧 T12-C 6` —
identique à la fiche du 20.08. Une clôture qui déplace une pièce doit prouver
que **les autres** n'ont pas bougé.

**`STATUS` (touché, prouvé)** : la même unité ne peut pas être « déjà sortie »
et « sortable » en même temps — les deux boutons du sheet sont `disabled` en
**alternance stricte**, jamais tous les deux ouverts, jamais tous les deux
fermés.

**Non re-prouvés ce tick, et c'est dit** : `MONEY`, `TIME`, `IDENTITY`,
`SINGLE_SOURCE` — aucun euro, aucune heure, aucune identité n'a été touchée.

## TEST 62 — REFUS DU MATÉRIEL · 21.08.2026

**`MATERIAL` — REFERMÉ À L'UNITÉ PRÈS.**
`stock0 + entrées − sorties + retours = stock1` :
**4** im Lager **+ 2** (retour du refus) **= 6** ; dehors **6 − 2 = 4** ;
**gesamt 10 → 10**. Mesuré sur l'écran 📦 Artikel **avant** et **après**, et
recoupé par le KPI `MENGE DRAUSSEN` (6→4) et par le compte du salarié
(`NOCH BEI MIR` 6→4). Aucune pièce inventée, aucune perdue, aucune comptée
deux fois.

**`STATUS` — PROUVÉ, ET PROUVÉ EXCLUSIF.**
Le même objet ne peut pas être « en attente » ici et « refusé » là. Après le
refus : l'Ausgabe d'origine porte `annahme: "abgelehnt"` et **perd** son
bouton `⚠ Nicht angekommen` (on ne peut plus déclarer « jamais arrivée » une
remise refusée) ; le Protokoll écrit la transition **`Ausgabe in Prüfung →
abgelehnt`** ; l'Echtzeit ne la compte plus « unterwegs ». **Le témoin T12-B,
non refusé, garde son statut `UNTERWEGS` et son bouton** — la transition
frappe l'objet visé, pas son voisin.

**`IDENTITY` — TENU DU CÔTÉ DE L'ACTE, ENTAMÉ DU CÔTÉ D'UNE LIGNE DE PLAN.**
Tenu : l'acteur du refus est **Alex Nguefack** sur les quatre surfaces
(Journal `erfasst von`, Protokoll `👤`, cloche, son propre Verlauf) — jamais
l'e-mail de l'opérateur. **Entamé** : la ligne « Plan (Mosaik) »
`P-TEST40-Kegel · T12-C` nomme désormais `T14-MA-B`, qui a **tout rendu**,
là où Alex Nguefack détient les 4. **`IDENTITY` est donc RE-OUVERT sur ce
lecteur précis** (`materialPlanStatus` l. 1049-1051) et sa revalidation est
enfilée en `P2` (`RETEST-QUEUE` l.160).

**Non re-prouvés ce tick, et c'est dit** : `MONEY`, `TIME`,
`SINGLE_SOURCE` — aucun euro, aucune heure, aucune autorité de calcul n'a
été touchée par un refus de matériel.


## `n°303` — LA VUE EMPRUNTÉE REGARDE (21.08 · Wortlaut 162)

**`IDENTITY` — RE-PROUVÉ, ET C'EST L'INVARIANT DE CE TICK.** « Un fait sur
quelqu'un ne naît que de lui. » Le `n°302` l'avait tenu pour la LECTURE ; le
`n°303` le tient pour l'ACTE. Mesuré à l'écran sur DEUX salariés, six onglets,
quatre sous-écrans : **1 521 appels `/rest/v1/`**, **7 écritures en tout**, et
**pas une seule sur un objet de `T4-MA-STORNO` ou d'`Alex Nguefack`** — les six
`PATCH` portent `state:dispoprofiles`, l'annuaire des accès **Dispo**, corps lu
et cité (sept e-mails de profils, aucun salarié). C'est le visiteur sous SON
nom, ce que le Wortlaut 162 ② préserve nommément.

**`MATERIAL` — TENU À L'UNITÉ PRÈS, SANS RIEN TOUCHER.** `Alex Nguefack` :
`4 Teile bei dir · P-TEST40-Kegel · T12-C · seit 20.08.2026, 08:40` à l'entrée
et à la sortie de la visite. Les trois issues de la remise témoin `T12-B` sont
inertes : le stock ne peut plus bouger sous des yeux étrangers.

**`STATUS` — TENU, ET PROUVÉ AUX DEUX BOUTS AU BANC.** `bestaetigung/logic.js#
statusFuer` rend **`offen`** quand la garde refuse et **`bestaetigt`** quand
c'est lui ; à l'écran, `✕ Ablehnen` est `disabled` et « ✓ Plan bestätigt ·
danke » reste affiché — le statut se LIT, il ne se change plus.

**NON RE-PROUVÉS, ET C'EST DIT** : `MONEY`, `TIME`, `SINGLE_SOURCE`. Aucun
euro et aucune heure n'ont été touchés — mais ils n'ont pas non plus été
re-mesurés dans ce tick, et l'absence de mouvement n'est pas une preuve de
justesse.

**INVARIANT DE CE TICK, ÉCRIT POUR L'AVENIR** : *deux décisions nées du même
drapeau ne divergent jamais.* Le banc `n303` ⑦ vérifie que
`maAnsichtSchreibrecht(v).darfSchreiben === maAnsichtLesequittung(v).quittiert`
pour toute valeur de `v`. Le jour où quelqu'un assouplira l'une des deux, le
banc le dira — c'est le garde-fou qui empêche la règle de se dédoubler.


### `n°304` (21.08) — MATERIAL prouvé par un aller-retour complet, sous la main de la GF

| id | invariant | formule / question | unités qui le prouvent | dernière preuve | état |
|---|---|---|---|---|---|
| MATERIAL | `stock0 + entrées − sorties + retours = stock1` | l'aller-retour le plus long qu'un écran permette : **Ausgabe → Storno → suppression des deux lignes** rend-il EXACTEMENT le sol ? | `n304` (banc ⑮⑲) + écran | **écran** : `P-TEST40-Kegel` **6 im Lager · 4 draußen** → 5·5 (Ausgabe) → **6·4** (Storno) → **6·4** (nettoyage) ; `JOURNAL — MATERIALBEWEGUNGEN` **86 → 87 → 88 → 87 → 86** ; `🖨 Etiketten drucken` **17 → 47 → 17**. **banc** : Lager 6 → 10 après Storno, et le REJEU du Storno ne rend pas la menge deux fois (idempotence). | **PROUVÉ** |
| IDENTITY | un fait sur quelqu'un ne naît que de lui — et un acte porte le nom de qui l'a fait | les six écritures de ce tick nomment-elles leur auteur ? | `n304` (banc ⑯⑰⑱, KETTE `dispoName` → `repository`) + écran | **écran** : Audit **(98) → (104)**, SIX lignes, toutes `wilfried_r@yahoo.fr` — jamais « Administrator », jamais « Master », jamais un rôle. `roles.js#dispoName` est l'unique source du nom tendu au magasin. | **PROUVÉ** |
| STATUS | le même objet ne peut pas être actif ici et annulé là sans transition tracée | une Ausgabe stornée disparaît-elle, ou reste-t-elle avec son statut ? | `n304` + écran | **écran** : la Buchung d'origine RESTE au Journal, marquée **STORNIERT**, et une **STORNO-RÜCKBUCHUNG** distincte porte la compensation — deux lignes, une transition lisible. | **PROUVÉ** |

NON RE-PROUVÉS CE TICK, et c'est dit : **MONEY**, **TIME**, **SINGLE_SOURCE** au sens des
montants — ce tick n'a touché ni euro ni heure.

### `MATERIAL` — re-prouvé au `n°305` (21.08), et c'est l'invariant du tick

Aller-retour complet par des gestes d'application : **transfert** de 1 `P-TEST40-Kegel` de `T12-C` vers
`T6-BAU-AUSFALL`, puis **suppression** des deux mouvements engendrés. Le sol revient **exactement** :
`10 Stück · 4 draußen · 6 verfügbar` avant **et** après, `AKTUELL DRAUSSEN 4`, `LAGERWERT 600,00 €`,
Journal **86 → 88 → 87 → 86**, `RÜCKGABE-RADAR` **0 → 1 → 0**, KPI `ÜBERFÄLLIG` **0 → 1 → 0**.
Pendant le transfert, la conservation tient à chaque instant : `T12-C` **4 → 3** et `T6-BAU-AUSFALL` **0 → 1**,
somme **4** inchangée (`RÜCKGABEN OFFEN` passe de 1 à 2 positions, jamais de 4 à 5 pièces).

### `IDENTITY` — tenu

Trois actes administratifs, trois lignes d'Audit (**104 → 107**), **toutes** `wilfried_r@yahoo.fr` — jamais un
rôle, jamais « Administrator ». Chaque suppression a exigé son motif (bouton désarmé sans lui).

### `SINGLE_SOURCE` — un progrès et une dette, les deux nommés

**Progrès** : « überfällig » a désormais **une** définition, dans `offeneRueckgaben`, et les quatre écrans qui la
nomment disent la même chose. **Dette** : le `Zahlen-Cockpit` affiche une métrique **« Rückgabe-Radar »** calculée
par une **autre** fonction (`rueckgabeRadar`, sur le Verlauf du plan). Les deux rendent `0` aujourd'hui — mesuré,
pas supposé — mais ne peuvent pas rester d'accord. Enfilé `P2`, porté à `DATA-LINEAGE`.

**Non re-prouvés ce tick, et c'est dit** : `MONEY`, `TIME`, `STATUS` — aucun euro, aucune heure, aucune transition
de statut métier n'a été touchée.

---

## `n°306` (21.08.2026) — `IDENTITY` ET `SINGLE_SOURCE`, RE-PROUVÉS SUR « QUI DÉTIENT »

**`IDENTITY` — RE-PROUVÉ, et c'est la clôture de la ré-ouverture du TEST 62.** L'invariant dit :
*« le même employé/objet garde une identité cohérente à travers les modules »*. Il était **violé en
production** : la même position `P-TEST40-Kegel × T12-C`, le même jour, sur le **même tableau**, portait
DEUX noms — `T14-MA-B` sur la ligne de plan, `Alex Nguefack` sur la ligne de porteur. Et le nom faux
était le nom d'un homme qui avait rendu sa pièce **quatre minutes** après l'avoir prise.

Après le `n°306`, mesuré à l'écran sur `index-BnxFKHir.js` :

| surface | ce qu'elle disait | ce qu'elle dit |
|---|---|---|
| ligne « Plan (Mosaik) » (Echtzeit-Übersicht) | `T14-MA-B` | **`Alex Nguefack`** |
| `Material ▸ Woche` KW 07, bloc `T12-C` | `T14-MA-B` | **`Alex Nguefack`** |
| `Wochenplan` KW 07, Kasten `T12-C` | `T14-MA-B` | **`Alex Nguefack`** |
| ligne `ZUGEWIESEN` (même tableau) | `Alex Nguefack · 4` | **inchangée** |
| `RÜCKGABEN OFFEN` + contact 💬 | `noch bei Alex Nguefack · 4` | **inchangée**, lien vers **son** numéro |

Un homme, un nom, une quantité — et le contact que l'écran arme est celui de la personne qui détient.

**`SINGLE_SOURCE` — UN PROGRÈS NET, SANS DETTE NEUVE.** Le fait « qui détient encore une position »
avait **six** lecteurs dans le dépôt ; **cinq** lisaient déjà l'autorité `#traegerAnteile` (n°264,
n°265, n°294, n°295), le sixième — `#materialPlanStatus` — la re-dérivait à sa façon. Il la lit
désormais. **Balayage de famille fait au dépôt : une seule occurrence, corrigée**, et le banc SOURCE ⑩
EXIGE que les cinq lecteurs y passent et que `letzterEmpfaenger` ne renaisse ni comme fonction ni comme
appel — sans quoi un septième naîtra demain à côté.

**`MATERIAL` — TENU, ET SANS RIEN TOUCHER.** Le tick n'a créé aucun objet, bougé aucun mouvement,
écrit aucune ligne (**779** appels réseau, **tous `GET`**). Les quatre KPI sont identiques au boot :
`1 ARTIKEL DRAUSSEN · 1 BAUSTELLEN MIT MATERIAL · 4 MENGE DRAUSSEN · 0 ÜBERFÄLLIG`. Au banc, ⑥ exige
`anteile + rest = draußen` : le nom affiché est une **répartition**, jamais un total.

**`STATUS` — effleuré, et dit** : la position reste `bei Mitarbeiter` avant comme après ; la seule
transition possible ouverte par le correctif est `bei Mitarbeiter → auf Baustelle` quand plus personne
ne détient nommément (banc ③). Cette branche **existait déjà** et n'a pas été inventée.

**Non re-prouvés ce tick, et c'est dit** : `MONEY`, `TIME` — aucun euro, aucune heure n'a été touchée.

---

## `SINGLE_SOURCE` — 21.08.2026, RETEST `P2` l.165 : **une dette NOMMÉE, PROUVÉE À L'ÉCRAN, NON RÉSOLUE**

**Fait métier concerné** : « combien de matériel est en retard de retour ».

**Constat** : **deux** calculs indépendants portent à l'écran le **même nom**, « Rückgabe-Radar ».

| | autorité | population | « depuis quand » | consommateurs |
|---|---|---|---|---|
| ① | `material/logic.js#offeneRueckgaben(...).filter(ueberfaellig)` | (article × Baustelle) de l'**inventaire du Lager**, d'après les **mouvements QR** | `seit` = la sortie la plus ancienne qui couvre encore ce qui est dehors | `Material ▸ Bestand & Radar` · KPI `ÜBERFÄLLIG` · puce `⏰` · `MaterialWaechter` · `BaustellenPostfach` · **digest** `GfCockpit` l.99 |
| ② | `material/logic.js#rueckgabeRadar` (l.306) via `materialKachel` (l.1949) | **une ligne de plan par NOM de matériel**, la dernière | `v.monday` = **le lundi de la semaine planifiée** | **tuile** `GfCockpit` l.97 → `📦 Materialwirtschaft` |

**PREUVE À L'ÉCRAN, 21.08, chunk `index-BnxFKHir.js`, profil ADMINISTRATOR** — semis
`P-N307-PLANRADAR` (ligne de plan `KW 33`, `T8-BAU-KASKADE`, `Mo 10.08.26`, `auf Baustelle`, hors
inventaire) :

- ② → **`5 Positionen · ⚠ Rückgabe-Radar: 1`**
- ① → **`RÜCKGABE-RADAR (0)` · « Nichts überfällig: alles zurück… »**
- digest de ①, **dans le même composant `GfCockpit.jsx`** → **muet**

Les deux valeurs sortent du même écran, à la même seconde, sous les yeux de la même personne.
Sens inverse déduit du code (non photographié, et c'est dit) : `materialBestand` ne retenant qu'**une**
ligne par NOM, ② restera à `0` jusqu'au **22.02.2027** pour `P-TEST40-Kegel` là où ① alarmera dès le
**27.08.2026 ~12:44**.

**ÉTAT DE L'INVARIANT : `SINGLE_SOURCE` NON TENU sur ce fait, et la dette est ÉCRITE plutôt que
compensée.** Elle n'est pas réparée ce tick parce que la réparer exige de décider **qui est relancé
pour quel matériel** — une règle de métier. **`Q9` OUVERTE, sujet gelé, aucun `n<NNN>` nommé.**

**AUTRES INVARIANTS DU TICK** :

- **`MATERIAL` TENU, et re-mesuré** : `ARTIKEL IM LAGER 25` · `AKTUELL DRAUSSEN 4` · `UNTER MINDEST 0`
  · `LAGERWERT 600,00 €` · `P-TEST40-Kegel 10 Stück · 4 draußen · 6 verfügbar` — **identiques au boot
  et à la clôture**. Aucune écriture sur `state:material` : `stock0 = stock1`, aucune entrée, aucune
  sortie, aucun retour.
- **`MONEY` : non touché** — aucun euro n'a bougé, `LAGERWERT` immobile ; l'invariant n'est ni prouvé
  ni entamé par ce tick.
- **`TIME`, `IDENTITY`, `STATUS` : non re-prouvés**, et c'est dit. Aucune heure, aucun homme, aucune
  transition de statut n'a été traversé.
- **Traçabilité des écritures** : **7** `PATCH`, toutes `[200]`, toutes sur `app_state` clé
  `plan:week:*` — 5 pour le semis et sa suppression, **2 avouées** pour une erreur de cible réparée à
  l'identique (sélecteur de **jour** de `P-TEST17-MATERIAL` pris pour celui de la semaine :
  `Mi → Di → Mi`). Un aller-retour se paie deux écritures ; le compteur le prouve, il ne le cache pas.

---

## Tick `n°307` — 21.08.2026

**`IDENTITY` — LA FAILLE MESURÉE, PUIS FERMÉE (re-mesure écran en attente).** « Le même
collaborateur garde une identité cohérente d'un module à l'autre. » Mesuré en production : tant que
deux sessions du même accès portaient deux profils, la **FONCTION** de cette personne dans l'annuaire
partagé changeait toute seule, une fois par cycle de balayage, indéfiniment (`3474…3481`). Le
Showroom, qui adresse un message à une fonction, la voyait donc **clignoter**. Le correctif `n°307`
retire la cause ; **l'invariant n'est pas re-prouvé à l'écran** — c'est exactement ce que la ligne
`RETEST-QUEUE` l.10 garde `OPEN`.

**`STATUS` — non touché** : aucun objet métier ne change d'état ici.

**`MONEY` · `MATERIAL` · `TIME` — non touchés, et non re-prouvés.** Aucune écriture de tout le tick
en dehors de `state:dispoprofiles` (journal réseau filtré : tous les `PATCH` observés portent sur
cette seule clé).

**`SINGLE_SOURCE` — une dette NOMMÉE, portée au `DATA-LINEAGE`** : `drole` existe à trois niveaux
(autorité `konten.droles`, fait de session `session.drole`, copie partagée
`state:dispoprofiles[email].drole`). Le correctif ne fusionne rien : il empêche une session de
corriger le fait d'une autre. Ce qui reste — « une personne à plusieurs profils occupe-t-elle une ou
plusieurs fonctions pour le Showroom ? » — est **une règle de métier qui appartient à le propriétaire** ; la
sémantique d'aujourd'hui (la dernière fonction établie) est conservée **telle quelle**, donc rien
n'est décidé et rien ne bloque.

---

## `IDENTITY` — **RE-PROUVÉ À L'ÉCRAN** (21.08.2026, re-mesure du `n°307`, chunk `index-BWey5M1p.js`)

L'invariant était **mesuré puis fermé dans le code, sans preuve d'écran** — c'est ce que la ligne
`RETEST-QUEUE` l.10 gardait `OPEN`. Il est maintenant **prouvé en production, sur le terrain même du
défaut** : deux sessions du même accès, l'une `Geschäftsführung`, l'autre `Administrator`, **sans un
seul geste pendant ~110 s**.

- La **FONCTION** de la personne dans l'annuaire partagé **ne bouge plus toute seule** : une écriture
  — celle qui **établit** le profil de la session neuve (`3483 → 3484`) — puis **onze balayages `GET`
  et ZÉRO `PATCH`** du côté de l'autre session, qui voit un rôle qui n'est pas le sien et **ne le
  corrige pas**. Avant : `3474·3476·3478` contre `3475·3477·3479·3481`, un pas chacun par tour, sans fin.
- Le **consommateur** de cette identité, le `Showroom`, a été relu **deux fois — sous `chefin` puis
  sous `master` — et rend caractère pour caractère la même chose** : `AN — PERSONEN` **6**
  (`praddimitri` · `leotachum` · `ulrich.dumez` · `medsonskeitchs` · **`Asaph Nana`** ·
  `yannickfoko91`), `AN — FUNKTIONEN` **5** (`🪪 Verwaltung` · `✅ LN-Management` · `🎯 Teamleiter` ·
  `💶 Lohnbuchhaltung` · `📦 Materialwirtschaft`). **La fonction ne clignote plus.**
- L'identité **nominale** tient aussi : `Asaph Nana` s'affiche par son **NOM** quand les six autres
  n'ont que leur e-mail — `dispoName` lit `p.name`, et le correctif l'a bien préservé à travers les
  deux écritures du tick.

**`SINGLE_SOURCE` — la dette reste NOMMÉE, telle quelle** : `drole` vit toujours à trois niveaux
(`konten.droles` autorité, `session.drole` fait de session, `state:dispoprofiles[email].drole` copie
partagée). Rien n'a été fusionné ce tick, et rien ne devait l'être : « une personne à plusieurs
profils occupe-t-elle une ou plusieurs fonctions pour le Showroom ? » est **une règle de métier qui
appartient à le propriétaire**. La sémantique d'aujourd'hui — *la dernière fonction établie* — est conservée
sans y toucher.

**`MONEY` · `MATERIAL` · `TIME` · `STATUS` — non touchés, non re-prouvés**, et cette fois la preuve
en est chiffrée : **1 583 appels `/rest/v1/`, une SEULE écriture de tout le journal** (`0 POST`,
`0 PUT`, `0 DELETE`, `1 PATCH` sur `state:dispoprofiles`).

- **`n°308` · §39 PAS DE BRUIT — tenu, et c'est le cœur de la décision de le propriétaire.** La relance automatique **à un homme** n'a PAS été étendue au critère d'ancienneté (Wortlaut 163 ① : « un automate n'accuse pas un homme sur une heuristique »). 65 salariés n'ont reçu aucune sommation nouvelle. Prouvé au banc dans les DEUX modules (`n308 ⑬⑰`, `n305 ⑬`) ; à l'écran, la contre-épreuve montre `VORSCHLÄGE DES RADARS (0)` sur une position qui ne remplit aucun des deux motifs — la porte ne s'est pas ouverte plus large qu'annoncé.
- **`n°308` · IDENTITY — non atteint** : le Vorschlag continue de nommer les porteurs par `positionsTraeger` (`n°294`) ; aucune règle d'identité n'a bougé.
- **`n°308` · MATERIAL — non atteint et VÉRIFIÉ** : aucun mouvement écrit ce tick, `MENGE DRAUSSEN 4` avant et après, `stock0 = stock1`.
- **NON touchés ce tick** : `MONEY`, `TIME`, `STATUS`. `SINGLE_SOURCE` : **renforcé** (voir DATA-LINEAGE — `grund` a désormais deux lecteurs et toujours un seul calcul).

## 21.08.2026 — RETEST `P2` l.7, branche `einsatz` (`n°308`)

- **`MATERIAL` — PROUVÉ, pas supposé.** Total `P-TEST40-Kegel` = **10** aux
  cinq mesures du tick : `6 Lager + 4 dehors` → `6+4` → `6+4` → `7+3` →
  `6+4`. `stock0 + entrées − sorties + retours = stock1` : `6 + 1 − 1 = 6`.
  Quatre mouvements écrits (2 transferts, 1 Rückgabe, 1 Ausgabe), aucune
  pièce inventée ni perdue.
- **`§39 PAS DE BRUIT` — TENU, et c'est le cœur de la preuve.** Les deux
  seules cloches émises l'ont été pour un Einsatz **réellement terminé**
  (`T8-BAU-KASKADE`, plan fini le 15.08), vers un salarié de **campagne**
  (`T4-MA-STORNO`), et **se sont retirées seules** dès que le fait a cessé
  (cloche `84 → 85 → 84`). Le semis laissé dehors sur un Einsatz **ouvert**
  (`T12-A`) n'a déclenché **rien du tout**. **Aucun des 65 salariés réels
  n'a reçu quoi que ce soit.**
- **`IDENTITY` — tenu.** Chaque position a nommé SON porteur sans
  contamination : `T8-BAU-KASKADE → T4-MA-STORNO · 1` et
  `T12-C → Alex Nguefack · 3`, simultanément à l'écran.
- **`SINGLE_SOURCE` — tenu et re-vérifié à l'écran.** `grund` est calculé
  une seule fois (`offeneRueckgaben`) et lu par deux étiquettes
  (`ueberfaelligGrundLabel`, `vorschlagGrundText`) ; sur le même objet, le
  même jour, elles ne se sont pas contredites.
- **`STATUS` — tenu.** Aucune position n'a été à la fois active ici et
  annulée là : la position `T6` a **cessé d'exister** au transfert (et sa
  cloche avec elle), elle n'a pas survécu en double.
- **Non touchés** : `MONEY`, `TIME`.

## n°309 (21.08) — SINGLE_SOURCE, ET RIEN QUE LUI

- **`SINGLE_SOURCE` — c'est l'invariant du tick, et il passe d'ENFREINT à TENU.** Le défaut
  n'était pas deux calculs d'un même fait : c'était **un même nom pour deux faits**, ce que la
  formule « un nom, une autorité » interdit tout autant. Mesuré à l'écran le 21.08 sur
  `index-DfxJyufe.js` : le semis `P-N309-PLANRADAR` fait passer la tuile de la direction de
  `0` à `⚠ 1` **sans déplacer d'un seul cran** `RÜCKGABE-RADAR (0)`, `ÜBERFÄLLIG 0`,
  `RÜCKGABEN OFFEN (2)` ni la cloche `84` — deux populations disjointes, désormais deux noms
  disjoints. Une autorité candidate a même été **supprimée** (`radarWert`, valeur € sans
  lecteur, qui doublonnait `App.jsx` `radarW`).
- **`MATERIAL` — tenu, et par construction.** Le semis est une ligne de **PLAN**, pas un
  mouvement : `stock0 = stock1`. Vérifié aux trois états — `ARTIKEL IM LAGER 25`,
  `AKTUELL DRAUSSEN 4`, `LAGERWERT 600,00 €`, `P-TEST40-Kegel 10 Stück · 4 draußen ·
  6 verfügbar` — **identiques au boot, au semis et à la clôture**. Total `10` inchangé.
- **`§39 PAS DE BRUIT` — tenu.** Cloche `84` du début à la fin : **aucun** des 65 salariés
  réels, ni aucun salarié de campagne, n'a reçu quoi que ce soit pour ce semis.
- **`STATUS` — tenu.** La ligne semée a porté `auf Baustelle` d'un bout à l'autre, puis a cessé
  d'exister ; elle n'a jamais été à la fois vivante ici et supprimée là.
- **`IDENTITY` — non touché** (aucune personne dans la chaîne du plan).
- **Non touchés** : `MONEY`, `TIME`.

## 21.08.2026 — TEST 63 (réception partielle) + défaut `n°310`

- **`MATERIAL` — TENU, et pour la bonne raison.** Une réception partielle est
  une **répartition**, jamais une création : `10 = 6 + 4`. Mesuré sur
  `P-TEST45-partiell` : l'Ausgabe d'origine garde `10` en colonne MENGE, la
  chip dit `teilweise erhalten (6)`, la compensation rend `4` **au Lager**. Le
  `gesamt` de l'article n'a pas bougé. Le code le pose en une ligne
  (`material/repository.js` l.345, `const zurueck = gesamt - erhalten;`) —
  l'écran le confirme sur trois surfaces indépendantes.
- **`IDENTITY` — TENU.** Le mouvement compensatoire est signé
  **`erfasst von Alex Nguefack`** — celui qui a refusé les 4 — et non le Lager
  qui les reçoit. Le refus reste l'acte de son auteur : même règle que le
  `n°157` (ce qui décharge quelqu'un s'inscrit chez lui).
- **`STATUS` — TENU, et la transition est TRACÉE.** L'écriture d'origine ne
  disparaît pas et ne ment pas : `Ausgabe in Prüfung` → `teilweise erhalten`,
  chip ambre chiffrée, et son `⚠ Nicht angekommen` tombe. Différentiel mesuré
  au même écran : le drapeau est porté par **exactement 3 lignes** du journal
  — les 3 remises encore sans réponse, aucune autre.
- **`§39 PAS DE BRUIT` — TENU.** Cloche **84** à l'entrée, **84** à la sortie.
- **PREUVE NEUVE, ET C'EST UN INVARIANT DE DROIT** : le balayage complet des
  **six** onglets de la `Mitarbeiter-Ansicht` a produit **399 `GET` et ZÉRO
  écriture** (`POST`/`PATCH`/`DELETE` = 0). Le verrou du `n°303` ne grise pas
  seulement : **il tient**. Le `n°310` lui a ajouté ce qui manquait — non pas
  la fermeture, mais **le mot qui la nomme**.
- **Non touchés** : `MONEY`, `TIME`, `SINGLE_SOURCE`.


---

## `n°311` (21.08.2026) — « en route » ne demandait pas si la marchandise était rentrée

**INVARIANT `MATERIAL` — ROMPU PUIS RÉTABLI, MESURÉ À L'ÉCRAN.**
`stock0 + entrées − sorties + retours = stock1`, et sa forme lisible dans ce module :
*la somme des lignes QR d'un article vaut son `bestand`*.

| moment | article | somme des lignes QR | `bestand` | verdict |
|---|---|---|---|---|
| **AVANT** (`index-DeWboDsX.js`) | `P-TEST40-Kegel` | **14** (6+1+1+1+3+2) | **10** | ❌ **rompu** — 4 pièces comptées deux fois |
| **APRÈS** (`index-DPnU6gqa.js`) | `P-TEST40-Kegel` | **10** (6+1+3) | **10** | ✅ tenu |
| **A / A′** | `SH2 Scheibe` | **37** puis **37** | **37** | ✅ tenu aux deux bouts du différentiel |
| **B** (remise réellement en route) | `SH2 Scheibe` | **37** (36 + 1 `UNTERWEGS`) | **37** | ✅ tenu — la règle n'éteint pas ce qui EST dehors |

**LE DANGER ÉCARTÉ, CHIFFRÉ** : la veille automatique des 14 jours
(`MaterialVerfolgung.jsx` l. 87-95 → `fehlschlagVerbuchen`, qui rembourse `menge` **sans
plafond `draussen`**) aurait booké **seule**, signée « System (automatisch) », le retour
des 3 remises fantômes les **03.09** et **04.09.2026** : `P-TEST40-Kegel` serait passé
de **10 à 14** sans qu'un homme ait cliqué. Invariant `MATERIAL` détruit par une
horloge.

**`IDENTITY` — re-prouvé, non touché** : les porteurs affichés ne changent pas
(`T12-C · 3 · Alex Nguefack`, `T12-A · 1 · T4-MA-STORNO`) ; le `n°306` tient.
**`STATUS` — tracé** : aucune écriture d'origine n'est effacée ; une remise dont la
marchandise est rentrée **reste dans le journal, avec son statut de registre** — c'est
sa **ligne de stock** qui cesse d'exister, pas son enregistrement.
**Non touchés** : `MONEY`, `TIME`, `SINGLE_SOURCE` (au contraire renforcé : deux
questions, deux fonctions, une seule fois chacune).

**RESTE OUVERT, CONSIGNÉ, NON CORRIGÉ** : `repository.js#uebergabeBestaetigen` construit
sa Rückgabe compensatoire avec `zurueck = gesamt − erhalten`, **sans plafond `draussen`**
— même mécanisme, autre porte. Plus atteignable depuis l'application (l'écran du salarié
ne montre plus les remises fantômes), mais la ceinture manque. Ligne `P2` à la file.

---

## `MATERIAL` — ✅ PROUVÉ **À L'ÉCRAN** SUR LE CAS PARTIEL (21.08.2026, `n°312`, file l.170)

**LA LIGNE CI-DESSUS EST DÉSORMAIS FERMÉE, ET PAS SEULEMENT AU BANC.** Le `n°312` a posé
le plafond sur **les deux** portes (`fehlschlagVerbuchen` **et** `uebergabeBestaetigen`) ;
ce tick l'a **joué en production** sur la seule des deux qui possède une porte d'écran.

`stock0 + entrées − sorties + retours = stock1`, sur `SH2 Scheibe`, corrélation
`P-N312-20260821-001` :

```
37  (sol)
−4  Ausgabe direkt → T10-BAU-CONFIRM          = 33
±0  ⇄ Transfert T10-BAU-CONFIRM → P-TEST13-BAU  (remise depot de 4, UNTERWEGS)
+2  Zurücknehmen au comptoir                  = 35     ← 2 encore dehors sur 4
+2  Fehlschlag-Rückbuchung (LE GESTE MESURÉ)  = 37     ← et NON +4 → 39
```

**LE CHIFFRE QUI JUGE EST LE DERNIER** : `+2`. Avant le `n°312`, cette même porte rendait
`alt.menge` = **4** et le Lager aurait affiché **39** — deux pièces créées de rien, sur un
geste que la veille automatique des 14 jours déclenche **SEULE**, signée
« System (automatisch) », sans personne pour relire.

**ET L'INVARIANT NE SE PAIE PAS EN SILENCE** : l'écart est écrit sur la ligne du journal
(« nur 2 von 4 noch draußen »). Le REGISTRE garde la parole du salarié, le STOCK ne rend
que ce qui est dehors — deux questions, deux réponses (doctrine `n°311`).

**NON-RÉGRESSION LATÉRALE, MESURÉE DANS LE MÊME GESTE** : `P-TEST40-Kegel` reste
**6 im Lager · 4 draußen** (`T12-C · 3`, `T12-A · 1`), KPI global `MENGE DRAUSSEN` de
retour à **4**, `RÜCKGABEN OFFEN (2)`. Aucun euro, aucune heure, aucune identité touchés.

**`SINGLE_SOURCE` — RENFORCÉ ET VÉRIFIÉ À L'ÉCRAN** : la part encore dehors est calculée
**une seule fois** (`logic.js#uebergabeUnterwegsMenge`) et lue par **quatre**
consommateurs qui affichent tous le même `2` — la carte du salarié (`.ma-mat-qty`), la
ligne `ECHTZEIT`, la porte `fehlschlagVerbuchen` et la porte `uebergabeBestaetigen`.
`uebergabeNochUnterwegs` n'est plus qu'une lecture booléenne de ce nombre : plus deux
calculs qui pourraient diverger.

---

## `SINGLE_SOURCE` — ⚠ **UNE DEUXIÈME AUTORITÉ MESURÉE, ET ELLE RESTE OUVERTE** (21.08.2026, file l.171, Q12)

**Fait concerné** : l'urgence d'une notification. **Deux autorités coexistent en
production**, et elles **divergent à l'écran** — ce n'est pas une hypothèse :

- ① la priorité **déclarée** par le producteur (`n.prioritaet`) habille **l'item** ;
- ② un **score dynamique** (`lib/aktionen.js#meldungPrioritaet`, seuils `hochAb 40` /
  `kritischAb 70`) habille **l'en-tête du groupe** ;
- le seul pont entre les deux vaut **25 points** pour un `kritisch` déclaré (donc **sous**
  le seuil) et **0** pour un `wichtig`.

**Mesure du 21.08** : **12 en-têtes / 12** en `p-info` pour **40 items** dont **1
`kritisch` + 39 `wichtig`** — concordance **0/12**. Une escalade `kritisch` se présente
**grise** repliée et **rouge** dépliée.

**ÉTAT : `OUVERT`, ET IL NE SE FERME PAS ICI.** Contrairement au cas du `n°312` — où le
Wortlaut, l'invariant `MATERIAL` et une règle déjà écrite dans le module donnaient la
réponse — **rien n'établit** que ces deux autorités doivent fusionner : elles peuvent
légitimement être **deux faits différents**. Décider serait inventer une règle métier.
→ `FRAGEN-LE PROPRIÉTAIRE` **Q12**, sujet **gelé** ; lignage complet dans `DATA-LINEAGE.md`.
**Aucun autre invariant n'est touché par ce tick** (`MONEY`, `MATERIAL`, `TIME`,
`IDENTITY`, `STATUS` : intacts, aucune écriture en production).

---

## `n°313` (21.08.2026) — INVARIANTS TOUCHÉS

**AUCUN des six invariants globaux n'a été touché**, et ce n'est pas une
formule de politesse : le tick n'a **écrit nulle part**. Réseau du tick
complet — **598 appels `/rest/v1/`, 598 `GET`, 598 `[200]`, ZÉRO `POST`,
`PATCH`, `PUT`, `DELETE`**. Cloche **84 → 84**.

- `MONEY` — intact, aucun euro lu ni écrit.
- `MATERIAL` — intact, aucun mouvement de stock.
- `TIME` — intact, aucune heure.
- `IDENTITY` — intact, aucun compte activé, désactivé ni déconnecté.
- `STATUS` — intact, aucune transition d'objet métier.
- `SINGLE_SOURCE` — **RENFORCÉ, mais pas fermé.** Le fait
  « priorité d'une notification » avait **deux lecteurs qui lisaient trop
  court** (l'habit et le devoir) ; le `n°313` donne à l'habit **une** autorité
  (`prioKlasse`), dérivée des tables que l'application déclare déjà
  (`PRIO_WORT`, l'en-tête de groupe, `TODO_PRIO`) et épinglée contre
  `styles.js` par le banc ①. Le **devoir** (`istOffen`) reste inchangé et
  ignore les mêmes mots : ligne `P2` ouverte, **non tranchée** — voir
  `DATA-LINEAGE` § n°313 pour le motif complet.

⚠ **NE PAS CONFONDRE AVEC L'ENTRÉE `SINGLE_SOURCE` DU 21.08 (l.171 / Q12)** :
celle-là porte sur les **deux autorités de priorité** (déclarée vs score
dynamique) de l'**en-tête de groupe**, et elle reste **`OUVERTE` et GELÉE**.
Le `n°313` n'y a pas touché — les 12 en-têtes ont été re-mesurés `p-info`
après le correctif, identiques à avant.

## `n°314` · INVARIANTS — 21.08.2026

**`MATERIAL` — PROUVÉ, TROIS CYCLES FERMÉS À L'ÉCRAN, article `SH2 Scheibe` :**

| cycle | gestes | stock lu sur la carte 📦 Artikel |
|---|---|---|
| `P-N314-…-001` | `−4` sortie · `+2` comptoir · `+2` Fehlschlag | **37 → 33 → 35 → 37** |
| `P-N314-…-002/003` | `−3` sortie · `+1` comptoir · `+2` Storno | **37 → 34 → 35 → 37** |
| `P-N314-…-004` | `−4` sortie · `+2` comptoir · `+2` Fehlschlag | **37 → 33 → 35 → 37** |

`stock0 + entrées − sorties + retours = stock1` tient au chiffre près à chaque étape.
**Aucune pièce créée, aucune perdue.** Le contrôle croisé du banc (`imLager + draussen =
bestand`) tourne après **chaque** geste de la face KETTE.

**`SINGLE_SOURCE` — RENFORCÉ, ET C'EST L'APPORT DE FOND DE CE TICK.** Le fait « **la
quantité qui rentre au Lager** » avait **trois** lecteurs possibles et **deux** le lisaient :
la porte (plafond, `n°312`) et la carte du salarié (`n°312`). Le troisième — **la phrase qui
promet le retour** — lisait autre chose : l'**identité de l'écriture**. Il lit maintenant la
même autorité, et le banc ⑬ **interdit** qu'un quatrième calcul naisse à côté
(`not.toContain("· ${b.menge||\"\"} ·")`).
⚠ **Ce n'est PAS un fait unique mais DEUX**, et le tick le dit : la part d'**une remise**
(`uebergabeUnterwegsMenge`) et le stand d'**une position** (`artikelStand().jeBaustelle`).
Chacun a **son** geste. Les fondre serait une régression, pas une simplification.

**`MONEY` · `TIME` · `IDENTITY` — non touchés** : aucun euro, aucune heure, aucun rattachement
de personne n'entre dans ce tick.
**`STATUS` — non touché** : `fehlgeschlagen` et `storniert` sont posés exactement comme avant ;
seule la phrase affichée avant le geste a changé.

---

---

## RETEST `P3` l.176 / `n°315` — CE QUI A ÉTÉ TOUCHÉ, ET CE QUI NE L'A PAS ÉTÉ · 21.08.2026

**AUCUN des six invariants n'est engagé par ce défaut ni par son correctif.** Écrit
explicitement, parce que « aucun » doit se prouver comme le reste.

| invariant | verdict | ce qui le prouve |
|---|---|---|
| **MONEY** | **NON TOUCHÉ, MESURÉ** | le semis `P-L176-20260821-001` a été créé avec **`0 €/Monat`** et **aucun contrat**. `MIETE GESAMT / MONAT` = **`2300,00 €`** au sol, **`2300,00 €`** après la suppression ; `LEERSTAND (BEZAHLT, UNBEWOHNT)` = **`2300,00 €`** avant et après. Aucun euro n'est entré dans le champ de ce tick |
| **MATERIAL** | **NON TOUCHÉ** | aucun article, aucune sortie, aucun retour. Le module `material` n'a pas été ouvert |
| **TIME** | **NON TOUCHÉ** | aucune Schicht, aucune Ist-Zeit, aucun Nachweis |
| **IDENTITY** | **NON TOUCHÉ** | aucun Mitarbeiter n'a été créé, modifié, logé ou délogé ; aucun compte activé, désactivé ou déconnecté |
| **STATUS** | **NON TOUCHÉ** | le statut de la maison (`AKTIV` → `VOLL` → `AKTIV`) suit `kapazitaetsBilanz`, il n'est écrit nulle part par le correctif. Aucun objet n'est actif ici et annulé là |
| **SINGLE_SOURCE** | **RENFORCÉ** | le fait « ce logement déborde-t-il ? » avait **un seul** lecteur (l'annonce). Il en a maintenant **deux** — l'annonce **et** le retrait — et ils lisent **la même expression**, `kapazitaetsBilanz(u, zuordnungen, new Date())`, dans la **même fonction**. Aucun second calcul n'a été introduit : le banc ⑦ le vérifie par le cas à deux Zuordnungen, où un juge indépendant se tromperait |

**CE QUI EST PROUVÉ N'EST PAS UNE VALEUR, C'EST UN DEVOIR.** Le `n°315` ne change aucun
nombre : il fait disparaître une phrase qui n'était plus vraie. C'est pourquoi la colonne
« invariants » est vide, et pourquoi le verdict se lit **au badge** (`88 → 86 → 90 → 90 →
88 → 92 → 90`), pas à un montant.

⚠ **UN INVARIANT NON ÉCRIT QUE CE TICK EFFLEURE, ET QU'IL NE PROPOSE PAS D'ÉCRIRE** :
« une cloche affirme un fait vrai à l'instant où on la lit ». Trois familles du même module
la violent encore (`uk-zahlung`, `uk-vertrag`, `uk-belegt-namenlos`), plus les deux
orphelins `FINALTEST-UK-02`. Les quatre lignes sont à la file. **Ériger cela en invariant
global de la campagne serait une décision de portée** — elle n'est pas prise ici.

---

### 21.08 · `n°316` — `MONEY` ENGAGÉ ET RENDU AU CENTIME · `SINGLE_SOURCE` RENFORCÉ (RETEST `P2` l.180)

**`MONEY` — engagé pour de vrai ce tick, contrairement au `n°315` où le semis était à 0 €.**
Le décor comportait un contrat de **1,00 €/Monat** et une échéance de **1,00 €** encaissée.
La valeur a bougé, elle a été **citée à chaque état**, et elle est **revenue au centime** :

| KPI | sol | décor posé | décor défait |
|---|---|---|---|
| `MIETE GESAMT / MONAT` | **2300,00 €** | 2301,00 € | **2300,00 €** |
| `LEERSTAND (BEZAHLT, UNBEWOHNT)` | **2300,00 €** | 2301,00 € | **2300,00 €** |
| `VERTRÄGE: FRIST IM BLICK` | **1** | 3 | **1** |
| `KOSTET FÜR NICHTS · OFFENE MIETEN · FRISTEN` | **(8)** | (12) | **(8)** |
| `KAPAZITÄT GESAMT` | `1/14 · 13 frei · 7.14 %` | idem | idem |
| `OPTIMIERUNG` | **(7)** | (7) | **(7)** |

L'euro encaissé n'est ni perdu ni inventé ni compté deux fois : l'échéance `2026-08` porte
`Soll 1,00 € = Ist 1,00 €`, `Differenz —`, statut **BEZAHLT**. Aucune ligne `offen` ne
subsiste, et les trois `MIETE OFFEN` de production (`800,00 €`, `1500,00 €`, `1000,00 €`)
sont **identiques au sol**.

**`SINGLE_SOURCE` — renforcé, et de la même façon qu'au `n°315`.** Le fait « **cet avis
est-il encore dû ?** » avait **un seul** lecteur : la boucle d'émission. Il en a maintenant
**deux** — l'émission **et** le retrait — qui lisent **la même variable, dans la même
boucle, au même tour** (`const id = …; sollPush(id); lot.push({ id, … })`). Aucun second
juge n'a été créé : c'était le risque principal du correctif, et l'étage ÉCRAN du banc
(cas ⑨) l'épingle à la source. Deux listes séparées auraient fini par diverger — et cette
divergence-là est précisément ce qui laisse une cloche affirmer un fait périmé.

**`MATERIAL` / `TIME` / `IDENTITY` / `STATUS`** — hors champ : aucun stock, aucune heure,
aucune personne, aucune transition d'objet métier n'est touchée. Le `STATUS` du contrat
change (`Aktiv → Beendet`) mais par sa **transition tracée normale** (`⏹ Vertrag beenden`,
motif obligatoire, `eventlog` + `eventlog_archiv` écrits) — pas par un effet de bord.

⚠ **L'INVARIANT NON ÉCRIT DU PARAGRAPHE PRÉCÉDENT — DEUX VIOLATIONS SUR QUATRE SONT
LEVÉES.** « Une cloche affirme un fait vrai à l'instant où on la lit » : `uk-zahlung` et
`uk-vertrag` ne la violent plus, **prouvé à l'écran sur quatorze avis dont dix périmés**.
Restent `uk-belegt-namenlos` (fait de clôture **non calculé** — on n'invente pas la
condition) et les deux orphelins `uk-kap:FINALTEST-UK-02` (**re-mesurés présents avant et
après**, hors d'atteinte d'un retrait au geste). **Ériger cette phrase en invariant global
de la campagne reste une décision de portée — elle n'est toujours pas prise ici.**

---

## `n°317` — RETEST `P3` l.178 · 21.08.2026

**`MATERIAL` — ENGAGÉ EN LECTURE SEULE, ET PROUVÉ PAR L'ABSENCE.** Le geste corrigé est un
**refus** : il n'écrit rien, ni avant ni après le correctif. Ce n'est pas une déduction,
c'est une mesure — **637 appels Supabase, 637 × `[200]`, et ZÉRO écriture** (aucun `PATCH`,
`POST`, `PUT` ni `DELETE`) sur toute la fenêtre du tick, gestes compris. Le sol est rendu
au chiffre près : `ARTIKEL DRAUSSEN 1` · `BAUSTELLEN MIT MATERIAL 2` · `MENGE DRAUSSEN 4` ·
`ÜBERFÄLLIG 0` · `RÜCKGABEN OFFEN (2)` (`T12-C · 3`, `T12-A · 1`), **identiques avant et
après**. Au banc, `imLager + draussen = bestand` est revérifié à chaque pas (cas ①, ⑮, ⑯,
⑱), y compris après trois refus consécutifs (⑰, magasin **octet pour octet identique**).

**`SINGLE_SOURCE` — RENFORCÉ.** « Ce geste peut-il aboutir ? » passe de **un lecteur à
deux** : la porte, qui décide au moment d'écrire, et l'écran, qui décide avant de poser sa
question. Les deux lisent **le même calcul** et citent **le même mot**. Aucun second juge
n'a été créé : le garde de l'écran ne recalcule pas la règle autrement, il reproduit
exactement `Math.min(menge, jeBaustelle)` — et le banc ⑬ l'épingle en **appelant** la porte
et en comparant son `e.message` à la chaîne trouvée dans la source. Deux formulations qui
divergeraient un jour, c'est un utilisateur à qui l'on annonce une chose et à qui l'on en
fait une autre.

**`STATUS` — AUCUNE TRANSITION.** Rien n'est passé de `aktiv` à `storniert` ni à
`fehlgeschlagen` : le Journal porte **118 lignes et 39 boutons avant comme après**, et la
ligne visée n'a **aucune** puce `storniert`.

**`MONEY` / `TIME` / `IDENTITY`** — hors champ : aucun euro, aucune heure, aucune personne.

⚠ **L'INVARIANT NON ÉCRIT QUE CE TICK APPROCHE, SANS L'ÉRIGER.** « Une porte offerte est
une porte qui peut s'ouvrir » — c'est-à-dire : *l'application ne réclame rien à
l'utilisateur (une phrase, un fichier, une confirmation) pour un geste dont elle sait déjà
qu'il n'aboutira pas*. Deux sites l'honorent depuis le `n°261`, deux de plus depuis
aujourd'hui. Le balayage des **28** boîtes `pflicht:true` de `src/` montre que les autres
n'ont **pas de plafond** derrière elles : la question ne se pose donc pas pour elles
aujourd'hui. **Ériger cette phrase en invariant global de la campagne reste une décision de
portée — elle n'est pas prise ici**, parce qu'un invariant qui ne serait vérifiable que
site par site, à la main, n'en est pas un.


## `n°318` — CE QUE LE BALAYAGE DE CAPACITÉ ENGAGE, ET CE QU'IL N'ENGAGE PAS · 21.08.2026

**`STATUS` — L'INVARIANT VISÉ, ET IL EST RÉTABLI.** « *Le même objet ne peut pas être actif ici
et annulé là sans transition tracée.* » Une maison **supprimée le 13.08** était, depuis neuf
jours, **déclarée en dépassement de capacité** dans la cloche de deux profils. Deux états
contradictoires du même objet, sans transition — et **aucune** transition possible, puisque
aucun geste ne pouvait plus l'atteindre. Après le `n°318` : `FINALTEST-UK-02` a **0**
occurrence dans le panneau (compté à l'écran), et l'objet n'existe que dans le `Verlauf`, qui
garde ce qui a eu lieu.

**`MONEY` — engagé, et intact au centime.** `MIETE GESAMT / MONAT` **2300,00 €** et
`LEERSTAND` **2300,00 €** avant le semis, pendant (`1856,45 €` de Leerstand, l'occupation
planifiée réduisant la vacance), et **2300,00 €** après nettoyage. Aucun euro créé, perdu ou
compté deux fois.

**`MATERIAL` / `TIME` — hors champ** : aucun stock, aucune heure.

**`IDENTITY` — hors champ ici**, mais la ligne voisine l.186 le vise (deux autorités pour
« ce nom est-il un Mitarbeiter connu ? »), et elle reste **gelée sur `Q14`**.

**`SINGLE_SOURCE` — engagé, et c'est le cœur de la décision.** Le fait « cette maison
déborde-t-elle ? » a **une** autorité, `kapazitaetsBilanz`. Le `n°318` lui donne un **second
lecteur** (le rendu de l'Übersicht) mais **pas** un second juge : les deux appellent la même
fonction, avec la même liste de destinataires et le même gabarit d'id. La piste (a+b) aurait
créé le second juge — c'est **la** raison de l'avoir écartée.

⚠ **CE QUE CE TICK N'ÉRIGE PAS EN INVARIANT**, bien qu'il en croise la forme pour la troisième
fois : « *tout avis à id déterministe doit avoir un lieu qui repasse devant l'ensemble de ses
objets* ». C'est vrai des `n°266`, `n°268` et `n°318`. Mais l'ériger obligerait à trancher le
sort des **sept** familles recensées à `EVENT-EFFECT` qui n'ont pas ce lieu — et pour la
plupart, « quand ce fait est-il réglé ? » n'a **pas de réponse dans le Wortlaut**. Un invariant
qu'on ne peut honorer nulle part n'en est pas un. **Il est nommé, il n'est pas décrété.**

---

## `n°319` (21.08) — `IDENTITY` rétabli, `MONEY` reversé

**`IDENTITY` — le défaut, et sa réparation.** « Le même employé garde une identité cohérente
d'un module à l'autre » était **faux dès la saisie** : un espace surnuméraire dans un champ
que l'écran annonce libre (« NAME (FREI ODER AUS DER LISTE) ») suffisait à faire de
`T14-MA-B` un inconnu — sans compte, sans avis, et rangé sous une **autre clé** par
`doppelBelegungen`. **Preuve d'écran de la réparation** : la puce `DOPPELT` imprime la clé, et
elle imprime **`3r9br6e`**, le `maId` — pas le nom. Le même homme dans deux maisons est de
nouveau **un seul homme**, donc la double Miete redevient visible.

**`MONEY` — non pas affirmé, mais reversé.** Ce tick a **déplacé** un chiffre d'argent puis
l'a **ramené**, et c'est la mesure la plus solide du tick :
`MIETE GESAMT / MONAT` et `LEERSTAND` **2300,00 € → 3200,00 € → 2300,00 €**, l'aller causé
par une occupation posée **avant le début de vie** de `P-TEST49-Unterkunft` (`aktivAb`,
`n°150`), le retour obtenu en repoussant la période au `2027-02-01`. Sur le bras B, la maison
a été choisie **déjà vivante dans le mois** : l'argent n'a alors **pas bougé d'un cent**,
occupation présente — `2300,00 €` / `2300,00 €` avant et pendant.

**`SINGLE_SOURCE` — engagé et tenu.** Cinq lecteurs, deux réponses, plus aucune : une seule
définition de `gleicherName` dans tout l'arbre (banc ⑩), et les deux sites qui avaient déjà
raison la lisent maintenant au lieu de la recopier.

**`STATUS`, `TIME`, `MATERIAL`** : hors champ, non touchés.

⚠ **CE QUI N'EST PAS PROUVÉ ET NE DOIT PAS ÊTRE LU COMME TEL** : la seconde moitié de
`IDENTITY` — que l'homme **reçoit** bien son avis `uk-belegt:<maId>` — n'a pas pu être lue à
l'écran, `passtZuWho` ne livrant les cibles `ma:` qu'au profil `ma`, et **les comptes
Mitarbeiter étant désactivés pendant la campagne** (décision de le propriétaire, 18.08). Elle est
portée par l'étage KETTE du banc `n°319` ⑪, sur le VRAI dépôt des notifications. C'est une
**réserve de moyen**, pas un trou de raisonnement, et elle est nommée ici pour ne pas être
prise pour une preuve d'écran.

## `IDENTITY` / `SINGLE_SOURCE` — `n°319`, RETEST `P3` l.186 · 21.08.2026

**`IDENTITY` — RÉTABLI, ET PROUVÉ POSITIVEMENT.** L'invariant dit : *le même employé garde
une identité cohérente d'un module à l'autre*. Il était **rompu par un espace**. « Ce nom
désigne-t-il un Mitarbeiter connu ? » se posait à **cinq** endroits et recevait **deux**
réponses : `clean(a) === clean(b)` dans `unterkunft/logic.js` l.87 et
`unterkunft/repository.js` l.247, mais `a === b` **à l'octet près** dans
`UnterkunftHaeuser.jsx`, `UnterkunftBereich.jsx` et `FgVorschlaege.jsx` — alors que le champ
qui alimente les trois est **libre par décision métier** (Wortlaut §45).

Conséquences mesurées, toutes trois du **même** motif : l'homme n'était pas prévenu de son
logement (`uk-belegt:<maId>` jamais émise, et une cloche `uk-belegt-namenlos` **indestructible**
à sa place) · le plan perdait son adresse de départ (`maBedarfStufe` répondait « pruefen ») ·
le covoiturage le proposait **sans point de ramassage**.

**Preuve de rétablissement, à l'écran** : la puce `DOPPELT | **3r9br6e** : …` — le témoin
**imprime la clé retenue**, et c'est le `maId`. `doppelBelegungen` groupe par
`b.maId || clean(b.name)` : avec l'ancien code la clé eût été le nom saisi, distincte de celle
de l'autre occupation, et **aucune puce ne serait apparue**. L'invariant se lit donc dans un
**ajout** visible, pas dans l'absence d'un symptôme.

**`SINGLE_SOURCE` — TENU DANS UNTERKUNFT, ET OUVERT AILLEURS. C'EST DIT.** L'autorité existe
désormais, nommée : `lib/format.js#gleicherName`, lue par les cinq sites. Mais
`kraftstoff/hooks.js` l.167 déclare un homonyme **local** — donc non exporté, donc invisible à
l'assertion d'unicité du banc ⑩, qui n'épingle que les `export const` — et **plus permissif**
(`toLowerCase()` en plus). Le même fait reçoit encore deux réponses à l'échelle de
l'application : `Hans Müller` et `hans müller` sont **le même homme** pour Kraftstoff, **deux
hommes** pour Unterkunft. Ligne `P2` ouverte en file, non jouée, avec sa mise en garde : la
direction de l'alignement doit être **mesurée**, car aligner vers `clean` seul **retirerait** à
Kraftstoff une tolérance dont dépend l'accès d'un salarié à ses Schichten.

**`MONEY` — REVERSÉ, PAS AFFIRMÉ.** Bras A : `MIETE GESAMT` et `LEERSTAND`
**2300,00 € → 3200,00 € → 2300,00 €**. L'aller n'est **pas un défaut** : l'occupation avait été
posée **avant le début de vie** de la maison (`aktivAb` → `monatsKostenAm`, règle du `n°150`).
Le retour a été obtenu en repoussant la période au `2027-02-01`. Bras B, maison **déjà vivante
en août** : l'argent **n'a pas bougé d'un cent** pendant que l'occupation était bien réelle
(`KAPAZITÄT 1/14 → 2/14`). ⚠ **RÈGLE DE SEMIS QUI EN SORT, VALABLE POUR TOUTE LA CAMPAGNE** :
toute occupation de semis doit viser une maison **déjà vivante dans le mois courant**, sinon
elle déplace un chiffre d'argent sans qu'aucun défaut n'existe.

**Sol rendu au centime le 21.08**, après remise en état : `2300,00 €` / `2300,00 €` /
`1/14 · 13 frei · 7.14 %` / `VERTRÄGE 1` / `OPTIMIERUNG (7)` / `KOSTET (8)` / `DOPPELT` 0 /
badge **90** / items **171** / `ZU ERLEDIGEN` **43** / `namenlos` **0**.

`STATUS`, `TIME`, `MATERIAL` : hors champ, aucune transition, aucune heure, aucun stock.

## 21.08 · `n°320` — IDENTITY et TIME prouvés à l'écran, MONEY explicitement NON

* **`IDENTITY`** — **RÉTABLI et prouvé POSITIVEMENT.** Le même homme,
  `T14-MA-B` (id `3r9br6e`), était **deux hommes** selon le module : le plan
  (`einsatzsteuerung#maSuchen`) le reconnaissait, la Verwaltung
  (`abwesenheit#abwesenheitsListe`) affichait ses congés, et **son propre
  écran** ne le trouvait nulle part. Après correctif, les trois désignent le
  même id — mesuré à l'écran et asserté au banc dans les deux sens (KETTE
  ⑮ ⑯ ⑰ ⑱).
* **`TIME`** — **RÉTABLI.** `3 Einsätze · 15:00 h` retrouvés là où l'écran
  annonçait `0 Einsätze · 0:00 h` **et** proposait « genieß die freie Zeit »
  pour des journées planifiées. Aucune heure n'a été créée ni détruite : la
  même donnée, rendue visible par celui qui doit la faire.
* **`MONEY`** — ⚠ **NON PROUVÉ À L'ÉCRAN, ET C'EST DIT.** `maByName` décide
  du matricule DATEV et du **droit aux Zuschläge** (`zuschlaegeErlaubt`), et
  `printLohnabrechnung` produit le bulletin : les deux sont corrigés et verts
  au banc, **aucun n'a été rejoué**. Ligne `P1` de la `RETEST-QUEUE`.
* **`SINGLE_SOURCE`** — **OUVERT**, précisé : trois définitions de « est-ce
  le même homme ? » coexistent (`format.js` sensible à la casse,
  `kraftstoff/hooks.js` et `einsatzsteuerung/logic.js` insensibles).
  Condition de levée : **`Q15`**.
* `MATERIAL`, `STATUS` : hors champ de ce défaut.

---

## 21.08 — `n°321` : ce que le rejeu à l'écran des 8 surfaces du `n°320` a mesuré

Différentiel A → B → A joué en production sur `T14-MA-B` (id `3r9br6e`), une
espace finale au nom canonique, restaurée dans le même tick.

* **`IDENTITY`** — **VIOLÉ, ET LA PREUVE EST À L'ÉCRAN.** Le même homme reçoit
  deux réponses selon l'écran qui l'interroge : son `Lohn-Monat` le reconnaît
  (`2 Einsätze · 15:00 h`) pendant que son `VERLAUF` hebdomadaire le déclare à
  **zéro sur onze semaines**, et que ses puces d'absence s'éteignent. Contrôle
  interne au même instant : `T14-MA-C` garde les siennes.
* **`TIME`** — **VIOLÉ.** Onze semaines d'heures réelles cessent d'avoir une
  destination lisible (`KW 34 · 2 Einsätze · 15:00 h` → `0 · 0:00`), alors que
  le total du mois reste juste. Des heures qui existent au mois et n'existent
  plus à la semaine : le même fait, deux comptes.
* **`MONEY`** — **MÉCANISME ATTEINT, MONTANT NON PROUVÉ.** Les puces
  `🤒 KRANK` / `🏖 URLAUB` éteintes sont, de l'aveu de l'écran lui-même
  (« *Bezahlte Abwesenheiten … zählen im Brutto* »), le signal d'absences
  **payées** ; `Genommen 2026` faux est un solde de congés faux. Le montant
  n'a pas bougé (`0,00 €`) **parce que `T14-MA-B` n'a aucun taux** — et cela
  est dit, non déguisé. La démonstration au centime attend le flip
  `T4-MA-STORNO` (ligne `P1` neuve).
* **`SINGLE_SOURCE`** — **AGGRAVÉ, ET D'UNE FORME NEUVE.** Aux trois
  définitions de « est-ce le même homme ? » déjà recensées s'ajoute une
  quatrième voie, qui n'est pas une comparaison du tout : **le nom employé
  comme clé d'index** (`perMA[name]`, `map.set(ma.name)/get(A.name)`). Là,
  `gleicherName` est **sans pouvoir** : il n'y a pas d'opérateur à remplacer,
  il faut normaliser la clé des deux côtés. Condition de levée inchangée :
  **`Q15`** pour la casse, plus le tri des sites du § l.189 ⑤.
* `MATERIAL`, `STATUS` : hors champ de ce défaut.

---

## 21.08.2026 · `n°321` corrigé — ce que les invariants deviennent

* **`TIME` — VIOLATION LEVÉE, MESURÉE À L'ÉCRAN.** Les onze semaines du
  `Verlauf` rendues invisibles par une espace sont revenues :
  `KW 34 · 2 Einsätze · 15:00 h` **des deux côtés** du différentiel
  (build `index-BjHbKn0X.js`, commit `11431731`). L'heure travaillée a de
  nouveau **une seule destination**, quel que soit le nom sous lequel on la
  demande.
* **`IDENTITY` — VIOLATION LEVÉE SUR LES TROIS SURFACES MESURÉES.** Le même
  homme rend la **même** réponse au `Verlauf`, au solde de congés et à la
  ligne de paie. ⚠ **Levée PARTIELLE** : le balayage touche 22 fichiers, quatre
  écrans seulement ont été rejoués — le reste attend la `P1` l.192.
* **`MONEY` — MÉCANISME PROUVÉ, MONTANT PROUVÉ AU BANC, PAS ENCORE À L'ÉCRAN.**
  À l'écran l'argent est **immobile au centime** (`88,00 €`, `−6,98 €`,
  `81,02 €`) — mais `T14-MA-B` n'a **aucun taux**, donc cet écran ne peut rien
  démontrer sur les euros. Le banc `n321` ⑦ le démontre : à `22,00 €/h`,
  `330,00 €` de Grundlohn et `880,00 €` d'absences payées, **identiques au
  centime** des deux côtés de la divergence, là où l'ancienne indexation
  produisait **deux lignes de paie**. **La preuve d'écran au centime reste
  due** — flip `T4-MA-STORNO`, file `P1` l.191. **Ce n'est pas un `PASS`
  d'écran de `MONEY` et ce n'est pas déguisé.**
* **`SINGLE_SOURCE` — RENFORCÉ, MAIS TOUJOURS OUVERT.** Renforcé : la question
  « est-ce le même homme ? » ne peut plus se dédoubler *entre comparer et
  indexer*, puisque `gleicherName` **dérive** de `namensSchluessel` — et un
  **troisième** `maByName` local (`chat/repository.js` l.343) a été ramené sous
  l'autorité. Toujours ouvert : `kraftstoff/hooks.js` l.195 et
  `einsatzsteuerung/logic.js` l.46 restent **insensibles à la casse** quand
  l'autorité y est sensible. Condition de levée inchangée : **`Q15`**, chez
  le propriétaire.
* `MATERIAL`, `STATUS` : hors champ de ce défaut.

---

## 21.08 · RETEST `P1` l.191 / défaut `n°322` — ce que les invariants gagnent

* **`MONEY` — ✅ LEVÉ À L'ÉCRAN. La preuve due depuis le `n°321` est prise.**
  Le `n°321` avait écrit : « mécanisme prouvé, montant prouvé AU BANC, la
  preuve d'écran reste due et appartient au flip `T4-MA-STORNO` ». Elle est
  prise, et **au centime, sur quatre surfaces à la fois**, sous un nom
  divergent (espace finale, `input.value` relu à 13 caractères après un
  rechargement complet) :
  `Lohn (automatisch)` `88,00 € · −6,98 € · 81,02 €` (`Summe 3 · 19:00`) ·
  `Lohn-Monat` legacy `88,00 €` · `Wochen-Übersicht` `Σ 52:30` ·
  **bulletin PDF** `SATZ 22,00 € · Grundlohn 88,00 € · Brutto gesamt 88,00 €`.
  Aucun centime n'a bougé, ni dans un sens ni dans l'autre : **l'euro ne dépend
  pas d'une espace.** Chemin prouvé de bout en bout :
  `rateFor ∘ maByName` (`lib/lohn.js` l.246-247) → `lohnVoll` → les quatre
  écrans. **Ce n'est plus une mesure de banc.**

* **`TIME` — ✅ TENU, et étendu.** `4:00 h` nettes du 20.08, `15:00 h` de la
  KW 53, `7:30 h` de la KW 07, `Σ 52:30` sur onze semaines : identiques des
  deux côtés du flip. **MAIS** — et c'est le défaut `n°322` — ces mêmes heures
  **disparaissaient de l'écran qui les récapitule** (`WOCHEN-VERLAUF` :
  « Keine Einsätze. ») pendant qu'elles restaient payées ailleurs. L'heure
  n'était pas perdue **au calcul** ; elle était perdue **à la lecture**, sur le
  seul écran fait pour la vérifier. Corrigé, re-mesuré, `TIME` **tenu**.

* **`IDENTITY` — ⚠ LEVÉ SUR LES CINQ SURFACES MESURÉES, LEVÉE PARTIELLE.**
  Dix sites de la famille ont été corrigés, **cinq écrans rejoués**. Les dix
  autres surfaces (accueil, langue, Unterkunft, `startOf`, `telOf`, vue MA,
  Sakra ×3, cumul d'heures) sont **vertes au banc et jamais vues à l'écran** :
  elles restent à la ligne `P1` l.192. **Ne pas compter `IDENTITY` comme levé
  globalement.**
  ⚠ Ce défaut apprend quelque chose de neuf sur cet invariant : **l'identité
  peut être juste d'un côté d'une page et fausse de l'autre**. Le bouton PDF et
  le tableau sous lui, nourris par le MÊME `selMa`, ont donné deux réponses
  opposées sur le MÊME homme. Un invariant d'identité ne se mesure donc pas par
  écran : il se mesure **par surface**.

* **`SINGLE_SOURCE` — RENFORCÉ, TOUJOURS OUVERT.** Renforcé : dix surfaces de
  plus posent désormais la question d'identité par l'autorité unique
  (`gleicherName` / `maByName`) au lieu de la refaire à la main — et le
  `n°322` montre que **le module `modules/lohn` avait déjà la bonne règle**
  (`maVerlauf` l.347, `maMonatDetail` l.439) pendant que l'écran `legacy`
  refaisait le filtre à côté. C'est **la forme la plus dangereuse** d'une
  autorité dédoublée : non pas deux règles différentes, mais **une règle juste
  qu'un consommateur n'appelle pas**.
  La **sonde permanente** du banc `n322` (toute occurrence de `.name===` dans
  `App.jsx` doit figurer dans une liste motivée) est le premier garde-fou
  automatique de cet invariant.
  Toujours ouvert : `kraftstoff/hooks.js` l.195 et `einsatzsteuerung/logic.js`
  l.46 restent **insensibles à la casse** quand l'autorité y est sensible.
  Condition de levée inchangée : **`Q15`**, chez le propriétaire.

* **`STATUS` — touché, et tenu.** Le `PRÜFASSISTENT · 2026-08` rend
  `⚠ 3 SCHWERE PUNKTE OFFEN`, `T14-MA-B 2 PUNKT(E)`, `T4-MA-STORNO 1 PUNKT(E)`
  — **identiques des deux côtés du flip** et après déploiement. Le statut
  « Schicht mit Stunden, aber ohne Durchführungs-Nachweis » suit bien l'homme
  sous son nom divergent.

* `MATERIAL` : hors champ de ce défaut.

---

## RETEST `P1` l.195 · défaut `n°323` — invariants touchés (21.08.2026)

* **`IDENTITY` — touché, et LEVÉ sur sept surfaces, mais la levée reste
  PARTIELLE, et ce tick apprend POURQUOI.** Les `n°319`, `n°320`, `n°321` et
  `n°322` ont refermé l'identité **comparée** (`gleicherName`) puis l'identité
  **indexée par un objet** (`namensSchluessel` sur des `map[name]`). Le `n°323`
  ouvre un troisième visage du même fait : **l'identité indexée par une
  CHAÎNE**, une clé composite `« semaine + personne »` fabriquée par
  concaténation. Le balayage du `n°321` ne pouvait pas la voir — il cherchait
  des accès de dictionnaire, pas un gabarit de texte. **La leçon, en une
  phrase : une clé n'est pas toujours un crochet ; parfois c'est une phrase.**
  Sept sites refermés, une sonde permanente les gèle.

* **`MONEY` — touché, et TENU.** Deux mesures, des deux côtés du flip :
  `Lohn-Monat` legacy `Summe 3 · 19:00 · **88,00 €**` et `Monat & Statistik`
  `LOHNSUMME **88,00 €**` — **immobiles au centime**. Et le correctif touche
  la **porte de la paie** (`torBestaetigt`, `lib/woche.js` l.91/94) : le banc
  prouve aux deux étages qu'une Schicht couverte passe et qu'une Schicht non
  couverte reste fermée, sous nom divergent comme sous nom canonique. Aucun
  euro créé, aucun perdu, aucun compté deux fois.

* **`TIME` — touché, et TENU.** `4 Einsätze · 15:00 h`, `NETTO-STUNDEN 22:30`,
  `Σ 22:30 h/W`, `T14-MA-B 2 · 15:00` : identiques des deux côtés. L'étage
  `KETTE` du banc ajoute la démonstration inverse — un constat
  `nicht_durchgefuehrt` posé par la clé du module `durchfuehrung` **retire
  bien** ses 450 minutes à `weekEinsaetze`, et le faisait déjà **sans effet**
  quand la clé était brute. Une heure ne se perd ni ne se double.

* **`STATUS` — touché, et c'est LUI que le défaut abîmait.** La Schicht du
  vendredi porte `NICHT BESTÄTIGT` dans les deux états — le statut lui-même
  n'a jamais menti. Ce qui disparaissait, c'est **la phrase qui l'explique**.
  Un statut juste que l'application refuse de motiver reste un défaut : le
  §3.4 exige que ce qui vient après la confirmation groupée **se voie des deux
  côtés**, et c'est exactement cette moitié-là qui s'éteignait.

* **`SINGLE_SOURCE` — renforcé, toujours OUVERT.** Sept fabricants de la même
  clé passent sous une autorité unique, et la sonde permanente interdit le
  huitième. L'invariant reste néanmoins ouvert pour le motif inchangé de
  `Q15` : la **casse** est traitée différemment par
  `kraftstoff/hooks.js` l.195 et `einsatzsteuerung/logic.js` l.46, question
  gelée chez le propriétaire.

* `MATERIAL` : hors champ de ce défaut.


---

## 21.08 — TICK DE SUITE l.195 : LE TROISIÈME VISAGE DE L'IDENTITÉ EST REFERMÉ À L'ÉCRAN

**`IDENTITY`** — levé sur `bestaetigung#neueSeitBestaetigung`, **le
fabricant principal de la clef composite**. Le même homme reste le même homme
alors que la fiche dit `"T14-MA-B "` (9 car.) et que `state:conf2` v43 porte
`"17.08-23.08.26_T14-MA-B"` (nom canonique). Différentiel à trois temps,
bandeau présent aux trois, écran identique au caractère près (2 188).
**Levée PARTIELLE et bornée** : les six autres sites du balayage `n°323`
restent verts au banc seulement.

**`MONEY` TENU AU CENTIME** — `Monat & Statistik` août 2026,
`LOHNSUMME 88,00 €`, `T4-MA-STORNO 88,00 €`, `T14-MA-B 0,00 €` : identiques
avant flip, sous flip et après restauration, et identiques aux valeurs
consignées au tick précédent.

**`TIME` TENU** — `22:30 NETTO-STUNDEN` au mois, `15:00 h` sur la carte,
`7:30` pour `T4-MA-STORNO` : immobiles.

**`STATUS` TENU** — `NICHT BESTÄTIGT` n'a jamais menti ; c'est la **phrase
qui l'explique** qui s'éteignait, et elle tient désormais sous nom divergent.

**`SINGLE_SOURCE`** — **inchangé, toujours OUVERT** (`Q15` : la casse,
`kraftstoff/hooks.js` l.195 et `einsatzsteuerung/logic.js` l.46). Rien de ce
tick ne le touche.

**`MATERIAL`** — non touché ce tick.


---

## 21.08 (suite 2) — `TIME` : LA CHARGE DE LA SEMAINE NE PEUT PAS SE SCINDER

**`TIME`** — la pastille `Σ h/W` reste **`Σ 22:30 H/W`** (`T14-MA-B`) et
**`Σ 7:30 H/W`** (`Danel`), vertes, avant et après deux tentatives d'écrire
un nom divergent dans la cellule du plan. En-tête de semaine inchangé :
`✓ 1/4 bestätigt · 22:30 h` · `🕒 45:00 h geplant · Lohn ≈ 256,75 €`.

**Ce n'est pas une preuve différentielle** — le différentiel est **non
producible** — mais la conservation est **structurellement établie à deux
étages**, et les deux sont lus au code :

1. `namensPatch` (`einsatzsteuerung/logic.js` l.149-158) canonise à
   l'entrée : ce qui est stocké est `e.name` + `e.maId`, pas ce qui est
   frappé. **Mesuré** : blob `plan:week` v231, aucune espace, 4 occurrences
   toutes à 8 caractères.
2. Si un nom brut passait quand même (retombée l.158, semaine ancienne, fiche
   renommée après), `weekAuslastung` **pose** ses clés avec
   `namensSchluessel` (`woche.js` l.451) et `auslChip` les **demande** avec
   `namensSchluessel` (`App.jsx` l.2481). **Les deux bouts normalisent.**

**`IDENTITY`** — renforcé, et d'une manière neuve : la cellule de plan ne
porte pas seulement le nom canonique, elle porte le **`maId`**. L'identité
n'est donc pas seulement réparée à la lecture ; elle est **fixée à
l'écriture**.

**`MONEY`** — `Lohn ≈ 256,75 €` sur la semaine, immobile. **`STATUS`** —
`✓ 1/4 bestätigt` immobile. **`SINGLE_SOURCE`** — inchangé, toujours
**OUVERT** (`Q15`). **`MATERIAL`** — non touché.

---

## 21.08 (suite 3) — `MONEY` ET `IDENTITY` LEVÉS **DANS LE FICHIER QUI QUITTE L'ENTREPRISE**

Jusqu'ici `MONEY` avait été prouvé **à l'écran**. Ce tick le prouve à
l'endroit où l'erreur ne se rattrape plus : **les deux exports du
`Lohn-Monat`**, sous un nom divergent, à quatre temps
(`A` v290 → `B` v291 → `B″` v291 froid → `A″` v292).

**`MONEY` — TENU AU CENTIME, DANS LES DEUX FICHIERS.** `T4-MA-STORNO` sort
`4.00` h / `88.00` € au `CSV` **et** au `DATEV`, **identique aux quatre
temps** ; `Summe 3 · 19:00 · 88,00 €` à l'écran, immobile. Les deux fichiers
pèsent **383** et **364 octets** aux quatre temps : aucun euro n'apparaît,
aucun ne disparaît, aucun ne se dédouble.

**`IDENTITY` — LEVÉ SOUS UN QUATRIÈME VISAGE : LA COLONNE `Personalnummer`.**
La clef d'agrégation est normalisée (`namensSchluessel`), la fiche ne l'est
pas ; la jonction entre les deux est `maByName` ∘ `gleicherName`. Elle a
tenu : `3r9br6e` est resté la `Personalnummer` de `T14-MA-B` alors que sa
fiche portait **9 caractères** et la clef **8**. La retombée `||n` du code
(`pnr=(ma&&(ma.personalnr||ma.id))||n`) aurait envoyé au Lohnbüro un
identifiant **fabriqué à partir du nom** — elle n'a pas été atteinte. Même
jonction, même preuve pour la `Steuerklasse` (`T14-MA-C` → `5`).

**`TIME` — TENU.** `15.00` h pour `T14-MA-B`, `4.00` h pour `T4-MA-STORNO`,
identiques aux quatre temps, dans les deux fichiers comme à l'écran.

**`STATUS` — TENU.** `Abgerechnet = nein` et `MonatStatus = offen` aux
quatre temps : le flip du nom n'a pas déplacé la libération du salaire (la
case est indexée par `id`, pas par nom — `abM[id]`, l.6949).

**`SINGLE_SOURCE`** — inchangé, toujours **OUVERT** (`Q15`).
**`MATERIAL`** — non touché.

---

## RETEST `P1` l.195 (suite 4) — 21.08 · CE QUE LES INVARIANTS GAGNENT DANS LA VUE DU SALARIÉ

Différentiel `A` (v292, 12 car.) → `B` (v293, **13 car.**) → `A″` (v294,
12 car., **démarrage à froid**) sur `T4-MA-STORNO` (id `74mhuf0`).

**`IDENTITY` — LEVÉ SOUS UN CINQUIÈME VISAGE : L'HOMME SE RECONNAÎT LUI-MÊME.**
Les quatre premiers visages étaient vus **depuis la Disposition** (la fiche, la
clef composite de `bestaetigung`, la ligne de paie, la `Personalnummer` du
fichier qui quitte l'entreprise). Le cinquième est **le sien** : sous un nom
divergent, sa **liste de chats** nomme ses 12 Baustellen et ses coéquipiers
(`T14-MA-B`, `Dorian`, `T14-MA-C`), sa **cloche existe** (badge 33 — elle
n'existe que si `me` est résolu) et son **en-tête** porte son nom.

**`TIME` — TENU DANS SA PROPRE VUE.** `Stunden` : `August 2026` **7:30 h**,
`1 Einsätze · Gesamt 30:00 h`, `KW 34` **1 / 7:30 h**, `KW 53` **2 / 15:00 h**,
`KW 07` **1 / 7:30 h**, `Stundenkonto` **−410:00 h**, `Urlaub` **12 Tage** —
**immobiles aux trois temps**. Ce sont les deux surfaces (`VERLAUF`, `URLAUB`)
qui étaient les symptômes du `n°321`, rejouées ici sur **un autre homme**.

**`STATUS` — TENU.** Les Schichten gardent leur état sous le nom divergent :
`AKTIV` ×5 / `ARCHIVIERT` ×7 dans le chat, `STORNIERT` et
`NICHT DURCHGEFÜHRT` dans le `Plan`, et la garde `⌛ Schicht liegt in der
Vergangenheit — nur der Einsatzleiter kann noch nachtragen` reste posée sur
les deux notifications passées.

**`MONEY`** — non touché ce tick (mesuré au tick précédent, au centime, dans
les fichiers qui partent au Lohnbüro).

**`SINGLE_SOURCE`** — toujours **OUVERT** (`Q15`), mais **un candidat est
écarté avec son motif** : `chat/repository.js#maByNameSafe`, l'homonyme local
de `maByName`, n'est appelé que par `seedeDemoChat` (l.287, 297, 322) — il ne
sert **aucun chemin métier de production**. Ce n'est donc pas une seconde
autorité sur un fait métier : c'est un utilitaire de semis. Il reste tenu au
banc par le `n°321`.

**`MATERIAL`** — non touché.

## 22.08 — `l.195` ⓒ, COVOITURAGE

**`IDENTITY`** — **LEVÉ À L'ÉCRAN, ET PAR LE CHEMIN LE PLUS DUR.** Le même
homme est resté le même homme alors que sa fiche portait **9** caractères et
que la donnée opérationnelle en portait **8** (état `B`), puis l'inverse
(état `B″` : **9** dans la voiture, **8** dans le plan). Les quatre onglets de
lecture ont rendu **exactement** les mêmes caractères aux deux états, et
l'analyse a compté `4 Personen in 2 Autos` — **quatre, pas cinq**.

**`STATUS`** — **LEVÉ.** Le siège ne peut pas être « occupé ici et libre
là » : `4 frei → 3 frei → 3 frei → 4 frei`, en accord avec
`state:fahrgemeinschaft` v28→v29→v31→v32 à chaque temps. La commande répétée
n'a produit **aucune** transition (v29 immobile) : pas de siège fantôme.

**`MONEY`** — non touché : aucune des surfaces jouées ne porte de montant
(`ERSPARNIS GESCHÄTZT 0 km · 0 L · 0,00 €` aux cinq états, immobile).

**`TIME`** — non touché ce tick.

**`MATERIAL`** — non touché.

**`SINGLE_SOURCE`** — **toujours OUVERT** (`Q15`), et ce tick **ne l'ouvre pas
davantage** : `maId` (commandes) et `norm(name)` (lectures) sont deux usages
d'un même fait, pas deux calculs concurrents. Versé à `DATA-LINEAGE`.

### 22.08 (2ᵉ tick) — point ⓓ de la l.195

**IDENTITY — LEVÉ À L'ÉCRAN.** Deux écritures divergentes du même nom
(**12** et **13** caractères, produites par l'application via la retombée
`namensPatch` l.158, `maId` vide des deux côtés) désignent **UN SEUL** homme
sur **deux surfaces indépendantes** : pastille `Σ 15:00 h/W` **identique** sur
les deux lignes du `Wochenplan`, et **UNE SEULE** ligne à la
`Wochen-Übersicht` (`2` Schichten, `15:00`, `Σ 15:00`). Contrôle : un nom
réellement différent (`P-L195-WOCHE-X`) **scinde** bien en `7:30` + `7:30` —
la fusion était une décision, pas une addition aveugle.

**TIME — LEVÉ À L'ÉCRAN.** `7:30 + 7:30 = 15:00` ; en-tête de semaine
`🕒 45:00 h geplant` → **`60:00`** → **`45:00`** après effacement. Aucune heure
perdue, aucune comptée deux fois.

**MONEY — NON TOUCHÉ, ET C'EST MESURÉ.** `Lohn ≈ 256,75 €` **immobile** aux
trois états ; `Monat & Statistik` d'août reste `22:30 NETTO-STUNDEN` /
`88,00 € LOHNSUMME`. Le semis est sans taux : il **ne peut pas** inventer
d'euro.

**STATUS — TOUCHÉ PAR `n°325`, NON LEVÉ.** Un Mitarbeiter `nicht planbar` est
correctement écarté de l'assistant, mais **le statut n'est pas dit à l'écran**
(voir `n°325`). L'invariant n'est pas violé ; c'est sa **lisibilité** qui
manque.

**SINGLE_SOURCE — TOUJOURS OUVERT (`Q15`), NON AGGRAVÉ.** Aucun calcul
concurrent introduit ; les trois portes de normalisation nommées ci-dessus
sont trois **usages** d'une même autorité (`clean`), pas trois autorités.
---

## INVARIANT `STATUS` — LEVÉ À L'ÉCRAN LE 22.08 PAR LE `n°325`

**CE QUI ÉTAIT EN CAUSE.** La règle s'appliquait correctement — les 69
Mitarbeiter étaient réellement bloqués par leurs documents `Pflicht` — mais
l'écran ne le disait pas. Un statut qui s'applique sans se lire n'est pas
vérifiable : l'Einsatzleiter lisait « il n'y a personne » là où la machine
voulait dire « je les ai tous bloqués ».

**COMMENT IL EST LEVÉ.** Sur **deux surfaces** (le bouton et le panneau) et à
**deux valeurs différentes sur le même écran** : `⛔ 69` sur un bloc sans
personne planifiée, `⛔ 67` sur un bloc où deux hommes le sont. Le nombre bouge
**pour la bonne raison** — un différentiel, pas une capture. Chaque bloqué est
nommé avec le motif exact que la porte a produit, et le seul cas à double motif
(`T14-MA-C` : arrêt maladie **et** documents) est compté une fois par motif,
avec l'explication de l'écart à l'infobulle.

**`IDENTITY`** : chaque homme écarté est nommé individuellement, et
`69 − 2 = 67` prouve que l'écran distingue bien les personnes.
**`MONEY`, `TIME`, `MATERIAL`** : hors périmètre et **immobiles** — aucun
calcul touché, **aucune écriture** de tout le tick (plan **v237**,
`app:stammdaten` **v298**, `state:verwaltung` **v142** à l'ouverture comme à la
fermeture).
**`SINGLE_SOURCE`** : renforcé (voir `IMPACT-GRAPH`, arête `sperrText`).


---

## 22.08 — RETEST `P1` l.197 (`n°324`) : `STATUS` ET `IDENTITY` LEVÉS PAR UN ALLER-RETOUR

**`STATUS` — LEVÉ, ET DANS LES DEUX SENS.** L'invariant demande qu'un même objet
ne puisse pas être actif ici et annulé là sans transition tracée. Le fait en jeu
est le statut de **planbarkeit** d'un Mitarbeiter, dont la cause est une donnée
de la Verwaltung. Mesuré à l'écran : un type déclaré `Pflicht` ajoute
**instantanément** son motif aux 69 dossiers (`· P-N324-KETTE-PRUEFTYP (fehlt)`,
**69 occurrences**), et le retrait du `Pflicht` le retire **entièrement** (**0**
occurrence). Aucune trace résiduelle : la transition est complète, réversible,
et visible sur la surface qui la subit. Le banc prouve la même chose une porte
plus loin (`darfEingeplantWerden` refuse puis laisse passer).

**`IDENTITY` — LEVÉ, ET PAR LE CAS QUI AURAIT PU LE CONTREDIRE.** L'invariant
demande qu'un même homme garde une identité cohérente d'un module à l'autre. En
état B, **68** hommes portent six motifs et **`T14-MA-B` en porte cinq** — parce
qu'il possède un `Bahnarzt-Untersuchung` valable. La liste est donc calculée
**par personne**, à partir de son dossier réel, et non collée uniformément. Un
affichage global aurait donné six partout et l'invariant serait tombé sans
qu'on le voie. Côté fiche : l'aller-retour conserve `id` (`t-aufenthalt` au
banc), nom, `warnungTage` et `voraussetzungFuerFunktionen`, et **le registre
n'a jamais compté deux fiches** — la réparation d'une catégorie illisible ne
duplique pas l'objet qu'elle répare.

**`SINGLE_SOURCE` — LEVÉ** (détail dans `DATA-LINEAGE`) : « ce document est
exigé » a **un** écrivain (`dokumentTypSpeichern`) et **un** lecteur
(`istVoraussetzung`), auquel l'écran **délègue** au lieu de recopier.

**`MONEY`, `TIME`, `MATERIAL` — HORS PÉRIMÈTRE ET IMMOBILES.** Aucun calcul de
montant, d'heure ou de stock n'a été touché ; aucune de leurs clés n'a bougé
(`app:stammdaten` **v298** inchangé) ; les seules écritures du tick portent sur
un objet `P-*` du catalogue, créé et supprimé dans le même tick.

⚠ **CE QUE CE TICK N'A PAS PROUVÉ, ET QUI EST DIT** : le panneau
`🧠 Assistent` — quatrième consommateur du même fait — **n'a pas été rouvert**.
Son `PASS` du `n°325` reste valide (rien de ce dont il dépend n'a changé), mais
il n'a pas été re-mesuré ici, et l'invariant `STATUS` est donc levé sur **trois**
surfaces, pas quatre.


## 22.08 — RETEST `P2` l.201 : `STATUS` LEVÉ SUR LA **QUATRIÈME** SURFACE, `SINGLE_SOURCE` LEVÉ PAR UN REFUS

**`STATUS` — la dette du tick précédent est payée.** Le `RESUME` du 22.08 l'écrivait noir sur blanc : « le panneau `🧠 Assistent` **n'a PAS été rouvert** … `STATUS` est donc levé sur **trois** surfaces, pas quatre. » Il est rouvert ici, sur `P-TEST17-STORNO` / **Mittwoch 19.08**, et il porte exactement ce que la porte a dit : `niemand frei`, puis `⛔ Gesperrt: 69 · Dokument 69 · abwesend 1`, puis **dix hommes nommés avec leur motif**, `… 59 weitere`. Le même homme ne peut pas être « libre » ici et « bloqué » là : les quatre surfaces (bouton, panneau, `nichtFrei`, matrice des types) donnent le **même** état pour le **même** homme au **même** instant. **LEVÉ, sur quatre.**

**`IDENTITY` — éprouvé par le cas qui pouvait le contredire.** `Mittwoch` rend `⛔ 69`, `Donnerstag` rend `⛔ 67`, **les mêmes deux hommes planifiés les deux jours**. Un écart non expliqué aurait été une identité qui bouge d'un jour à l'autre. Vérifié au code plutôt que supposé : `tuerLage` l.312-315 applique le `n°177` — une Schicht **stornierte** ne rend personne `busy`. Le mercredi (Schicht annulée) les deux hommes repassent devant la porte et comptent parmi les refusés ; le jeudi ils sont `busy` et sortent avant elle. `69 − 2 = 67`. **LEVÉ, et la différence EST la règle.**

**`SINGLE_SOURCE` — levé par une décision de NE PAS écrire.** « Cette Schicht est-elle prête ? » a **un** calcul (`schichtBereitschaft`) ; « pourquoi cet homme est-il écarté ? » a **une** porte (`darfEingeplantWerden`) et **un** texte (`sperrText`). Faire monter le motif de la porte dans la pastille aurait donné **deux écrivains pour un fait, sur une seule ligne d'écran** — le voisin `⛔ 69` le dit déjà. Le refus de corriger **est** la tenue de l'invariant, pas son contournement.

**`MONEY` — immobile, et gardé par un refus.** L'optimiseur rend **0 / 23** dans toute la production et n'annonce **aucun** gain : `bewertbarkeit` interdit de comparer des Schichten au coût troué. Un euro imaginaire est un euro inventé ; il n'y en a pas.

**`TIME`, `MATERIAL`** — hors périmètre, **zéro écriture** (3 283 requêtes, **3 283 `GET`**, aucun `PATCH`).

---

## TEST 64 — ANNULATION D'UNE SORTIE (22.08) · invariants touchés

**`MATERIAL` — LEVÉ, ET C'EST L'INVARIANT CENTRAL DU TEST.**
`stock0 + entrées − sorties + retours = stock1`, vérifié aux deux gestes du
tick et au total :
Storno → `6 im Lager + 1 = 7`, `draußen 4 − 1 = 3`, **`gesamt 10` immobile** ;
re-semis → `7 − 1 = 6`, `draußen 3 + 1 = 4`, **`gesamt 10` immobile**.
Le matériel n'est ni créé ni détruit par une annulation : il **change de côté**,
et la compensation est une écriture séparée qui porte son lien
(`quelle:"storno"`, `stornoVon`).

**`STATUS` — LEVÉ PAR LE FAIT QUE RIEN N'EST EFFACÉ.**
L'objet ne peut pas être « sorti ici et annulé là » sans transition tracée : la
transition **est** l'écriture. L'Ausgabe d'origine reste en place, marquée
`storniert` sur **deux** surfaces (Journal `wchip red`, Verlauf colonne STATUS),
et la compensation qui la neutralise porte sa date, son motif et son auteur.
Contre-épreuve de la même clause : les cinq autres Ausgaben ouvertes du même
article rendent `chips: []` — aucune n'a changé de statut.

**`IDENTITY` — LEVÉ PAR LE CAS QUI POUVAIT LE CONTREDIRE.**
Deux positions du même article, deux porteurs (`T4-MA-STORNO` et
`Alex Nguefack`). Le geste a nommé **son** porteur avant d'agir (« 1× Ausgabe:
• 21.08.2026, 05:23 · 1 · **T4-MA-STORNO** ») et n'a touché que lui ; le témoin
`T12-C · 3 · Alex Nguefack` est identique avant et après. C'est exactement le
défaut que le `n°261` avait fermé, re-mesuré vivant.

**`SINGLE_SOURCE` — LEVÉ, ET IL L'EST PAR CONSTRUCTION ICI.**
Le plafond de la menge rendue est calculé **une fois** (`repository.js` l. 583,
`Math.min(zahl(alt.menge), draussen)`) et l'écran lit la **même** autorité pour
son annonce (`stornoReichweite`, l. 304) — acquis du `n°314`, re-vérifié :
l'annonce « 1 Stück » et la quantité rendue « 1 » sont le même nombre, pas deux
calculs qui s'accordent.

**`MONEY`, `TIME` — hors périmètre et immobiles.** Aucune ligne de paie, aucune
heure touchée ; aucun euro n'apparaît sur ce chemin.

---

## TEST 65 — SORTIE JAMAIS ARRIVÉE · 22.08.2026 · invariants touchés

Build `index-tdP2rsjq.js`, profil Materialwirtschaft, corrélation
`P-K65-20260822-001`. Article `SH2 Scheibe`, `Bestand gesamt: 37`.

### `MATERIAL` — **LEVÉ, ET C'EST LE CŒUR DU TEST**

`stock0 + entrées − sorties + retours = stock1`, joué en trois temps sur un
article dont le `gesamt` est connu et fixe :

| temps | im Lager | draußen | somme |
|---|---|---|---|
| A — avant tout geste | **37** | 0 | **37** |
| B — la remise `depot` est en route | **35** | 2 | **37** |
| C — Fehlschlag déclaré | **37** | 0 | **37** |

`37 − 2 = 35`, puis `35 + 2 = 37`. **Le `gesamt` ne bouge à aucun des deux
gestes.** Rien n'est créé, rien n'est perdu, et la quantité rendue est **2** —
la part réellement encore dehors (`uebergabeUnterwegsMenge`, le plafond du
`n°312`), pas la quantité de l'écriture d'origine. Ici les deux coïncident ; le
cas où elles divergent est déjà prouvé au `n°314`.

Contrôle latéral : le second article de la campagne, `P-TEST40-Kegel`, est
**immobile** de bout en bout — `6 im Lager · 4 draußen` avant, pendant et après.
Aucun euro de matériel n'a migré d'un article à l'autre.

### `STATUS` — **LEVÉ PAR LE FAIT QUE RIEN N'EST EFFACÉ**

La transition `unterwegs → Ausgabe fehlgeschlagen` **est** une écriture, pas une
disparition : l'Ausgabe d'origine reste dans le Journal avec sa notiz intacte et
sa photo ouvrable, et porte `wchip red :: fehlgeschlagen` dont le `title`
transporte le motif **et** l'auteur. Le `Verlauf` rend la même transition en
colonne `STATUS`. Deux surfaces, un seul mot, un seul motif. Aucun objet ne peut
donc être « annulé ici et actif là » : les deux lecteurs lisent le même champ.

### `IDENTITY` — **LEVÉ PAR LE CAS QUI POUVAIT LE CONTREDIRE**

Le geste est offert **par mouvement**, pas par position (leçon du `n°147`). Le
Journal en portait **121** lignes ; exactement **une** a été frappée, et le
Journal a fait **+1 exactement** (120 → 121) — une seconde cible aurait produit
une seconde compensation. Le porteur nommé (`T4-MA-STORNO`) et la Baustelle
nommée (`T12-D-APRES`) sont ceux de la boîte de confirmation, mot pour mot.

### `SINGLE_SOURCE` — **LEVÉ PAR CONSTRUCTION, SUR TROIS LECTEURS**

`uebergabeUnterwegsMenge` est l'autorité unique de « que reste-t-il en route sur
cette remise ? ». Elle est lue par **trois** consommateurs qui pourraient
diverger et ne divergent pas :

1. **l'écran** (`uebergabeNochUnterwegs`) décide d'afficher ou non le bouton ;
2. **la boîte de confirmation** annonce la quantité qui va rentrer ;
3. **la porte du dépôt** (`repository.js` l. 437-439) plafonne ce qu'elle
   rembourse et refuse avec son propre mot si le compte est tombé à zéro.

Mesuré ce tick : le bouton s'affiche → la boîte annonce `2` → le stock reçoit
`2` → le bouton disparaît. Un seul calcul, trois lecteurs, aucun écart.

### `TIME` et `MONEY` — **HORS PÉRIMÈTRE, ET IMMOBILES**

Aucune heure, aucun euro n'est touché par ce TEST. Vérifié négativement : les
huit écritures du tick portent sur `state:material`, `state:fileindex`,
`state:notifv2`, `state:eventlog`, `state:eventlog_archiv` et une clé `file:` —
**aucune** sur `state:lohn`, `state:weeks` ou une clé de paie.

### NO-REENTRY

Prouvé **à l'écran** : après l'écriture, le bouton `⚠ Nicht angekommen` retombe
à **0** — la commande n'est plus offerte, donc elle ne peut pas être rejouée. La
porte du dépôt tient la même garantie de son côté (`if (alt.fehlgeschlagen ||
alt.storniert) return alt;` — retour sans écriture), mais l'écran ne laisse même
pas arriver jusque-là.

## TEST 66 — invariants levés le 22.08.2026

* **MATERIAL** — *levé, et c'est le cœur de l'énoncé*. Annuler une Schicht ne
  bouge **aucune** pièce : `ARTIKEL IM LAGER 25 · AKTUELL DRAUSSEN 4 · UNTER
  MINDEST 0` identiques avant/après, `P-TEST40-Kegel 10·4·–·6·3` et
  `SH2 Scheibe 37·–·–·37·6` identiques. Sur le témoin QR du radar de retour,
  l'équation tient à l'unité : `37 − 2 = 35` puis `35 + 2 = 37`, `Bestand
  gesamt: 37` **immobile aux deux gestes**.
* **MONEY** — *levé par la négative, ce qui est la forme forte ici*. L'écran
  **annonce** 120,00 € « betroffen » et **ne déduit rien** : `LAGERWERT` reste
  `600,00 €`, l'article reste `5 Stück … 120,00 €`. La phrase le dit
  elle-même — « **Nichts wird automatisch abgezogen** ». Aucun euro perdu,
  aucun inventé, aucun compté deux fois.
* **STATUS** — *levé*. Un jour annulé **marque** ses positions au lieu de les
  effacer : `Mi 26.08.26` → `Mi 26.08.26` + `STORNIERT`, `MENGE` et `STATUS`
  de la position **inchangés**. Et la transition est **tracée** : la boîte
  annonce « Der Grund kommt in den Verlauf und in die Benachrichtigung », le
  motif est saisi, `state:eventlog` (×7) et `eventlog_archiv` (×5) l'écrivent.
* **SINGLE_SOURCE** — *levé sur les deux radars*. `#artikelStand` décide
  l'inventaire, les deux radars, la cascade **et** les KPI ; le
  `NACHBESTELL-RADAR` et son Vorschlag citent le même `mindest − imLager` ;
  le `RÜCKGABE-RADAR`, la chip `⏰ ÜBERFÄLLIG`, le KPI et la carte lisent le
  même `#offeneRueckgaben`.
* **IDENTITY** — *levé*. Le Storno frappe **la Schicht visée et elle seule** :
  la bannière monte de **+2 exactement** (les deux positions du jour annulé),
  les trois positions préexistantes gardent mot pour mot leur suite, et
  `T19-BAU-URLAUB` (autre Baustelle de la même semaine) n'apparaît nulle part.
* **TIME** — *hors périmètre et immobile* : la Schicht est montée sans
  Mitarbeiter, aucune heure n'a de destination à recevoir ; vérifié
  négativement — aucun `PATCH` sur une clé de paie hors la passe unique de la
  suppression de Baustelle.

---

---

## TEST 67 — UNTERKUNFT : CRÉER ET CONFIGURER (22.08.2026)

**MONEY — LEVÉ.** Un loyer de `600,00 €` payé en **deux versements** : `250 + 350 = 600` **au centime**, vérifié sur trois surfaces qui se répondent — la table (`BEZAHLT 250,00 €` puis `600,00 €`), la chip du bandeau (`600,00 € MIETE OFFEN` → **`350,00 €`** → **disparue**), et les deux versements **conservés séparément et datés** (`250,00 € (2026-08-22)`, `350,00 € (2026-08-22)`). Le second versement **s'ajoute** au premier au lieu de l'écraser : aucun euro perdu, aucun inventé, aucun compté deux fois. Au niveau agrégé : `MIETE GESAMT / MONAT` **2300 → 2900 €** à la création (**+600 exactement**) puis **2900 → 2300 €** à la suppression (**−600 exactement**).

**TIME — LEVÉ, ET C'EST L'INVARIANT CENTRAL DE CE TEST.** Une occupation appartient à des **jours**, et la borne est tenue **au jour près, dans les deux sens** : occupation `VON = 20.08` → le **19 reste vide** et le **20 s'allume** ; `VON = 19.08` → le **19 s'allume** ; `VON` restauré → le **19 se rééteint**. Aucun débordement sur le Kasten (qui court pourtant Mi→Do), aucun arrondi à la semaine.

**IDENTITY — LEVÉ.** La cellule du plan porte l'**`uuid`** de la maison (`7421534e-3d40-4b2f-9cb4-6465cdb78a6b`), jamais un libellé ; l'homme est lu à `input[list="k2-manames"].value` **dans sa propre ligne**, jamais déduit de l'ordre des lignes ; et le voisin de Kasten `T14-MA-B` garde ses **deux** maisons distinctes sur les **quatre** états mesurés.

**SINGLE_SOURCE — LEVÉ sur la Belegung, et prouvé par DEUX consommateurs indépendants.** Le module écrit, le plan lit : la colonne 🏠 n'a **aucune valeur propre** — elle retombe à `—` dès la période restaurée, et la maison **quitte la liste d'options** (6 → 5) dès la suppression, sans laisser de référence orpheline. Et la règle de période est tenue par deux lecteurs différents, mesurés **sur données préexistantes sans rien écrire** : le compteur `x/y BELEGT` du module comptait déjà **1/4** pour `TEILBELEGT` (période courante) et **0/4** pour `P-TEST49` (période 2027) et `LEER-OHNE-BAUSTELLE` (période révolue du 19.08) — trois maisons, trois occupants **nommés**, **un seul compté**.

**STATUS — LEVÉ.** `offen → teilweise → bezahlt` est une transition **écrite** : les deux versements datés restent lisibles séparément, rien n'est effacé pour changer d'état.

**MATERIAL — hors périmètre**, décision motivée : ce tick n'a touché aucune pièce, et les deux objets armés de la campagne vivent sur `P-TEST40-Kegel` (matériel) — intacts par construction.

**TRAÇABILITÉ — LEVÉE, ET COMPTÉE.** **6 actes métier → 6 `PATCH state:unterkunft` → 6 `state:eventlog` + 6 `state:eventlog_archiv`.** Une trace par acte, aucune écriture orpheline, aucun acte sans trace. L'écran l'avait annoncé avant de le faire (« Die Löschung wird im Verlauf protokolliert »).

## TEST 68 — INVARIANTS touchés

- **IDENTITY** — ✅ **tenu**. Le même occupant (`P-TEST68-MANN`) garde une
  identité cohérente entre le plan et le module : le `select` 🏠 porte l'**uuid**
  du logement (`ca8ebec0-…` puis `bee0c432-…`), jamais un libellé, et le module
  retrouve l'homme par son nom libre — ce que le Wortlaut (45) prescrit. L'app
  **dit** d'ailleurs qu'il n'est pas un Mitarbeiter (`1 × Kein Mitarbeiter mit
  diesem Namen`) : elle ne confond pas les deux registres.
- **STATUS** — ✅ **tenu**. Le même homme ne peut pas être « logé ici » et
  « logé là » en silence : le SETZEN **ferme** l'ancienne occupation en ouvrant
  la nouvelle, et la transition est annoncée comme tracée par la boîte du
  module. Aucun état double n'a été observé. *(Et quand il a été
  momentanément planifié dans deux Kästen le même jour, l'application l'a dit :
  `Doppel: 2×`, `⚠ >10h`.)*
- **TIME** — ✅ **tenu**. La période ouverte par le SETZEN est
  `2026-08-29 → 2026-08-29` : **le jour du déplacement, ni plus ni moins**.
- **MONEY** — **non touché** : `MIETE GESAMT / MONAT` est relu **2300,00 €**
  avant et après, au centime, une fois le sol rendu.
- **SINGLE_SOURCE** — ✅ **tenu et vérifié au code** : la comparaison
  logement ↔ Baustelle n'existe **qu'une fois** (`unterkunftPasstZuBaustelle`) ;
  `hausStufeVon` la délègue au lieu de la réécrire.

---

---

## 22.08 · RETEST `P1` / défaut `n°326` — la dernière Schicht et la Baustelle entière

### INVARIANTS

* **`SINGLE_SOURCE` — TOUCHÉ, ET C'EST LE CŒUR DU DÉFAUT.** Le fait « ce jour
  est la dernière Schicht du Kasten » avait **deux** lecteurs et **un seul**
  calcul : le geste le calculait, le libellé ne le lisait pas. Depuis le
  `n°326`, une seule autorité (`lib/woche.js#istLetzteSchicht`) alimente les
  deux consommateurs. Prouvé au banc (⑬ : la charnière isolée) et à l'écran
  (différentiel A → B → A′).
* **`STATUS` — TOUCHÉ, ET RESPECTÉ.** Trois Kästen sont passés d'existants à
  supprimés par une transition **explicite et tracée** (boîte nommée, portée
  énumérée, mot `LÖSCHEN` exigé, 48 écritures de purge). Aucun objet n'est resté
  actif d'un côté et supprimé de l'autre : `P-RETEST-KORB` = **0 occurrence**
  dans les deux semaines après rechargement complet.
* **`MONEY` — non touché, et vérifié quand même** : `🕒 0:00 h geplant · Lohn ≈
  0,00 €` en KW 35, identique avant et après. Les Kästen fabriqués ne portaient
  aucun Mitarbeiter, donc aucune heure et aucun euro.
* **`IDENTITY` / `TIME` / `MATERIAL`** : hors de portée du geste — aucun
  Mitarbeiter, aucune position de matériel, aucun horaire réel engagé.


---

## TEST 69 — 22.08 · MONEY et SINGLE_SOURCE, mesurés sur le parc Unterkunft

**`SINGLE_SOURCE` — ÉTAIT ROMPU, EST RÉTABLI.** Le fait critique est
« **quelle part du loyer du mois est payée pour personne** ». Il avait **deux**
autorités qui ne se parlaient pas :

- `verschwendung` (le panneau) → `1000 × 3/4 = **750,00 €**` pour
  `P-TEST51-TEILBELEGT` ;
- `aufteilungJeBaustelle` (le KPI `LEERSTAND`) → `**1000,00 €**`, la totalité,
  parce qu'il ignorait les Belegungen que l'autorité des têtes lit depuis
  l'`AUDIT G05`.

Les deux vivaient **sur le même écran, à douze lignes d'écart**. Le `n°327`
donne au modèle euros le **même repli** que `koepfeAm`/`kapazitaetsBilanz` :
les deux répondent désormais `750,00 €`, vérifié à l'écran (`LEERSTAND` passe
de `2300,00 €` à `2043,55 €`) **et** au banc (assertion ④ du `n327`, qui
compare les deux sorties sur les mêmes données).

**`MONEY` — AUCUN EURO PERDU, INVENTÉ NI DÉPLACÉ.** Le correctif touche un
chiffre **d'affichage** de la vacance, pas l'imputation :

- **branche sans Zuordnung** — `statistik/sammler.js` (l. 336-347) n'utilise ni
  `teile` ni `leerstand` : il impute le **Soll entier** au chantier de la
  fiche. Banc ⑩ : une seule position, `1000,00 €`, `baustelle: T12-D-APRES`,
  **aucune** position `Leerstand`, somme entrée = somme sortie ;
- **branche avec Zuordnung** — inchangée au centime. Banc ⑪ : part
  `500,00 €` sur le chantier + `Leerstand` `500,00 €` `baustelle: null`
  `wirkung: nicht_umlegen`, total **1000,00 €** ;
- à l'écran, `MIETE GESAMT / MONAT` vaut **2300,00 €** avant **et** après le
  correctif : le total dû n'a pas bougé, seule sa **répartition entre habité et
  vacant** est devenue vraie.

**`MONEY` — LES DETTES SURVIVENT À L'ENGAGEMENT.** Un contrat terminé garde ses
échéances : après `⏹ Vertrag beenden`, l'Übersicht écrit toujours
`TEILBEZAHLT · 2026-07: 400,00 € offen` et `ÜBERFÄLLIG · 2026-08: 700,00 €
offen`. Aucun euro dû ne s'efface avec le contrat qui l'a créé.

**`IDENTITY` — UNE PORTE QUI NE NOMME PAS SA CIBLE NE PEUT PAS LA GARANTIR.**
Le `n°328` était une atteinte à cet invariant : cinq contrats à l'écran, trois
indiscernables, et une boîte qui n'annonçait qu'un UUID. Rétabli et **prouvé
dans les deux sens** : la boîte nomme `P-TEST69-VERTRAG ·
P-TEST69-VERMIETER-2`, et c'est **ce contrat-là** qui est passé `BEENDET`
pendant que son voisin restait `AKTIF`… puis intact.

**`STATUS` — LA FIN D'UN CONTRAT EST UNE TRANSITION TRACÉE, PAS UNE
DISPARITION.** `Aktiv → Beendet` exige un **motif obligatoire** (bouton
`Beenden` relu `[disabled]` sans lui), coupe le terme au **jour du geste**
(`→ 2026-08-22`), laisse l'objet **lisible** et émet un avis. Aucun `DELETE`
au réseau sur 1876 appels.

**`TIME` — UNE NUIT PAYÉE EST UNE NUIT, PAS UN MOIS.** Le modèle §13 compte en
**nuits-places** : la maison occupée **une seule nuit** du mois
(`P-TEST51-LEER-OHNE-BAUSTELLE`, 19.08→19.08) rend `800 × (1 − 1/124) =
**793,55 €**` de vacance, et non `0` ni `800`. Vérifié au banc (⑥) et à l'écran
(le total `2043,55 €` ne s'obtient qu'avec ce terme).
---

## TEST 70 — ce que le tick prouve, et ce qu'il laisse

**MONEY.** Trois montants posés puis repris, sans reste : Versicherung
`14 491,14 € → 14 579,54 € → 14 491,14 €` (**±88,40 €**, au centime, retour
exact au sol) ; Kfz-Kosten `0,00 € → 347,50 € → 0,00 €` ; Ereignisse
`0,00 € → 120,00 € → 0,00 €`. Somme dérivée vérifiée en passant :
le panneau « UNNÖTIG » annonçait **467,50 €/Monat** = 347,50 + 120,00.
**Aucun euro perdu, inventé ni compté deux fois.**

**TIME.** Cinq échéances TÜV recalculées à la main et exactes au jour
(202, 174, 31, 13 jours de retard ; 20 jours d'avance), plus **54 jours**
pour l'entretien planifié. Deux échelles d'alerte coexistent (J-30/J-7 pour
le badge, J-60/J-30 pour le radar), **chacune annoncée là où elle sert**.

**IDENTITY.** Deux atteintes mesurées, une corrigée, une mise en file :
`n°330` — une carte nommait « personne » et datait quelqu'un ; **corrigé** ;
`FÜHRERSCHEIN-DATENBANK (5/69)` — quatre permis attachés à des ids que la
liste des Mitarbeiter ne porte plus ; **en file `P1`, terrain du TEST 71**.

**STATUS.** La suppression ne laisse aucun objet actif d'un côté et supprimé
de l'autre **parmi les quatre collections annoncées** ; pour `protokolle` et
`dokumente`, la réserve `P2` dit exactement ce qui n'a pas été vérifié.

**SINGLE_SOURCE.** Le `n°330` est un défaut de cette famille, et il est nommé
comme tel : le **nom** et la **date** du conducteur venaient de deux autorités
différentes sur une seule ligne. Ils viennent désormais de la même période,
ou de rien.

**MATERIAL.** Non touché ce tick.


---

## INVARIANTS TOUCHÉS PAR LE TEST 71

**IDENTITY — ÉPROUVÉ, ET UN DÉFAUT NOMMÉ.** Le magasin des permis est indexé
par `maId` ; **quatre entrées sur cinq pointaient un id que la liste des
Mitarbeiter ne porte plus** (`22zxqsj`, `p-saat-alpha`, `p-saat-bravo`,
`p-saat-delta`). Le compteur du panneau les additionnait aux hommes réels et
annonçait `(5/69)` pour **un** homme couvert. Défaut `n°333`, corrigé : le
numérateur et le dénominateur parlent désormais du **même ensemble**, et les
orphelines sont **nommées** au `title` d'un chip au lieu d'être retirées en
silence. **Aucune donnée effacée.**

**STATUS — ÉPROUVÉ.** Le même permis a porté ses quatre états dans le même
tick, et **trois surfaces indépendantes** l'ont dit du même mot au même moment :
le chip du tableau, le chip de la carte de Zuordnung, et le libellé de l'option
du `<select>`. Contre-épreuve : à l'état `abgelaufen`, la **vraie** voiture
`DA-AB 1100` porte le même chip rouge que le véhicule de campagne — un homme,
un état, toutes ses voitures.

**MONEY / MATERIAL / TIME** — non touchés ce tick (aucun euro, aucune pièce,
aucune heure n'entre dans la chaîne permis ↔ Zuordnung).

**SINGLE_SOURCE — RENFORCÉ.** Les quatre portes qui refusaient chacune avec sa
propre phrase (`zuordnen`, `zuordnungPeriodeSpeichern`, `protokollAnlegen`, et
l'écran) lisent maintenant **une seule** fonction, `fuehrerscheinSperre`. ⚠ Et
le tick a montré que cela ne suffit pas : les surfaces d'écran composaient la
**date** depuis le **statut**, qui ne la porte pas — une source unique pour le
*motif* n'empêche pas deux lectures divergentes d'un *champ*. Assertion `⑧′`
posée au banc.

### RETEST `P0` (Wortlaut 165) — 22.08.2026

 - **STATUS** ✅ — un même homme ne peut pas être « planifiable » ici et
   « gesperrt » là **le même jour** : `(69)` en Verwaltung = `69` au
   GF-Cockpit = `68 Dokument + 1 abwesend` chez l'assistant = refus de
   `setP`. La seule surface divergente était un **libellé**, pas un état
   (`n°334`). Les transitions sont tracées : dépôt → `(noch nicht
   kontrolliert)` → contrôle → hors liste → retrait du contrôle →
   `(unklar)`, chacune horodatée et signée à l'écran.
 - **IDENTITY** ✅ — `T14-MA-C` garde une identité unique de la fiche
   Verwaltung à la cellule du plan, à l'assistant et à la notification
   d'affectation. Le `namensPatch` du `n°323` n'a pas eu à intervenir : le
   nom posé est canonique.
 - **SINGLE_SOURCE** ✅ *(rétabli par le `n°334`)* — le fait « nombre d'hommes
   non planifiables » a **une** autorité (`nichtPlanbar`) et, désormais, **un**
   nom (`maNichtPlanbar`) chez ses deux consommateurs. Le `dokAbgelaufen` du
   module `diagnose` reste distinct **et l'est vraiment** : il compte des
   documents dont `status === "abgelaufen"` — autre fait, autre source,
   documenté comme tel.
 - **TIME** — non touché : aucune heure n'a changé de destination. Le plan de
   KW 34 est rendu au chiffre près (`45:00 h`).
 - **MONEY** — non touché : `Lohn ≈ 256,75 €` avant et après.

## RETEST `P2` · `n°335` · `n°336` (22.08)

 - **STATUS** — éprouvé, et c'est l'invariant du tick. Un document a **un**
   statut (`gueltig` · `laeuft_ab` · `abgelaufen` · `unbefristet`,
   `verwaltung/logic.js#dokumentStatus`). Le même document ne peut pas être
   « périmé » sur un écran et « bientôt périmé » sur un autre : c'était le
   `n°335`. Après correctif, les cinq lecteurs de `laeuftAbListe` disent tous
   la même chose, chacun dans sa granularité — Diagnose sépare, la Verwaltung
   détaille ligne à ligne, le GF annonce l'union **et le dit**.
 - **SINGLE_SOURCE** — tenu et renforcé : `laeuftAbListe` reste l'unique
   autorité du fait « document en fin de vie ». Aucun écran ne recalcule la
   règle ; le `n°335` n'était pas un second calcul, c'était un mauvais nom
   sur le résultat du seul calcul. Vérifié par balayage des cinq
   consommateurs.
 - **IDENTITY** — non touché : `WER IST NICHT PLANBAR (69)` immobile de bout
   en bout du différentiel ; le porteur du document de campagne
   (`T14-MA-C`) est nommé pareil sur les trois écrans.
 - **MONEY** — non touché : `3108,00 €` de Verwaltung, `660,00 €` de Lohn,
   `-3768,00 €` de bénéfice, identiques en A et au retour à A.
 - **TIME** — non touché : aucune heure, aucune Schicht n'entre dans ce tick.
 - **MATERIAL** — non touché.

---

## `n°339` (22.08) — invariants touches et reverifies

**STATUS** — *un meme objet ne peut pas etre actif ici et annule la sans transition tracee.*
La session etait **morte cote serveur** (`400` sur le renouvellement, `401` sur chaque
lecture) et **vivante a l'ecran** pendant **70,5 s**, dont **61,1 s apres** que le serveur eut
dit non. La transition existait — elle arrivait simplement bien apres le fait, et sans
temoin. Elle est desormais tracee au **premier** refus (+29,1 s, meme fenetre de 100 ms).
**Reverifie a l'ecran apres correctif.**

**SINGLE_SOURCE** — *un fait calcule critique a une autorite prouvee, et les consommateurs
l'utilisent.* Le miroir `spiegel:` du `localStorage` est un **repli** pour le tunnel, pas une
source. Sur un `401` il devenait la source **silencieuse** de tout l'ecran : `sGet` rendait
des valeurs perimees avec l'aplomb d'une donnee fraiche. Le risque n'est pas seulement
visuel — les repositories travaillent en **lire-modifier-ecrire** (`sSeriell`), donc une
lecture servie par le miroir suivie d'une ecriture mise en file pouvait **reecrire un etat
calcule sur des valeurs perimees** apres reconnexion. Le repli demeure (l'ecran ne casse
pas), mais il ne dure plus qu'une fraction de seconde avant que la main soit rendue.

⚠ **MONEY / MATERIAL / TIME / IDENTITY** : **non touches**. Aucun objet metier n'a ete cree,
modifie ni supprime pendant ce tick ; les seules ecritures sont deux bascules de langue
(`app:ui`), dont la derniere **rend** le sol (`de`).

---

## RETEST `P2` l.245 (22.08) — `STATUS` et `IDENTITY` sur l'objet « session »

**`STATUS` — PROUVE.** Une session ne peut pas etre morte au serveur et vivante ailleurs sans
transition tracee. Les trois lieux ont ete releves ensemble, au meme instant, toutes les
250 ms : le **serveur** (`400` sur `/auth/v1/token`, puis `401 42501` sur `/rest/v1/`),
l'**ecran** (formulaire de connexion + `Deine Sitzung ist abgelaufen…`) et le **magasin**
(presence de `sb-…-auth-token`). Ils convergent : `1,02 s` d'ecart en page oisive, `253 ms` en
page active, `9,43 s` quand la cle est deposee sur l'ecran de connexion deja affiche,
**immediatement** au chargement suivant. **Aucun etat mixte durable.**

**`IDENTITY` — PROUVE.** Le jeton mort ne fabrique pas une seconde identite : pendant qu'il
est encore en magasin, **aucune** requete ne part avec lui (1 requete en 54,4 s, et c'est le
renouvellement qui echoue), **aucun** ecran ne le lit — le seul autre lecteur,
`DiagnoseView#speicherSnapshot`, n'en tire que des octets et des noms de cles — et la
connexion suivante l'**ecrase** par une session neuve (`expires_at 1787409144`,
`refresh_token` different) au lieu de coexister avec lui.

⚠ **MONEY / MATERIAL / TIME / SINGLE_SOURCE** : **non touches**. Aucun objet metier cree,
modifie ni supprime ; les seules ecritures du tick sont cinq perturbations de la cle de
session et sa sauvegarde, **toutes annulees dans le meme tick** (`localStorage` revenu a ses
**114** entrees d'ouverture).


## RETEST `P2` (26.08) · `n°342` — ce que le canal refuse ne coute PAS

La ligne de file craignait que « deux navigateurs cessent de se synchroniser ».
**La mesure dit non**, et c'est mesure aux deux bouts, pas deduit :

| invariant | ce qui a ete mesure | etat |
|---|---|---|
| `TIME` / `MONEY` / `MATERIAL` | **aucune ecriture metier de tout le tick** — le seul fait ecrit est `app:ui` (la langue), stimulus du differentiel, **restaure a `de`** et verifie a l'ecran dans les deux onglets | **intacts, par construction ET par mesure** |
| `IDENTITY` | la valeur ecrite par l'onglet A est arrivee **identique** a l'onglet B dans les DEUX etats (canal vivant `fr`, canal refuse `de`) — jamais un autre objet, jamais une autre valeur | **tenu** |
| `STATUS` | l'etat du canal a desormais **une** autorite lisible (`kanalstatus`), la ou il n'en avait aucune ; les transitions `SUBSCRIBED → CHANNEL_ERROR → SUBSCRIBED` sont tracees et **dites une fois** | **ameliore, prouve a l'ecran** |
| `SINGLE_SOURCE` | « ce canal est-il vivant ? » n'avait **aucun** moteur ; il en a **un**, lu par les trois abonnements. Le socket ouvert et les heartbeats « ok » ne sont **pas** des reponses a cette question — c'est exactement ce que la perturbation 2 a demontre | **pose** |

⚠ **Ce que je ne revendique pas** : le retard de 15 s en mode degrade n'est
compare a **aucun budget** — `PERFORMANCE-BUDGETS.md` n'en porte pas pour la
propagation entre navigateurs, et je n'en invente pas un en chemin. Les deux
chiffres (**273 ms** / **7 672 ms**) sont deposes comme **mesures**, pas comme
seuils.

---

## 27.08 — RETEST `P3`, LE SOL DU TEST 71 APRES UN RECHARGEMENT COMPLET

Le tick n'a **rien ecrit** sur le terrain mesure. Ce qu'il prouve est d'une
autre nature que d'habitude : non pas qu'un calcul est juste, mais qu'un fait
lu a l'ecran **survit a la disparition de la memoire qui le portait**.

| invariant | ce qui a ete mesure | etat |
|---|---|---|
| `IDENTITY` | « `T4-MA-STORNO` porte le permis `P-TEST17-FS-0001` » et « `P-TEST71-FZ` n'existe plus » traversent un **processus navigateur neuf**, un **rechargement complet** et une **session Claude neuve**, et reviennent **identiques**. Ils sont donc persistes dans `state:fuhrpark`, pas tenus par un composant. Le meme homme est le meme homme sur les six surfaces du Fuhrpark, et le vehicule supprime est absent des six. | **tenu, et c'est le fait central du tick** |
| `STATUS` | `GÜLTIG` (puce verte) pour le seul permis enregistre ; `44` vehicules annonces **par six compteurs independants** qui ne se contredisent pas (`Fahrzeugliste`, `Zuordnung`, `Übergabe-Protokolle`, `Fahrzeugpostfach`, `ADAC 0/44`, `Fahrten je Fahrzeug`) | **tenu** |
| `SINGLE_SOURCE` | la recherche globale de l'application, **autorite independante** des ecrans du Fuhrpark, rend le meme verdict qu'eux : rien pour `P-TEST71`, quatre resultats pour un temoin vivant. Deux chemins de lecture, une seule verite. | **tenu** |
| `MONEY` / `TIME` / `MATERIAL` | **zero ecriture metier** : `state:fuhrpark` = 15 `GET`, 0 `PATCH`/`POST`/`DELETE`. Les deux seules ecritures du tick sont le `PATCH state:dispoprofiles` (v. 3497) que le correctif du `n°307` prescrit pour un vrai changement de profil, et un `POST /auth/v1/token` de renouvellement de session. | **intacts, par mesure et non par construction** |

⚠ **Ce que je ne revendique pas.** Je **n'ai pas relu** la version `196` de
`state:fuhrpark` : lire le corps de la cle aurait demande de tirer le blob
entier. Ce que j'affirme est plus etroit et entierement mesure — **aucune
requete du tick n'a pu la changer**. Et les **4 entrees de permis orphelines**
restent orphelines : la puce les **nomme**, ce qui est la regle du `n°333` ;
decider s'il faut les effacer serait une **regle d'affaires**, elle appartient
a le propriétaire.


### `n°343` (27.08) — IDENTITY et MONEY, mesures citees

**IDENTITY.** Avant : le plan pouvait porter un nom que **rien** ne rattachait
a une personne, et le systeme en fabriquait un « travailleur » sans dossier.
Mesure du tick : **4** champs dans cette situation sur **28** champs nommes
(11 semaines, 224 cellules). Apres nettoyage et fermeture de la porte :
**11 semaines / 224 cellules / 24 champs nommes / `0` non resolu**, et la
porte empeche d'en creer un nouveau — verifie a l'ecran par trois gestes
refuses et **zero `PATCH`**.

**MONEY.** `Lohn ≈ 0,00 €` **avant et apres** le nettoyage, sur `KW 09` comme
sur `KW 10`. Les 7:30 h retirees de chaque semaine n'etaient portees par
**aucun** des 69 salaries — c'est la definition meme du defaut. **Aucun euro
d'aucune personne reelle n'a bouge.** Le banc `n343` ⑩ prouve la regle en
amont de l'argent : une cellule refusee ne produit **aucun** Einsatz
(`weekEinsaetze` rend `[]`), donc rien a payer au nom de personne ; la
contre-epreuve rend **1 Einsatz, `net = 450` min**.

**TIME.** Les 15:00 h totales retirees (2 × 7:30) ne sont **pas** perdues pour
quelqu'un : elles n'avaient pas de destinataire. Elles ne sont **pas** non plus
recomptees ailleurs — le balayage final ne trouve aucun champ nomme neuf.

**STATUS.** Les deux cellules etaient `0/1 bestätigt` ; elles sont `0/0`. Aucune
transition de confirmation n'a ete franchie : `meldeEntfernt` sort avant toute
notification sur une cellule jamais confirmee — verifie au code (l.2994) et
par l'absence de toute ecriture `state:notif*` au reseau.

**SINGLE_SOURCE.** La regle « ce nom designe-t-il quelqu'un ? » vit desormais a
**un seul endroit**, `darfEingeplantWerden`. Les trois autres portes du plan
l'APPELLENT ; la quatrieme (`tauschImPlan`) est sure par construction ; la
cinquieme (import) est nommee en file plutot que dupliquee.

**`n°343` — contre-epreuve, et ce qu'elle ajoute aux invariants.** La porte
OUVRE : `T14-MA-B` debloque a ete **accepte** et ses `7:30 h` sont apparues
au plan (`0:00 h -> 7:30 h geplant`), puis **retirees** avec lui
(`-> 0:00 h`). **TIME** : l'heure suit la personne, dans les deux sens, sans
residu. **MONEY** : `Lohn ≈ 0,00 €` du debut a la fin — ce Mitarbeiter de
campagne n'a pas de tarif, donc aucun euro n'a ete cree ni detruit.
**IDENTITY** : le compteur `NICHT PLANBAR` est revenu a **69** avec les
**quatre memes motifs** sur le meme homme — l'etat d'exploitation de le propriétaire
est rendu a l'identique.
