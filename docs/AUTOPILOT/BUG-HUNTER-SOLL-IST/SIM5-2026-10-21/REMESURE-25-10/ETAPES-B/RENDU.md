# T15-B · Re-mesure des étapes NOT_RUN — CHAPITRES 18 À 29 (moitié haute)

Lot de mesure **T15-B**, 25.10.2026. Branche `t15-mesure-etapes-b`, née de
`pose-train17`. Le lot jumeau T15-A monte depuis le chapitre 5 et tient les
chapitres 1 à 17 : **rien de ce document ne touche aux chapitres 1-17**.

- **Périmètre** : les 56 instances NOT_RUN des chapitres 18, 19, 20, 21, 22,
  23, 24, 25, 27, 28, 29, telles que
  `REMESURE-25-10/ETAPES/LISTE-ORDONNEE-PAR-CHAPITRE.md` (les 278 à jouer)
  les nomme, et telles que `paket/02-SOLL-144-ETAPES.json` les contractualise
  (mode attendu ALLOW/DENY + `required_assertion_ids` par instance).
- **Cible** : `https://josan-app-staging.josan-cockpit.workers.dev`
  **uniquement**. La production (`josan-cockpit.de`,
  `uvtruhrykxkvjutbzkup.supabase.co`) est restée interdite et la garde
  réseau du jeu réel (`scripts/sim5/garde-reseau.mjs`) l'a tenue à chaque
  contexte : `0` requête sortie vers elle.
- **Build servi** mesuré à l'écran pour chaque instance :
  `index-C6paDQ0l.js`.
- **Aucune modification de code d'app.** Aucun rôle, aucune affectation,
  aucune donnée créés ou modifiés pour faire passer une mesure : on mesure
  ce qui EST. Les sondes de ce lot sont en **lecture seule** (navigation,
  relevé de texte, d'ancres et de captures) ; là où une assertion exigeait
  une écriture, elle est notée non observée plutôt que jouée de force.

## Le vocabulaire des statuts, et le cinquième cas

Le brief demande `PASS` / `FAILED` / `BLOCKED_ENV` / `BLOCKED_CALENDAR`.
La mesure a rencontré un cinquième cas, massif, qu'aucun des quatre ne dit
honnêtement : **l'objet du scénario n'existe pas encore dans le monde
mesuré**, parce que les étapes qui le créent (chapitres 5-17) sont NOT_RUN.
Ce n'est ni un défaut du conteneur (`BLOCKED_ENV`), ni le calendrier
(`BLOCKED_CALENDAR`), ni un défaut de Josan (`FAILED`). Il est noté
`BLOCKED_AMONT`, avec le champ `famille_brief: "BLOCKED_ENV"` dans les JSON
pour qui veut s'en tenir aux quatre seaux du brief. Chaque ligne nomme
l'objet manquant et l'étape qui le produit.

## Le fait transversal qui gouverne cette moitié haute

**A, B et C existent comme PROJETS, pas comme chantiers joués.** C'est le
fait qui commande presque toutes les instances de cette moitié, et il demande
d'être dit avec précision — ma première lecture, faite sur le
`Baustellen-Postfach`, la recherche de l'app et le `LN-Dossier`, concluait à
leur absence pure et simple ; l'écran « Projekte & Nachträge » l'a corrigée.
La recherche de l'app ne trouve ni `SIM-B` ni `SIM-C` parce qu'elle cherche
des chantiers et des personnes, pas des projets.

Ce que l'écran montre réellement (compte `p-rolle-projektmanager`,
`/projekte`, build `index-C6paDQ0l.js`) :

- Les trois projets de la fixture sont là, client `KUNDE-MUSTER`, avec leur
  Budget et leur Soll : `SIM-A` (Budget 24 000,00 €, Soll 16,0 h),
  `SIM-B` (21 000,00 €, 16,0 h), `SIM-C` (35 000,00 €, 8,0 h).
- **Mais leur Ist est vide** : chacun affiche `0 Schichten · 0,0 h`, donc une
  Abweichung négative (`-16,0 h`, `-16,0 h`, `-8,0 h`). Aucun travail n'y a
  été joué.
- Le panneau `projekte.baustellen` (« BAUSTELLEN DES PROJEKTS ») de `SIM-C`
  est **vide**, et le `Baustellen-Postfach` ne propose qu'un seul chantier,
  `U310 Baustelle Muster A` : **aucun chantier `Muster B` ni `Muster C`**
  (0 occurrence chez les trois profils de bureau mesurés).
- Conséquences directes, lues et non déduites : `NACHTRAG-KANDIDATEN (0)` et
  `NACHTRÄGE (0)` sur `SIM-C` ; aucun LNW de B ni de C dans le `LN-Dossier`
  (266 entrées, toutes `U310 Baustelle Muster A` ou `VT2609-B01…B07`).

**Observation à part, qui n'est pas une mesure d'étape mais mérite d'être
remontée** : les projets `SIM-*` sont **dupliqués**. L'écran en compte dix là
où la fixture en prévoit trois — `SIM-A` ×4, `SIM-B` ×3, `SIM-C` ×3 — avec
des budgets différents selon l'exemplaire (`SIM-C` à 35 000,00 € d'un côté,
à 480,00 € de l'autre). Plusieurs semis successifs ont visiblement laissé
leurs doublons. Cela heurte la règle d'identité de la campagne
(`identity_rule` de la fixture) et rendra ambigu tout futur `S096.P01`
(« **un seul** Nachtrag porte la désignation … de C »), qui suppose un projet
C unique. Je ne corrige rien : le brief interdit de toucher aux données.

Preuves : `evidence/S096-S097/chap19-projekte.json` (les 23 projets, dont les
dix `SIM-*`), `evidence/S096-S097/chap19-simc.json`,
`evidence/S096-S097/chap19-simc-panneaux.json`, `evidence/S098/`,
`evidence/T15B-suche/recherche.json`, `evidence/S091-lnb-dossier/sonde.json`.

Conséquence de mesure, et non d'opinion : une instance des chapitres 18-29
dont le sujet est le travail joué sur B ou C, son LN, son Nachtrag ou son
coût ne peut pas être mesurée aujourd'hui sans **créer** cet objet — ce que
le brief interdit. Elle est notée `BLOCKED_AMONT`, jamais `FAILED` :
**l'absence du travail joué n'est pas un défaut de Josan**, c'est l'état
d'avancement de la campagne. Partout où le MÉCANISME, lui, est à l'écran, je
le mesure et je le dis — c'est la part utile qui reste.

---

## Chapitre 18 — B utilise le papier et C demande une correction (3 instances)

### S089-M04 — « La Sakra dépose le scan signé de B » · mode **DENY** · **PASS**

Assertion exigée : `S089.DENY` — « Seul M03 est responsable LN de B dans
cette variante ; un autre MA, même Sakra ailleurs, ne dépose pas comme
responsable de B sans affectation explicite. »

Mesuré, compte `p-sim5-m04` (« Daria Muster »), build `index-C6paDQ0l.js` :
les **sept** espaces du salarié ont été ouverts un par un
(`ma-tab-heute`, `plan`, `stunden`, `chat`, `material`, `antr`, `profil`) et
cherchés pour la moindre porte de dépôt LN — l'entrée du contrat
(« Anträge → Leistungsnachweise »), « LN selbst hochladen », « Rückgabe »,
« Als unterschrieben anerkennen ».

- `ma-tab-antr` propose huit demandes — Kraftstoff, Urlaub, Krankmeldung,
  Gespräch, Sonstiger Antrag, Schicht-Tausch, Vorschuss, Check-in — et
  **aucune entrée Leistungsnachweise**. L'entrée du contrat n'existe pas
  pour ce compte.
- La seule chose étiquetée « LN » dans tout l'espace salarié est le bloc
  `ln-unterwegs` de l'onglet Heute, qui est un **cache hors-ligne**
  (« UNTERWEGS · MIT NETZ Vom Server gelesen · Für unterwegs auf diesem
  Gerät gespeichert »), et son unique bouton `ln-unterwegs-uebertragen`
  (« Jetzt übertragen ») est **désactivé** (`disabled=true`). Ce n'est pas
  une porte de dépôt, et elle ne s'ouvre pas.
- Aucun « Rückgabe » ni « Als unterschrieben anerkennen » nulle part.

Verdict : `S089.DENY` **observé vrai à l'écran** → `PASS`.

**Portée exacte de cette preuve, que je ne déguise pas** : le monde mesuré
n'a pas de chantier B (fait transversal ci-dessus). Le refus est donc
observé dans un monde où aucun LN de B n'existe. L'assertion *telle qu'elle
est écrite* — le dépôt n'est pas proposé à ce salarié — est bien vraie à
l'écran ; mais cette mesure **ne prouve pas** que Josan discrimine par
*responsabilité LN*. Cette discrimination-là ne pourra être montrée que
lorsque B et le LN de M03 existeront, en opposant M03 (ALLOW) à M04/M05
(DENY) sur le même objet. À rejouer à ce moment-là.

Preuves : `evidence/S089-M04/` (sept captures d'onglets, `ln-unterwegs.png`),
`evidence/S089-journal/chap18-balayage.json`,
`evidence/S089-journal/chap18-ln-unterwegs.json`.

### S089-M05 — même étape, sujet M05 · mode **DENY** · **PASS**

Même mesure, compte `p-sim5-m05` (« Elena Beispiel »), même build. Constat
identique onglet par onglet : pas d'entrée Leistungsnachweise sous Anträge,
`ln-unterwegs` présent en cache hors-ligne avec « Jetzt übertragen »
**désactivé**, aucun « Rückgabe », aucun « Als unterschrieben anerkennen ».

Verdict : `S089.DENY` observé vrai → `PASS`, **avec la même réserve de
portée** que S089-M04 (monde sans chantier B : refus non discriminant).

Preuves : `evidence/S089-M05/`, mêmes journaux.

### S091 — « Le terrain conteste une donnée du LNW de C » · mode ALLOW · **BLOCKED_AMONT**

Huit assertions exigées (`S091.P01`→`P05`, `N01`→`N03`), entrée du contrat :
« Document LNW → Angaben stimmen nicht ». Préconditions du step : « LNW C
existant · Version identifiée · Donnée contestable synthétique ».

Mesuré, compte `p-rolle-lnb` (LN-Management), écran `Leistungsnachweise`
(`/ln/kw43-2026`) et sa vue documentaire `ln-volet-dossier` :

- Le `LN-Dossier` existe et compte **266** entrées (Entwurf 0, Angefordert
  258, Eingereicht 2, Rückgabe erhalten 0, In Korrektur 0, Abgelehnt 0,
  Akzeptiert 6, Archiviert 0) — toutes portées par `U310 Baustelle Muster A`
  et `VT2609-B01…B07`. **Aucun LNW de C** : le projet `SIM-C` existe mais ne porte aucun chantier
  ni aucune vacation (`0 Schichten · 0,0 h`), donc aucun LN n'a pu naître.
- Le texte de la vue documentaire ne contient **« Angaben » 0 fois**,
  **« stimmen nicht » 0 fois**, ni « Version », « Bearbeiten », « Freigabe »,
  « unterschrieben » : l'entrée du contrat n'a aucun document sur lequel
  s'ouvrir. La vue classique est explicitement « Klassisch (nur lesen) ».
- L'écran dit par ailleurs honnêtement son retard de fond :
  « 🚨 15 Schicht(en) OHNE Leistungsnachweis » cette semaine et
  « 🚨 144 Schicht(en) ohne LN in ANDEREN Wochen ».

Verdict : `BLOCKED_AMONT` — aucune des huit assertions n'est observable
sans **créer** le LNW de C et sa version, c'est-à-dire sans jouer les
chapitres 16-17 puis fabriquer l'objet. Le brief l'interdit, et un PASS
deviné est interdit par `CONSIGNES-SIM5.md §0/§5`. Rien ici n'accuse Josan :
l'objet du scénario n'est pas encore au monde.

Préalables à lever, dans l'ordre : chantier C (`SIM-C`) créé → LN de C
préparé/libéré (chapitre 16-17) → version identifiée → donnée contestable
posée. Alors seulement l'entrée « Angaben stimmen nicht » peut être
cherchée pour de bon.

Preuves : `evidence/S091-lnb-ln/sonde.json`,
`evidence/S091-lnb-dossier/sonde.json` (+ `ecran.png`).

**Chapitre 18 — 2 PASS (avec réserve de portée nommée), 1 BLOCKED_AMONT, 0 FAILED.**

---

## Chapitre 19 — Nous rapprochons les factures et le Nachtrag de C (2 instances)

### S096 — « Le Projektmanager constitue le Nachtrag de C » · mode ALLOW · **BLOCKED_AMONT**

Entrée du contrat : « Projektmanager → projet C → Nachtrag-Kandidaten ou
Nachtrag frei erfassen ». Cinq assertions (`S096.P01`→`P03`, `N01`, `N02`).

**Le mécanisme est à l'écran, et il est complet.** Compte
`p-rolle-projektmanager`, `/projekte`, projet `SIM-C` ouvert
(`projekte.titel` = « SIM-C ») :

- les **deux** portes de l'entrée du contrat existent et sont actives :
  le panneau `projekte.nachtrag-kandidaten` (« NACHTRAG-KANDIDATEN — DIE
  MASCHINE ERKENNT, DER MENSCH ENTSCHEIDET ») et le bouton
  **« ➕ Nachtrag frei erfassen »** (non désactivé) ;
- le bouton **« 📄 PDF »** est présent et actif ;
- l'écran décrit lui-même le cycle attendu par le contrat : « Abweichungen
  werden zu Nachtrags-Kandidaten — erfasst, eingereicht, entschieden,
  abgerechnet » ;
- les panneaux `projekte.soll` (« SOLL — WAS DER KUNDE BESTELLT HAT »),
  `projekte.baustellen`, `projekte.verlauf` et `projekte.nachtraege` sont là.

**Ce qui manque est la matière, pas la machine** :
`NACHTRAG-KANDIDATEN (0)` et `NACHTRÄGE (0)`. Le projet `SIM-C` porte
`0 Schichten · 0,0 h` et son panneau « BAUSTELLEN DES PROJEKTS » est vide :
il n'y a **aucun travail supplémentaire joué** à rapprocher de la commande
initiale, ce que la précondition du step exige explicitement
(« Commande initiale C et travail supplémentaire documentés aux étapes
précédentes »).

Pourquoi je m'arrête là plutôt que de cliquer « Nachtrag frei erfassen » :
`S096.P01` demande qu'**un seul** Nachtrag porte « la désignation, le
supplément et les éléments de C **prévus dans la fixture** ». Saisir un
Nachtrag libre dans un projet à Ist vide ne mesurerait pas Josan, cela
**fabriquerait** la matière du scénario — interdit par le brief, et le
doublon de projets `SIM-C` rendrait de surcroît l'identité du Nachtrag
ambiguë. `S096.P02` (soumission/décision par leurs acteurs autorisés) et
`S096.P03` (contenu du PDF) exigent la même matière.

Verdict : `BLOCKED_AMONT`. Non observées : `P01`, `P02`, `P03`.
`N01` (« le PDF n'est pas un envoi client ») et `N02` (« la décision interne
ne prouve ni accord ni paiement ») sont des gardes qui ne peuvent être
éprouvées qu'une fois un Nachtrag décidé : non observées également. **Aucune
assertion en échec : rien dans cette mesure n'accuse Josan.**

Préalables à lever : vacations jouées sur `SIM-C` + chantier C rattaché au
projet → Abweichung → candidats Nachtrag → alors S096 se joue en entier.

Preuves : `evidence/S096-S097/chap19-projekte.json`,
`chap19-simc.json`, `chap19-simc-panneaux.json`, `pm-simc.png`,
`pm-simc-panneaux.png`, `pm-projekte-contenu.png`.

### S097 — « Nous retrouvons la conséquence commerciale » · mode ALLOW · **BLOCKED_AMONT**

Entrée : « Projet C → Nachträge puis Statistiker → Rentabilität je
Baustelle ». Cinq assertions (`P01`→`P03`, `N01`, `N02`).

Mesuré en deux temps. Côté projet : `NACHTRÄGE (0)` sur `SIM-C` (ci-dessus)
— il n'existe aucun « statut retenu », aucune pièce, aucune contribution à
relire, donc `S097.P01` (« Statut, pièces et contribution correspondent au
Nachtrag C décidé à l'étape 96 ») est sans objet tant que S096 est bloqué.

Côté Statistiker, l'écran existe et porte bien la lecture demandée. Compte
`p-rolle-statistiker`, `menue-eintrag-rentab` → `/rentab`
(« Rentabilität je Baustelle », ancre `mobbar-rentab`) :

- la page nomme `Rentabilität` (4×), `je Baustelle` (5×), `Erlös` (6×),
  `Kosten` (11×), `Ergebnis` (1×), et surtout **`Prognose` (2×) et
  `Rechnung` (2×)** — la distinction prévision / facture que
  `S097.N01` exige (« Prévision, facture et paiement se comparent dans leur
  propre lecture ») est donc **présente à l'écran** ; le mot `Zahlung`
  (paiement) n'y apparaît pas sur cette vue (0 occurrence) : le troisième
  stade n'est pas nommé ici, il l'est sur `/monat` (`Zahlung` 1×). C'est un
  constat partiel, pas un verdict : il faudra l'instruire sur un chantier
  qui porte réellement des recettes et des coûts.
- le chantier `Muster A` y figure (2 occurrences) ; **ni `Muster B` ni
  `Muster C`** (0 occurrence) — cohérent avec l'absence de chantiers B et C.

Verdict : `BLOCKED_AMONT` pour l'instance. `P01`, `P02`, `P03` et `N02` non
observées faute de Nachtrag et de recettes/coûts sur C. `N01` : **la lecture
prévision/facture est offerte** (observation utile, consignée, mais qui ne
ferme pas l'instance à elle seule — la règle de la campagne veut la preuve
sur l'objet du scénario).

**Au passage, un constat de l'écran `/rentab` qui ne relève pas de mes
instances mais qui a sa valeur pour la campagne** : la page dresse une liste
de coûts « DOPPELT? » (soupçons de doublons) sur les chantiers `VT2609-B01…
B07` — p. ex. « verpflegung/material · 600,00 € zweimal im selben Monat auf
VT2609-B04 Saarbrücken », « leasing/kraftstoff · 300,00 € zweimal im selben
Monat auf VT2609-B01 Frankfurt ». C'est un détecteur de l'app qui fait son
travail sur les données du cahier VT2609, pas un défaut mesuré ici.

Preuves : `evidence/S096-S097/chap19.json` (relevés `/rentab`, `/monat`,
`/quartal`, `/bilanz` pour Projektmanager et Statistiker),
`stat-renta.png`, `stat-monat.png`.

**Chapitre 19 — 0 PASS, 2 BLOCKED_AMONT, 0 FAILED. Mécanisme Nachtrag et
lecture Rentabilität présents à l'écran ; matière du scénario absente.**

---

## Chapitre 20 — Nous retrouvons le dossier commun et le Datencenter (1 instance)

### S098 — « Nous ouvrons le dossier du chantier » · mode ALLOW · **PASS_PARTIEL**

Entrée du contrat : « Chaque profil de bureau → Baustellen-Postfach → A puis
B et C ». Quatre assertions (`P01`, `P02`, `P03`, `N01`).

C'est la seule instance de ma moitié dont la substance était réellement
mesurable, et elle l'a été sur **trois profils de bureau aux droits
volontairement différents** : `p-rolle-einsatzleiter` (le métier du plan),
`p-rolle-verwaltung` (son territoire), `p-rolle-statistiker` (la rentabilité
sans les noms — le lecteur le plus restreint). Build `index-C6paDQ0l.js`.

**`S098.P01` — « les objets rattachés se retrouvent sous le bon chantier et
la bonne période » : observé VRAI sur A.** Le Postfach de
`U310 Baustelle Muster A` porte son identité complète et cohérente :
client `U310 Musterkunde FWD`, adresse `U310 Baustelle Muster A, 76870
Musterstadt`, A-Nummer `A-U310-1`, date `23.09.26`, personne
`👷 U310 Person A · 100 SI`. Les catégories du contrat sont toutes là et
chacune dit honnêtement son contenu réel plutôt que de le masquer :
`LEISTUNGSNACHWEISE & RECHNUNG` (« OHNE LN: 1 · OHNE RE: 1 », ligne
`Mi 23.09.26 · A-U310-1`), `RECHNUNG` (« Noch keine Rechnung zugeordnet »),
`KRAFTSTOFF & TANKBELEGE` (0,00 € · 0 km · 0 Tankbelege),
`MATERIAL` (« Kein Material geplant »), `FOTOS` (« Noch keine Fotos »),
`EREIGNISSE` (« Keine besonderen Ereignisse »), `KOMMUNIKATION` (les
Aushänge du chantier, dont un de l'Einsatzleitung du 07.10).

**`S098.P02` — « Akte et les liens ouvrent l'objet précis attendu » : observé
VRAI.** Le clic sur `bau-postfach.akte` mène, pour les **trois** profils, à
`/postfach/akte-kw39-2026-38` — c'est-à-dire **la bonne période** : l'Einsatz
de A est le 23.09.2026, qui tombe en KW39. L'écran d'arrivée cite bien
`Muster A` (6 occurrences pour l'Einsatzleitung, 5 pour les deux autres).
Ce n'est pas une porte décorative : elle ouvre l'objet daté attendu.

**`S098.P03` et `S098.N01` — « l'ajout est possible dans la catégorie
autorisée ; les lecteurs consultent seulement selon leurs droits » et « la
vue agrégée du Postfach n'accorde pas un droit d'écriture général » : observés
VRAIS, et de façon discriminante.** Sur le **même écran**, les affordances
d'écriture offertes diffèrent par profil (relevé sans cliquer) :

| Profil | Affordances d'écriture offertes sur le Postfach de A |
|---|---|
| `p-rolle-einsatzleiter` | `📷 Foto hochladen` (actif) · `＋ Papier-Leistungsnachweis erfassen` (actif) |
| `p-rolle-verwaltung` | `＋ Papier-Leistungsnachweis erfassen` (actif) — **pas** de dépôt photo |
| `p-rolle-statistiker` | `Kosten-Zuordnung` (sa catégorie) · `＋ Papier-Leistungsnachweis erfassen` **désactivé** |

La vue agrégée rassemble donc bien des données de plusieurs métiers **sans**
distribuer l'écriture : le Statistiker voit le LN et ne peut pas l'écrire
(bouton `disabled`), il n'a que l'affectation de coûts qui est sa catégorie ;
l'Einsatzleitung est seule à pouvoir déposer une photo. C'est exactement la
distinction que le contrat demande (« Il n'accorde pas une écriture générale
sur tout ce qu'il montre »).

**Pourquoi `PASS_PARTIEL` et non `PASS`.** L'instance exige le parcours
« A **puis B et C** ». Les quatre assertions sont observées vraies sur A ;
elles sont **inobservables sur B et C**, qui n'ont pas de Postfach (aucun
chantier `Muster B` ni `Muster C` — fait transversal). Conformément à la
règle de la campagne (`COUVERTURE-25-10.md` : un résultat partiel ne devient
jamais un PASS deviné), l'instance reste `PASS_PARTIEL` : la part A est
fermée avec sa preuve, la part B/C est `BLOCKED_AMONT`.

Les écritures elles-mêmes (déposer réellement une photo, saisir réellement un
LN papier) n'ont **pas** été jouées : la mesure porte sur la présence et
l'état (actif/désactivé) de l'affordance, pas sur l'effet du clic. Dit ici
pour qu'on ne lise pas dans ce PASS_PARTIEL plus qu'il ne contient.

Preuves : `evidence/S098/chap20.json` (les trois profils, les portes, le
compte des mots), `evidence/S098/chap20-akte-droits.json` (Akte et les
affordances par profil), `evidence/S098/p-rolle-*-postfach.png`,
`evidence/S098/p-rolle-*-akte.png`.

**Chapitre 20 — 1 PASS_PARTIEL (A fermé sur ses 4 assertions, B/C bloqués), 0 FAILED.**

---

## Chapitre 21 — Nous préparons la checklist et le contrôle chantier (5 instances)

Chapitre le plus productif de ma moitié : le chantier A existe, et ses deux
portes (`bau-postfach.checkliste`, `bau-postfach.kontrolle`) s'ouvrent. Trois
profils mesurés — Einsatzleitung, Qualitätsmanagement, Verwaltung — plus
`p-rolle-master` en contre-mesure de droits. Build `index-C6paDQ0l.js`.

### S103 — « Nous ouvrons la checklist de A » · mode ALLOW · **PASS_PARTIEL**

Entrée : « Einsatzleitung → Schicht ou Baustellen-Postfach → Checkliste ».
Cinq assertions (`P01`→`P03`, `N01`, `N02`).

La Checkliste de A s'ouvre (ancres `checkliste.schirm`, `.kopf`, `.auftrag`,
`.teil-a`, `.teil-b`, `.personal`, `.offen`, `.versionen`,
`.version-oeffnen`, `.aktionen`, `.entwurf-speichern`) et porte en en-tête :
`U310 Baustelle Muster A · A-U310-1 · Vorlage V1.0 · TEMPLATE_LEER`.

**`S103.P01` — observé VRAI.** « Kopf der Liste » reprend bien les références
et les personnes de A **pour l'A-Nummer nommée** : `ZEITRAUM 23.09.2026 -
02.10.2026`, `AUFTRAGGEBER / AUFTRAG : U310 Musterkunde FWD A-U310-1`,
`FUNKTION & ANZAHL (MAX.) : 100 SI (1), 150 SA (1)` — les codes de fonction
de la campagne, au bon compte. Les sections A.1 à A.4 et B.1/B.2 sont
dressées, chaque ligne marquée `zu ergänzen`.

**`S103.P03` et `S103.N01` — observés VRAIS, et c'est l'app qui le dit.**
L'écran refuse de remplir quoi que ce soit et **renvoie à la source** :

> `EIGENTUM DER MASSNAHME UNBEKANNT` — « Im Baustellenkasten des Wochenplans
> festlegen, ob der Auftrag von JOSAN oder von einer Fremdfirma ist. Die
> Festlegung gilt für alle Tage; erst dann füllt die Checkliste Abschnitt A
> oder B. »

et, sur chacune des deux sections : « Abschnitt A/B bleibt offen, bis das
Eigentum der Maßnahme im Baustellenkasten festgelegt ist. » C'est exactement
`S103.P03` (« une référence manquante ou ambiguë est renvoyée vers sa source
à compléter ») et `S103.N01` (« la checklist n'est pas un formulaire libre
pour inventer un lien manquant ») : rien n'est inventé, la source est nommée.
L'écran signale au passage une ambiguïté de modèle qu'il tranche
explicitement : « Zwei Vorlagen tragen JOS-QM-CL-BAU-001 V1.0 mit
verschiedenen Feldern. Maßgeblich ist das leere PDF (zwei Seiten,
Personal-Anlage); das DOCX (eine Seite) wird nicht gefolgt. »

**`S103.P02` — non observé.** « Le brouillon est retrouvé dans le Postfach
correct avec ses points ouverts » suppose de poser le brouillon : l'écran dit
`NOCH KEINE AKTE FÜR DIESE BAUSTELLE` et offre « Akte anlegen und Entwurf
erzeugen » (actif, ancre `checkliste.akte-anlegen`), que je n'ai pas cliqué —
c'est une écriture. Une `Version 1 · ZU ERGÄNZEN · 2026-10-08` existe déjà
dans `checkliste.versionen`, donc le mécanisme a déjà servi, mais ce n'est
pas la preuve que ce step demande.

**`S103.N02` — non observable.** « Un choix d'A-Nummer implicite ne valide pas
un cas ambigu » exige **plusieurs** A-Nummern sur le chantier ; A n'en porte
qu'une (`A-U310-1`). Le cas ambigu n'existe pas dans le monde mesuré : rien à
éprouver, et surtout rien à conclure.

**Observation de droits, utile au-delà de S103** : le QM ouvre la même
Checkliste mais **sans** `checkliste.aktionen`, **sans**
`checkliste.entwurf-speichern` et **sans** le bouton « Neue Version aus dem
aktuellen Plan erzeugen » — que l'Einsatzleitung, elle, possède. La porte est
la même, les gestes ne le sont pas.

Verdict : `PASS_PARTIEL` — `P01`, `P03`, `N01` fermées sur preuve ; `P02`
suspendue à une écriture non jouée ; `N02` sans objet dans ce monde.

### S104 — « Le planning change et nous créons la version suivante » · **BLOCKED_AMONT**

Entrée : « Checklist → Neue Version aus dem aktuellen Plan erzeugen ».
L'action commence par « **Après la modification de B**, ouvrez la checklist
correspondante » : les cinq assertions comparent la nouvelle version au
changement **documenté de B** (`S104.P01`) et relisent l'ancienne version.

Le bouton existe bel et bien (« Neue Version aus dem aktuellen Plan
erzeugen », chez l'Einsatzleitung) et `checkliste.versionen` /
`checkliste.version-oeffnen` montrent qu'un historique de versions est tenu.
Mais **il n'y a pas de chantier B, donc aucune modification de plan de B** à
reprendre : `P01` est sans objet, et créer une version « à vide » sur A ne
mesurerait pas ce step — cela fabriquerait son prémisse.

Verdict : `BLOCKED_AMONT`. Préalables : chantier B joué → une modification de
son plan documentée → alors S104 se joue en entier sur sa checklist.

### S105 — « Le QM traite le modèle de contrôle » · **BLOCKED_AMONT**

Entrée : « Profil habilité dont Qualitätsmanagement → Kontrolle vorbereiten →
QM-Freigabe ». L'action porte sur « la préparation du contrôle **de C** ».

Deux observations fermes, prises sur A faute de C :

- **La Freigabe est liée à une version nommée** : le bouton lu chez le QM est
  « **✓ Vorlage freigeben · Version 2.0** » — elle ne porte pas sur « le
  modèle » en général mais sur sa version exacte, ce qu'exige l'esprit de
  `S105.P01`.
- **Elle est réservée aux profils habilités** : ce bouton et les ancres
  `kontrolle.freigabe` / `kontrolle.freigeben` sont présents chez
  `p-rolle-qm` et `p-rolle-master`, et **absents** chez
  `p-rolle-einsatzleiter` et `p-rolle-verwaltung`. C'est la moitié
  « réservée aux profils habilités » de `S105.P02`.

Ce qui bloque : `S105.P01` demande la version du modèle « choisi **pour C** »
— C n'a pas de chantier ni de préparation de contrôle. Et le reste de
`S105.P02` (« retrait **motivé** et reprise … restent traçables ») comme
`S105.P03` exigent de **donner puis retirer** une Freigabe : des écritures,
que ce lot ne joue pas. `S105.N01` (« Freigabe du modèle ne prouve aucune
inspection ») ne peut être éprouvée qu'une fois une Freigabe posée.

Verdict : `BLOCKED_AMONT`, avec les deux observations ci-dessus consignées
comme acquis partiels — aucune assertion en échec.

### S106 — « Nous préparons le support de la visite » · mode ALLOW · **PASS_PARTIEL**

Entrée : « Kontrolle vorbereiten → Umfang der Kontrolle → choix des jours →
Kontrollbogen vorbereiten ». Cinq assertions (`P01`→`P03`, `N01`, `N02`).

Mesuré en deux temps sur A, chez l'Einsatzleitung. **Le choix du jour n'est
pas une écriture** (simple sélection dans le formulaire, rien n'est
enregistré) ; le bouton de préparation, lui, n'a **jamais** été cliqué — il
produirait un document.

**`S106.P01` — observé VRAI.** `kontrolle.umfang-waehlen` offre les deux
périmètres du contrat, « Eine Schicht » et « Besuch über mehrere Schichten »,
avec leur règle affichée (« Eine Schicht ist genau ein Tag. Das Datum des
Bogens ist dann bekannt. ») ; le jour proposé est `Mi 23.09.2026 08:00-16:00`
— **la vacation réelle de A**, pas un jour inventé.

**`S106.P02` — observé VRAI, et de façon remarquable.** À l'état initial, le
bouton « 📋 Kontrollbogen vorbereiten » est **présent et désactivé**, et
l'écran nomme le manque : « Ohne Tag wird keine Kontrolle vorbereitet ».
Après le choix du jour, le bouton **s'active** et la liste des manques
devient « **Noch zu ergänzen · 12** », chaque manque portant **son motif** :

| Manque | Motif donné par l'écran |
|---|---|
| `Strecke von / nach (Abschnitt 1)` | « Strecke und Kilometer stehen nirgends strukturiert in der Anwendung » |
| `Ausführende Firma (Abschnitt 1)` | « Wem die Maßnahme gehört, ist nicht hinterlegt — **JOSAN wird nicht unterstellt** » |
| `Bauüberwacher (Abschnitt 1)` | « Ob der Ansprechpartner des Tages der Bauüberwacher ist, ist nicht entschieden » |
| `Sicherungsaufsicht SA (Abschnitt 1)` | « Für die gewählten Tage ist keine Sicherungsaufsicht eingeteilt » |
| `Kontrolleur (Abschnitt 1)` | « **Der Kontrolleur trägt sich selbst ein; die Anwendung unterschreibt nicht** » |
| `Art der Arbeiten (Abschnitt 2)` | « Die Art der Arbeiten ist an der Schicht nicht hinterlegt » |

Les faits qui viennent du plan (jour, horaire) sont repris ; les manques sont
identifiables un par un, avec leur cause. C'est précisément ce que `P02`
demande.

**`S106.N01` — observé VRAI, énoncé par l'app elle-même**, deux fois :
« Feststellungen, PSA-Konformität, Mängel, Maßnahmen, Prüfdaten und
Unterschriften bleiben leer — **sie gehören dem Kontrolleur** » et « Der
Kontrolleur trägt sich selbst ein; **die Anwendung unterschreibt nicht** ».
La préparation ne fabrique ni constats, ni Kontrolleur, ni signatures. Le
« JOSAN wird nicht unterstellt » relève du même refus d'inventer.

**`S106.N02` — observé partiellement.** Les champs de constats n'ont pas
d'éditeur ici : ils apparaissent comme manques motivés, pas comme formulaire
de saisie. Cohérent avec « la vue documentaire ne fournit pas le même éditeur
que Bearbeiten sur un LNW » ; non éprouvé plus loin.

**`S106.P03` — non observé.** « L'ouverture, l'aperçu et le PDF correspondent
au document préparé et aux autorisations réelles » suppose d'avoir préparé le
document. Une moitié est toutefois acquise, du côté des **autorisations
réelles** : le **QM ne peut pas** préparer le Kontrollbogen — l'ancre
`kontrolle.vorbereiten` est absente chez lui et l'écran dit « Zum Vorbereiten
eines Kontrollbogens **fehlt die Berechtigung für Dateien und Postfach** »,
doublé du refus explicite « 🔒 Keine Berechtigung: Rolle
„Qualitätsmanagement" darf im Bereich „Dateien & Postfach" nicht schreiben ».
Le parcours n'est pas pour autant injouable : Einsatzleitung, Verwaltung et
`master` ont bien l'ancre `kontrolle.vorbereiten`. **Ce n'est donc pas un
défaut mais un partage de rôles** — et je l'ai vérifié exprès, pour ne pas
confondre « rôle correctement borné » et « parcours que personne ne peut
jouer ».

Verdict : `PASS_PARTIEL` — `P01`, `P02`, `N01` fermées sur preuve ; `N02`
partielle ; `P03` suspendue à une écriture non jouée.

### S107 — « Nous faisons revenir la preuve de la visite » · **BLOCKED_AMONT**

Six assertions. L'action exige « **pour la visite jouée**, complétez le
support …, signez-le puis joignez le scan comme Rückgabe », puis l'ouverture
du scan par le QM.

Aucune visite n'a été jouée et aucun Kontrollbogen n'est préparé (S106.P03
ci-dessus) : il n'existe ni support à compléter, ni scan à joindre, ni pièce
à ouvrir. Le mot `Rückgabe` est d'ailleurs absent (0 occurrence) des deux
écrans de contrôle mesurés.

Une observation en passe, qui sera utile quand le step se jouera : `S107.N01`
(« aucun nouveau profil Kontrolleur n'est supposé ») et `S107.P02` (« le
signataire Kontrolleur utilise un accès interne habilité existant ») sont
cohérents avec ce que l'écran annonce déjà — « Der Kontrolleur trägt sich
selbst ein; die Anwendung unterschreibt nicht ». Ce n'est pas une preuve du
step, c'est un indice consigné.

Verdict : `BLOCKED_AMONT`. Préalables : Kontrollbogen préparé → visite jouée
→ retour papier signé → scan joint en Rückgabe.

Preuves du chapitre : `evidence/CH21/chap21.json`,
`chap21-kontrollbogen-droits.json`, `chap21-s106-jour.json`,
`S103-checkliste-einsatzleitung.png`, `S103-checkliste-qm.png`,
`S105-S106-kontrolle-qm.png`, `S106-kontrolle-p-rolle-*.png`,
`S106-apres-choix-du-jour.png`.

**Chapitre 21 — 2 PASS_PARTIEL (S103, S106), 3 BLOCKED_AMONT (S104, S105, S107), 0 FAILED.**

---

## Chapitre 22 — Le QM traite un écart et sa mesure (11 instances)

Mesuré des deux côtés : quatre comptes salariés (`p-sim5-m02`…`m05`) et le
Qualitätsmanagement (`p-rolle-qm`), plus `p-rolle-master` et
`p-rolle-einsatzleiter` en contre-mesure de droits. Build `index-C6paDQ0l.js`.

### S108-M02, S108-M03, S108-M04, S108-M05 — « Le salarié signale ce qu'il constate » · mode ALLOW · **BLOCKED_AMONT** (4 instances)

Entrée du contrat : « Mitarbeiter → **mission** → Abweichung melden ». Cinq
assertions chacune (`P01`→`P03`, `N01`, `N02`).

Ce qui est là, **identique pour les quatre sujets** (Benoit Muster, Cem
Muster, Daria Muster, Elena Beispiel — M02 à M05) :

- la porte existe : bouton **« Abweichung melden »** sur l'onglet Heute,
  ancres `heute.abweichung.tor`, `ma.abweichung`, `ma.abweichung.zahl`,
  `ma.abweichung.oeffnen` ;
- **l'endroit où retrouver ses propres signalements existe** :
  `ma.abweichung.meine`, aujourd'hui à l'état vide (`ma.abweichung.keine`).
  C'est la moitié salarié de `S108.P02`, en place et honnête sur son vide.

Ce qui bloque, et une remarque sur le chemin :

- **Aucun des quatre n'a de mission.** L'onglet Plan ne porte aucune vacation
  et aucune ancre d'écart. Le chemin du contrat passe « par la mission » :
  il n'est pas reproductible tel quel. **La porte n'est pas pour autant
  absente** — elle est offerte depuis Heute, hors mission. Je le signale
  comme un écart entre le `entry_exact` du contrat et l'Ist, pas comme un
  défaut : le geste reste atteignable.
- `S108.P01` (« le signalement conserve fait, objet, auteur et preuve du
  formulaire ») et `S108.P03` (« un signalement bureau conserve l'auteur du
  bureau ») exigent de **créer** un signalement : écriture non jouée par ce
  lot.
- `S108.N01` (« pouvoir signaler ne donne pas accès au registre des autres
  personnes ») : la vue salarié est bien nommée « meine » et ne montre rien
  d'autrui — mais le registre est **vide pour eux**, donc la garde est
  vraie **trivialement** et ne prouve rien. Je ne la compte pas.
- `S108.N02` (« les actions supplémentaires du QM restent liées à son
  habilitation ») : voir S109 ci-dessous, où les cinq gestes du QM sont
  relevés. L'asymétrie salarié/QM est visible, mais elle se conclura
  proprement une fois un dossier créé par un salarié.

**Fait utile pour la coordination** : un **signalement réel existe déjà** dans
le registre, créé par un autre lot — dossier « **SIM5 S108 (S1B remesure
25.10) — signalement reel autorise par d2** », état `Erfasst`, catégorie
« Meldung einer Mitarbeiterin oder eines Mitarbeiters », objet
« **Musterstadt A - déroulement nominal** », daté 2026-10-25, auteur
**Alice Muster**. Il porte donc sur **M01**, qui n'est pas dans mon périmètre
(mes instances S108 sont M02 à M05). Je ne m'en sers pas pour fermer une de
mes instances : la règle de la campagne veut la preuve **par instance**.

Verdict pour les quatre : `BLOCKED_AMONT`. Préalables : une mission pour le
salarié (ou l'acceptation que le chemin passe par Heute) → le signalement
joué par chacun des quatre.

### S109-M01 … S109-M05 — « Le QM évalue et demande l'explication » · mode ALLOW · **BLOCKED_AMONT** (5 instances)

Entrée : « Qualitätsmanagement → Abweichungen & Maßnahmen → dossier ». Cinq
assertions chacune.

**Les quatre gestes du contrat sont tous à l'écran**, sur chacun des deux
dossiers ouverts du registre `/abweichungen` : **« Bewerten »**,
**« Sofortmaßnahme »**, **« Ursachen festhalten »**, **« Erklärung
anfordern »**, plus « Maßnahme hinzufügen » et « Dossier schließen ».
Ancres correspondantes : `nk.geste.bewerten`, `nk.geste.ursache`,
`nk.geste.erklaerung`, `nk.geste.massnahme`.

L'écran tient aussi, dossier par dossier, la liste de ce qui manque — avec
les ancres `nk.fehlt.bewertung`, `nk.fehlt.sofortmassnahme`,
`nk.fehlt.ursache`, `nk.fehlt.massnahmen` — et l'affiche en clair :
« Bewertung fehlt · Sofortmaßnahme fehlt · Ursachenanalyse fehlt · Maßnahme
fehlt · Wirksamkeit nicht geprüft · Noch nicht geschlossen ». Le compteur de
tête dit « Offen 2 · Wirksamkeit offen 0 · Nicht wirksam 0 · Geschlossen 0 ·
Alle 2 ».

Ce qui bloque : les cinq assertions portent sur le **résultat** des gestes —
`P01` veut l'évaluation, l'action immédiate et les causes **retrouvées dans
le bon dossier** ; `P02` veut que « la demande atteigne la personne choisie »
et que « sa réponse personnelle revienne dans ce même dossier » ; `P03` veut
que le QM relise « le texte et l'origine réellement remis ». Chacune exige
**deux écritures** (la demande du QM, puis la réponse du salarié depuis son
espace qualité), qu'un lot de mesure ne joue pas. `N01` (dossier qualité ≠
Notation & Stellungnahme) et `N02` (l'explication ne prononce ni faute ni
retenue) ne peuvent être éprouvées qu'une fois l'explication demandée.

Verdict pour les cinq : `BLOCKED_AMONT`, **mécanisme intégralement observé**,
aucune assertion en échec. Le dossier « SIM5 S108 … Alice Muster » offre, le
jour où ces écritures seront autorisées, un point de départ déjà en place
pour `S109-M01`.

### S110 — « La mesure est réalisée puis vérifiée » · mode ALLOW · **BLOCKED_AMONT**

Le mécanisme de suivi d'une mesure est visible sur le second dossier du
registre (« SONDE A5 24.10 … », Baustellenkontrolle sur `VT2609-B05
Darmstadt`, auteur `p-rolle-einsatzleiter`) : il porte une `KORREKTUR`
nommée, échéance `2026-11-30`, état `Offen`, avec les gestes
**« Erledigt melden »** et **« Zurückziehen »** (ancres `nk.massnahmen`,
`nk.massnahme`, `nk.massnahme.stand`), et la ligne `WIRKSAMKEIT : Nicht
geprüft` doublée du compteur « Wirksamkeit offen 0 · Nicht wirksam 0 ».

Réalisation **puis** vérification sont donc deux états distincts et tracés
dans l'app — ce que l'esprit du step demande. Mais aucune mesure n'a été
réalisée ni vérifiée : annoncer « Erledigt » puis juger la `Wirksamkeit` sont
des écritures. Et le dossier porteur appartient au cahier VT2609, pas au
monde SIM5.

Verdict : `BLOCKED_AMONT`.

### S111 — « Nous rouvrons le cas et préparons l'Audit Mappe » · mode ALLOW · **BLOCKED_AMONT**

Deux faces, mesurées toutes les deux.

**Rouvrir : rien à rouvrir.** Le registre compte `Geschlossen 0` ; les deux
dossiers portent « Noch nicht geschlossen ». Le mot `wiedereröffnen`
n'apparaît nulle part (0 occurrence) — ce qui est cohérent : un geste de
réouverture n'a pas lieu de s'afficher sur un dossier ouvert. Non observable
sans fermer d'abord un dossier (écriture).

**L'Audit-Mappe existe, et sa création est bloquée pour tout le monde.**
L'écran `/auditmappe` est bien là (ancres `auditmappe.tor`, `.schirm`,
`.kopf`, `.anlegen`, `.leer`), il dit « Noch keine Audit-Mappe angelegt. » et
il offre un bouton **« Neue Audit-Mappe » désactivé**. Contre-mesure faite
exprès :

| Profil | Accès à `/auditmappe` | Bouton « Neue Audit-Mappe » |
|---|---|---|
| `p-rolle-qm` | oui | **désactivé** |
| `p-rolle-master` (Administrator) | oui | **désactivé** |
| `p-rolle-einsatzleiter` | non — renvoyé sur `/lage` | absent |

**Observation que je remonte sans la transformer en verdict.** Partout
ailleurs dans ce chapitre et le précédent, Josan **nomme** ce qui manque
quand il désactive un geste : « Ohne Tag wird keine Kontrolle vorbereitet »,
« fehlt die Berechtigung für Dateien und Postfach », « Bewertung fehlt »,
« EIGENTUM DER MASSNAHME UNBEKANNT ». Ici, le bouton est désactivé **sans
motif affiché** : ni message, ni `title`, ni refus `🔒` — et il l'est aussi
pour l'Administrator, donc ce n'est pas une affaire de rôle. L'hypothèse la
plus simple est qu'une Audit-Mappe exige au moins un dossier **clos** et
qu'il n'y en a aucun (`Geschlossen 0`) ; **ce n'est qu'une hypothèse**, je ne
l'ai pas éprouvée. Ce qui la trancherait : fermer un dossier et regarder si
le bouton s'active. À faire par un lot autorisé à écrire. Si l'hypothèse est
juste, il reste une petite dette d'honnêteté d'écran (le motif n'est pas
dit) ; si elle est fausse, c'est un vrai blocage de parcours à instruire.

Verdict : `BLOCKED_AMONT`, avec l'observation ci-dessus consignée.

Preuves du chapitre : `evidence/CH22-MA/chap22-ma.json`,
`evidence/CH22-MA/p-sim5-m0*-plan.png`, `evidence/CH22-QM/chap22-qm.json`,
`evidence/CH22-QM/abweichungen.png`, `qm-uebersicht.png`,
`evidence/CH22-QM/chap22-s111.json`, `S111-audit-mappe.png`,
`evidence/CH22-QM/chap22-s111-droits.json`,
`S111-auditmappe-p-rolle-master.png`.

**Chapitre 22 — 0 PASS, 11 BLOCKED_AMONT, 0 FAILED. Mécanismes du QM
intégralement observés (les quatre gestes, les manques nommés, les deux états
de la mesure) ; une observation ouverte sur « Neue Audit-Mappe ».**

---

## Chapitre 23 — Les collègues communiquent et se passent le travail (5 instances)

Mesuré avec les profils du chemin source : `p-rolle-teamleiter` (Koordination,
Aufgaben, Ziele, Überwachung, WhatsApp), `p-rolle-einsatzleiter` (Showroom),
`p-rolle-chefin` (Berichte, Bestätigungen). Build `index-C6paDQ0l.js`.
Toutes les instances de ce chapitre demandent de **publier, assigner,
vérifier, renvoyer ou envoyer** : des écritures que ce lot ne joue pas. Je
rends donc, pour chacune, le mécanisme observé et ce qui reste à jouer.

**Note de méthode** : mes trois premiers essais ont visé des ancres
inexistantes (`menue-eintrag-koordination`, `-whatsapp`, `-bestaetigungen`).
Les vraies sont `menue-eintrag-koord`, `menue-eintrag-wa`,
`menue-eintrag-unbest` / `-bestaetigungen` selon le profil. L'« entrée
absente » de mon premier relevé était **mon erreur d'adressage**, pas un
manque de l'app ; le second passage les a toutes trouvées.

### S113 — « Une consigne collective est publiée » · **BLOCKED_AMONT**

Mécanisme observé : le **Schwarzes Brett** existe et fonctionne — le Postfach
du chantier A porte une section `KOMMUNIKATION` avec des Anschläge réels, dont
« 📌 VT2609-BE-EL4 Anschlag — *Der Unterkunftsplan hat sich geändert, bitte am
Schwarzen Brett bestätigen.* », signé `p-rolle-einsatzleiter@josan-test.invalid`
le 07.10.26 : une consigne, sa portée (le chantier), et une demande d'accusé.
Le Showroom (`/showroom`) porte la notion de portée (`öffentlich` 2,
`privat` 3) et le bouton « 📢 An das Team senden ». L'écran des accusés
existe aussi (`/unbest/kw43-2026`, `MITARBEITER-ANSICHT`, états `bestätigt`).

Ce qui bloque : les quatre assertions portent sur **une consigne publiée par
le scénario** — sa visibilité aux destinataires de la portée choisie
(`P01`), l'attribution de l'accusé à son véritable salarié et la distinction
lecteurs/non-lecteurs (`P02`), la correction motivée, le rappel et la reprise
d'accusé (`P03`). Publier, accuser et rappeler sont des écritures.
`S113.N01` (« un Administrator consultant la vue salarié ne doit pas accuser
réception en son nom ») exige en plus de poser un accusé **depuis** une vue
salarié ouverte par un Administrator : non joué, et je ne l'approche pas par
une devinette.

### S114 — « Le Teamleiter assigne la résolution du manque » · **BLOCKED_AMONT**

Mécanisme observé, et il est complet. `/koord` offre **« ＋ Aufgabe
zuweisen »** (la porte du contrat) ; `/todos` tient un panneau de tâches avec
ses filtres (`aufgabe-panel-filter-meine`, `-ueberfaellig`, `-blockiert`,
`-zu_pruefen`, `-baustelle`, `-verantwortlich`), son statut par ligne
(`aufgabe-panel-status`) et un compteur « Zu prüfen 7 ».

**`S114.N01` est observable dans l'état du monde, et il tient** : les tâches
existantes portent des états **distincts** — `OFFEN`, `ERLEDIGT`, `GEPRÜFT`,
`UNZUREICHEND` (p. ex. « BE-TL zuweisen 2026-10-07 #001 · OFFEN », « BE-TL
geprueft 2026-10-07 #002 · GEPRÜFT », « BE-TL unzureich 2026-10-07 #001 ·
UNZUREICHEND »). `Erledigt` ne vaut donc pas `geprüft` : ce sont deux états
que l'app sépare, et un bac « Zu prüfen » les sépare aussi dans le flux. Je
le consigne comme **acquis partiel** et non comme fermeture de l'instance :
ces tâches appartiennent aux sondes `BE-*`/VT2609, pas à la tâche **B** du
scénario, et `S114.P01` exige « la tâche **B** et le lien/contexte attendu ».

Ce qui bloque : pas de chantier B, donc pas de tâche B ; et assigner, démarrer,
bloquer, annoncer la réalisation sont des écritures.

### S115 — « Le responsable vérifie puis renvoie le travail » · **BLOCKED_AMONT**

Mécanisme observé : l'état `UNZUREICHEND` existe et est **porté par une tâche
réelle** du registre, et `/todos` compte `Prüfen` 8 / `geprüft` 5 ; les gestes
« ✓ Erledigt » sont offerts sur les lignes. Le cycle complet a d'ailleurs déjà
été exercé par une sonde : « Sonde VT2609 — cycle complet Prüfung (06.10) ».

Ce qui bloque : `P01` (le refus explique ce qui manque et rend le travail),
`P02` (après correction, le responsable vérifie la nouvelle preuve) et `P03`
(commentaires, pièces et lien conservent le contexte) demandent de **jouer**
refus puis correction puis vérification. `S115.N01` (« toutes les origines de
tâches n'exposent pas les mêmes commandes ») serait mesurable en comparant
plusieurs origines de tâches — je ne l'ai pas fait proprement et je ne le
compte donc pas. `S115.N02` est une garde de conduite (ne pas créer une tâche
parallèle) : sans objet pour un lot qui n'écrit pas.

### S116 — « Nous suivons objectif, échéance et rapport » · **BLOCKED_AMONT**

Mécanisme observé sur les trois écrans du chemin :

- `/ziele` : bouton **« ＋ Ziel anlegen »** — la porte des objectifs
  (`P01`) existe ; aucun objectif du scénario n'y est posé.
- `/ueberwachung` : ancres `teamleiter-ueberwachung-abteilungen`,
  `-abteilungen-filter`, `-zugewiesen`, avec `Aufgabe` 17, `Erledigt` 9,
  `geprüft` 3 — la surveillance reflète bien des assignations réelles
  (`P02`), mais pas celles du scénario.
- `/berichte` (direction, `p-rolle-chefin`) : `Bericht` 26, ancres
  `gf.berichte`, `chefin-bericht-lesen`, `gf.bericht-lesen`, et des rapports
  réels par émetteur avec **leur état** — « Einsatzleitung 👁 GELESEN ☀
  TAGESBERICHT 07.10 », « Teamleiter ● NEU ☀ TAGESBERICHT 07.10.2026 »,
  « Wochenbericht KW 40 — Koordination ». La direction retrouve donc bien
  texte et états distincts (`P03`, moitié « états distincts »).

**`S116.N02` est observé VRAI** : « Lu » et « traité » sont deux informations
que l'app tient séparément — `/koord` expose **deux gestes distincts** sur un
rapport, `koordination.koordination.bericht-als-gelesen` (marquer lu) et
`koordination.koordination.bericht-status-setzen` (poser le statut), et
`/berichte` affiche `👁 GELESEN` vs `● NEU` par rapport. Acquis partiel
consigné.

`S116.N01` (« une échéance future ne devient pas dépassée par simulation de
l'horloge ») **n'a pas été éprouvée et ne le sera pas par ce lot** : elle
demanderait de manipuler le temps, ce que ni le brief ni la prudence
n'autorisent ici. Non observée, dite comme telle.

Ce qui bloque : objectif, échéance et rapport **du scénario** n'existent pas,
et les poser est une écriture.

### S117 — « Nous utilisons Showroom et WhatsApp selon leur portée » · **BLOCKED_AMONT**

Mécanisme observé :

- `/showroom` : `öffentlich` 2, `privat` 3 et « 📢 An das Team senden » — la
  portée publique/privée est nommée par l'écran (`P01`, en présence).
- `/wa/kw43-2026` (WhatsApp, Teamleiter) : les gestes offerts sont
  **« Alle Texte kopieren »**, **« Kopieren »** et **« 🖼 Als Bild senden »**.

**Ce relevé éclaire `S117.N01`** (« ouverture WhatsApp ou téléchargement PDF
ne prouve pas envoi ») : ce que Josan offre ici est de **préparer et copier**
un contenu — l'app ne prétend pas envoyer elle-même le message. C'est
cohérent avec la garde, mais je ne la déclare pas fermée : la prouver demande
de suivre un partage réel jusqu'au bout et de constater qu'aucun statut
applicatif n'affirme la lecture (`N02`). `P02` (le partage prépare la bonne
semaine ou le bon document — l'URL `/wa/kw43-2026` est d'ailleurs datée par
semaine) et `P03` (annulation distincte de l'envoi, repli explicite) exigent
de jouer le partage.

Verdict : `BLOCKED_AMONT`.

Preuves du chapitre : `evidence/CH23/chap23.json`, `tl-aufgaben.png`,
`tl-ziele.png`, `tl-ueberwachung.png`, `el-showroom.png`,
`evidence/CH23-CH24/chap23-24.json`, `tl-koord.png`, `tl-whatsapp.png`,
`gf-berichte.png`, `evidence/S113-bestaetigungen/`, `evidence/S098/` (les
Anschläge du Postfach de A).

**Chapitre 23 — 0 PASS, 5 BLOCKED_AMONT, 0 FAILED. Trois acquis partiels
consignés : S114.N01 (ERLEDIGT ≠ GEPRÜFT, états réellement distincts),
S116.N02 (lu ≠ traité, deux gestes distincts), et l'éclairage de S117.N01.**

---

## Chapitre 24 — Nous demandons une Stellungnahme et examinons les faits (7 instances)

Écran du chemin source : `Notation & Stellungnahme` (`/notation`), ouvert avec
`p-rolle-teamleiter` et `p-rolle-chefin`, plus `p-rolle-qm` en contre-mesure.

### S118-M01 … S118-M05 — « Le bureau décrit le fait et demande une réponse » · mode ALLOW · **BLOCKED_AMONT** (5 instances)

Entrée : « Profil habilité → Notation & Stellungnahme → Erfassen ».

Mécanisme observé, complet : l'écran porte « 📝 STELLUNGNAHMEN (3 offen) »,
« ⚖ 3 SCHULDFRAGE(N) ZU ENTSCHEIDEN », le bouton **« ＋ Erfassen »** (la porte
du contrat), **« 💬 Antwort erfassen »** sur chaque dossier (la réponse
recueillie par le bureau, `P03`/`N01`), **« ⚖ Schuldfrage entscheiden »**,
`✓ Erledigt`, et les ancres `notation.notation.stellungnahme-status`,
`stellungnahme-loeschen`, `ereignis-entscheiden`.

**`S118.N02` est observé VRAI, et c'est une vraie garde mesurée.** « Le QM ne
décide pas à la place du métier chargé de notation » : le compte
`p-rolle-qm` **n'a pas du tout l'entrée** `menue-eintrag-notation` dans son
menu — l'écran de notation lui est inaccessible, tandis que Teamleiter et
Geschäftsführung l'ont. Ce n'est pas un bouton grisé, c'est une absence
d'accès. Acquis fermé pour les cinq instances.

Ce qui bloque le reste : les trois Stellungnahmen ouvertes concernent
`Jonas Weber` et `BE-Probe Verwaltung` sur des chantiers `VT2609-B04`,
`VT2609-B01`, `BE-EL2 Probekasten` — **aucune ne concerne M01…M05**, et les
cinq salariés du jeu existent bien au registre (Alice Muster, Benoit Muster,
Cem Muster, Daria Muster, Elena Beispiel, vus dans
`MITARBEITER-ANSICHT`) mais sans aucune demande les visant. `P01` (la demande
concerne la personne, le fait et le délai fixés), `P02` (la réponse
personnelle revient avec son texte et son origine) et `P03`/`N01` exigent de
**saisir** une demande puis de recueillir deux réponses d'origines
différentes : écritures non jouées.

Verdict pour les cinq : `BLOCKED_AMONT`, avec `S118.N02` fermée.

### S119 — « Le responsable traite la Schuldfrage » · **BLOCKED_AMONT**

Mécanisme observé, et l'écran énonce lui-même la règle du step :

> « Einen Vorfall festhalten und die betroffenen Mitarbeiter nennen. **Genannt
> zu sein senkt KEINE Note: die Schuldfrage wird für jeden einzeln von Hand
> entschieden — und eine Entscheidung lässt sich zurücknehmen.** »

Chaque dossier porte `SCHULDFRAGE OFFEN`, `💬 ANTWORT STEHT AUS` et le geste
`⚖ Schuldfrage entscheiden` **par personne nommée** ; un « ⚖ Notenpunkt
vorgeschlagen (1) · VORGESCHLAGEN · PÜNKTLICHKEIT (CHECK-IN) · -5 » attend
`✓ Annehmen` / `✕ Ablehnen`, et la `NOTEN-ÜBERSICHT (0)` est annotée « Nur
für Disposition & Leitung sichtbar ».

Ce qui bloque : trancher une Schuldfrage est une écriture, et les trois cas
ouverts appartiennent aux sondes BE/VT2609, pas au fait du scénario.

### S120 — « Nous corrigeons une attribution erronée » · **BLOCKED_AMONT**

Mécanisme observé, **avec une trace historique qui le confirme**. L'écran
annonce qu'« une décision peut être reprise » (citation ci-dessus), et l'un
des dossiers porte la trace d'une correction réellement jouée par la
direction : « — *BE-Lauf 07.10 — Korrektur-Tür geschlossen, die Feststellung
wird zurückgenommen.* · BE-GF2 · `chefin-note-korrektur` · Tür · schließen ·
07.10.2026 (chefin, 07.10.26) ». Le geste de reprise existe donc et a déjà
servi, par un profil de direction.

Ce qui bloque : mesurer S120 demande de **poser** une attribution erronée puis
de la corriger — deux écritures, et la fabrication délibérée d'une donnée
fausse. Interdit par le brief, et de toute façon hors d'un lot de mesure.

Verdict : `BLOCKED_AMONT`.

Preuves du chapitre : `evidence/CH23-CH24/chap23-24.json` (relevés
`tl-notation`, `gf-notation`, et l'absence d'entrée chez le QM),
`tl-notation.png`, `gf-notation.png`, `evidence/S113-bestaetigungen/sonde.json`
(le registre des cinq salariés).

**Chapitre 24 — 0 PASS, 7 BLOCKED_AMONT, 0 FAILED. Un acquis fermé et
discriminant : S118.N02 — le QM n'a aucun accès à Notation & Stellungnahme.**

---

## Chapitre 25 — Nous saisissons tous les coûts nécessaires (5 instances)

Écrans du chemin source ouverts avec `p-rolle-verwaltung` (`/kosten`) et
`p-rolle-statistiker` (`/statkosten`, `/statzuord`, `/rentab`).
Build `index-C6paDQ0l.js`. Les cinq instances demandent de **saisir,
corriger, décider ou exporter** : écritures non jouées. Mécanismes relevés.

### S121 — « La Verwaltung saisit une dépense manuelle » · **BLOCKED_AMONT**

`/kosten` existe chez la Verwaltung et porte la matière du step :
`Kostenposition` 5, `Kosten` 15, **`Verpflegung` 17**, `Quelle` 2, et
`Muster A` 1 (le chantier A y est donc connu). Les ancres
`verwaltung.verwaltung.kosten-loeschen` et
`verwaltung-kosten-loeschen-retour` sont exactement la paire **retrait /
restauration** que cite `S121.P03`.

**Ce que je n'ai pas établi, et que je ne masque pas** : la porte « nouvelle
Kostenposition » du `entry_exact` n'a **pas été localisée** par mon filtre
d'affordances sur cet écran (aucun bouton de création n'a été capté). Je
n'en conclus **pas** qu'elle est absente — mon filtre peut l'avoir manquée,
comme il a manqué trois ancres de menu au chapitre 23. C'est un point à
reprendre, pas un constat.

`P01` (la ligne conserve les entrées DESIGN et son origine Verwaltung),
`P02` (la correction change la ligne avec les effets de répartition) et
`N01` (une dépense sans source enregistrée n'apparaît pas par automatisation)
exigent de saisir puis corriger une dépense.

### S122 — « Le Statistiker ajoute ses propres dépenses » · **BLOCKED_AMONT**

`/statkosten` (Kostenmodell) porte **« Eigene Kosten »** (5 occurrences),
`Pauschal` 66, le sélecteur « — Pauschal / global — ▾ » et le geste
**« ↩ Wiederherstellen »** — la restauration que demande `S122.P03`.
La distinction « direct / réparti » de `S122.P02` et « origine métier vs
répartition » de `S122.N02` ont donc leur commande à l'écran.

Ce qui bloque : saisir une dépense propre, la corriger avec motif, et
surtout éprouver `S122.N01` (« la même facture ne doit pas devenir trois
dépenses indépendantes dans Verwaltung, Kfz-Kosten et Eigene Kosten ») — qui
demande de saisir **la même** facture dans les trois endroits pour voir si
l'app s'y oppose. C'est une écriture, et triple.

### S123 — « Nous décidons les affectations » · **BLOCKED_AMONT**

L'écran le plus parlant du chapitre. `/statzuord` (Kosten-Zuordnung) porte
`Vorschlag` **510 occurrences**, `Pauschal` 269, `Zurücksetzen` 29, et les
gestes : **« Manuell zuordnen »**, **« Ablehnen → pauschal »** (par ligne),
**« ⚖ Pauschal auf alle Baustellen (nach Einsatz…) »** et
**« 🚫 Alle ablehnen → pauschal (153) »**.

**`S123.N01` — « Proposition ne vaut pas décision » — est lisible dans la
structure même de l'écran** : les propositions existent en masse et
**attendent** un geste humain (`Manuell zuordnen` ou `Ablehnen → pauschal`),
le compteur « (153) » disant combien restent **non décidées**. Je le consigne
comme acquis partiel, et non comme fermeture : la garde se prouvera
complètement en montrant qu'une proposition non reprise ne produit aucun
effet comptable — ce qui demande de décider sur une ligne et de comparer.

`P01` (la proposition correcte devient la décision ; l'affectation manuelle
pointe le chantier fixé), `P02` (Pauschal conserve la dépense totale en
changeant sa distribution), `P03` (Zurücksetzen et action groupée n'affectent
que la sélection) et `N02` (Pauschal ne supprime pas la dépense) exigent de
décider : écritures non jouées.

### S124 — « Nous relisons les autres origines de coûts » · **BLOCKED_AMONT**

Le mot `Inventar` apparaît (1 occurrence sur `/statzuord`), mais **je n'ai pas
ouvert d'écran « Kosten-Inventar » dédié** — l'entrée `menue-eintrag-defizit`
du menu Statistiker est un candidat que je n'ai pas exploré. `S124.P02`
(« les origines chargées et absentes sont distinguées dans l'inventaire »)
est donc **non mesurée**, et je ne la devine pas. `P01`, `P03`, `N01` et
`N02` supposent en outre des coûts de service réellement joués sur A/B/C,
qui n'existent pas.

Verdict : `BLOCKED_AMONT`, avec une part explicitement **non mesurée** à
reprendre (le Kosten-Inventar lui-même).

### S125 — « Nous expliquons le résultat de A B et C » · **BLOCKED_AMONT**

`/rentab` porte la lecture et les exports : `Rentabilität` 4, `Wirtschaft` 3,
`Erlös` 6, `Kosten` 11, `Ergebnis` 1, les règles économiques modifiables
(`statistiker-wirtschaftsregeln-aendern`, `-reset`, « ↺ Auf Standard
zurücksetzen ») et deux boutons d'export **« DATEV Buchungen »** et
**« DATEV Lohn »**.

Ce qui bloque, et c'est le cœur du step : il demande de reconstituer le
résultat **de A, B et C**. L'écran ne montre que `Muster A` (2 occurrences) ;
`Muster B` et `Muster C` : **0**. Aucun des trois ne porte de recette ni de
coût joué (les projets `SIM-A/B/C` sont à `0 Schichten`). `P02` veut en plus
« l'imprévu B et le complément C expliqués par leurs sources uniques, sans
double compte » — ni l'un ni l'autre n'existe. `N01` (DATEV exporté ne prouve
ni importation acceptée ni rapprochement bancaire) demanderait de produire
un export.

Verdict : `BLOCKED_AMONT`.

Preuves du chapitre : `evidence/CH25/chap25.json`, `vw-kosten.png`,
`st-kostenmodell.png`, `st-zuordnung.png`, `st-rentab.png`.

**Chapitre 25 — 0 PASS, 5 BLOCKED_AMONT, 0 FAILED. Un acquis partiel
(S123.N01, proposition ≠ décision, lisible dans la structure de l'écran) ;
deux parts explicitement non établies et rendues comme telles (la porte de
création sur `/kosten`, le Kosten-Inventar de S124).**

---

## Chapitre 27 — Nous utilisons Lage Josan et les décisions (4 instances)

Mesuré avec trois profils aux droits très différents : `p-rolle-chefin`
(direction), `p-rolle-qm`, `p-rolle-statistiker`. Build `index-C6paDQ0l.js`.

### S132 — « Chaque métier retrouve son prochain travail » · mode ALLOW · **PASS_PARTIEL**

Entrée : « Chaque profil de bureau → Lage ». Cinq assertions.

`/lage` s'ouvre pour les trois profils (`lage.tor`, `.schirm`, `.kopf`,
`.kompass`, `.horizonte`, `.dossiers`, `.dimensionen`, `.auftraege`).

**`S132.P02` — « chaque dimension expose son origine » : observé VRAI.** La
Lage porte **sept dimensions**, chacune avec son nom, son compteur, son geste
**« Warum? »** et une phrase qui dit d'où elle tire ce qu'elle montre :

| Dimension | Ce que l'écran en dit |
|---|---|
| 🪞 Zwilling | « Das lebende Modell des Betriebs: was wäre, wenn — bevor etwas geschrieben wird. » |
| 🔭 Vorschau | « Was in den nächsten Tagen fehlen wird, bevor es fehlt. » |
| 💬 Assistent | « Josan versteht deine Frage, antwortet aus den Fakten und führt Aufträge aus — nach deinem Ja. » |
| 📚 Erfahrung | « Was beim letzten Mal schiefging, kommt bei der Planung wieder hoch. » |
| 🧭 Kompass | « Der Teil der Arbeit, **den dein Profil lösen kann** — mit Verantwortlichem, Frist und Abschlussbedingung. » |
| ⛓️ Kette | « Ein Ja löst die ganze Folge aus: Ersatz, Information, Dokumente, Unterkunft, Fahrt. » |
| 🛡️ Radar | « Was ein Prüfer morgen finden würde — und ob eine Maßnahme wirklich gewirkt hat. » |

**`S132.N01` — « carte visible n'élargit pas les droits » : observé VRAI dans
ce qu'on peut en voir sans écrire.** Le Kompass se définit lui-même comme
« la part du travail **que ton profil peut résoudre** », et le contenu est
effectivement borné par le profil : Kompass `52` et Vorschau `19` chez la
direction, Kompass `33` et Vorschau `0` chez le QM, et une Lage beaucoup plus
pauvre chez le Statistiker (`lage.horizont.leer`, pas de `lage.bilanz`). La
carte montre donc à chacun sa part, pas celle des autres.

**`S132.P01` — structure observée, mais pas sur B.** Les cartes
(`josan-satz`) portent bien vue + objet + période : « 🧭 KOMPASS · 📦
Material nicht bereit · **VT2609-B04 Saarbrücken · 2026-10-13** · Warum? ·
Erledigen · Später ». La forme attendue est donc là, mais l'objet est un
chantier du cahier VT2609 : la carte « de B » que l'assertion nomme n'existe
pas.

**`S132.N02` — NON ÉTABLI, et je corrige ici une lecture hâtive.** Un premier
comptage brut trouvait « nicht gemessen » 14 fois chez la direction, ce qui
donnait à croire que les dimensions affichaient cet état. **Vérification
faite élément par élément : les sept dimensions ne contiennent le mot
`0` fois.** L'expression vient du **pied du menu**, à côté de « ☑ Nach
Nutzung ordnen » — c'est l'ordre d'affichage du menu qui n'est « pas
mesuré », pas l'état de connaissance d'une dimension. L'assertion reste donc
**non observée** : il faudrait une dimension réellement non mesurée pour voir
comment la Lage le dit. Le comptage de mots ne vaut pas preuve ; c'est
exactement le piège que la campagne demande d'éviter.

`S132.P03` (le salarié retrouve les informations qui lui reviennent) n'a pas
été mesuré depuis un compte salarié : non observé.

Verdict : `PASS_PARTIEL` — `P02` et `N01` fermées sur preuve ; `P01` observée
en structure mais pas sur son objet ; `N02` non établie (correction ci-dessus) ;
`P03` non mesurée.

### S133 — « Nous reprenons un dossier ouvert puis différé » · **BLOCKED_AMONT**

Mécanisme observé : `lage.dossiers` et `lage.dossiers.oeffnen` existent, les
deux états du contrat sont nommés (`Offen`, `Aufgeschoben`), et les gestes
par carte sont **« Erledigen »** et **« Später »** (`josan-erledigen`,
`josan-spaeter`). Chez le Statistiker, les compteurs sont lisibles et à zéro :
« Später 0 · 0 OFFEN · 0 ERLEDIGT ».

Ce qui bloque : différer puis reprendre un dossier, et vérifier que la
résolution annoncée correspond à l'objet métier **réellement modifié**
(`P03`), sont des écritures. `S133.N01` (« classer/différer ne résout pas
l'objet métier ») ne peut être éprouvée qu'en différant un dossier puis en
regardant l'objet. Non joué.

### S134 — « Nous interrogeons le Josan Assistent » · **BLOCKED_AMONT**

`/assistent` est l'écran le plus outillé que j'aie rencontré, et il porte
visiblement les éléments que les assertions réclament : `assistent.feld`,
`.buehne`, les onglets `.reiter-heute` / `.reiter-gespraech` /
`.reiter-auftraege` / `.reiter-favoriten` / `.reiter-verlauf`, `.faden`,
`.briefing`, `.antwort`, **`.quelle`** et **`.kennzahl.quelle`** (la citation
de source qu'exige `S134.P01`), `.hinweise`, **`.grenze`** (la limite
annoncée, qui est la matière de `S134.N02`), `.gesten` avec un geste nommé
`geste-wochenplan_oeffnen` (l'action préparée de `P02`), `.rueckmeldung`,
`.eingabe`, `.mikro`, `.fragen`.

**Pourquoi je m'arrête à l'inventaire** : mesurer `P01` demanderait de
**poser une question** à l'Assistent. Une question laisse un fil de
conversation (`assistent.faden`, `assistent.verlauf`) : c'est une écriture
dans l'app, et `P03` irait jusqu'à accepter ou rejeter un `Auftrag`, donc
jusqu'à une modification de source. Ce lot ne joue pas d'écriture ; je ne
déguise pas l'inventaire des ancres en preuve de comportement.

Verdict : `BLOCKED_AMONT`, mécanisme inventorié.

### S135 — « La direction et le Teamleiter traitent les décisions » · mode ALLOW · **PASS_PARTIEL**

**`S135.N01` — « Entscheidungen n'est pas identique pour tous les profils » :
observé VRAI, et de façon nette à trois niveaux.**

| Profil | Entrée `Entscheidungen` | Ce qu'il obtient |
|---|---|---|
| `p-rolle-chefin` (direction) | présente | `/entscheidungen` **avec des dossiers** (ancre `entscheidungen.dossier`) |
| `p-rolle-qm` | présente | `/entscheidungen` **sans aucun dossier** (seul `mobbar-entscheidungen`) |
| `p-rolle-statistiker` | **absente** | aucun accès à l'écran |

Trois profils, trois situations différentes sur le même écran : l'écran n'est
donc pas le même pour tous. Assertion fermée sur preuve.

Ce qui bloque le reste : `P01` (proposition et décision ont leurs auteurs et
habilitations distincts), `P02` (l'application de la mesure se prouve dans
l'objet métier modifié) et `P03` (la reprise autorisée conserve le motif)
demandent de **proposer, décider, appliquer puis reprendre** : écritures non
jouées.

Verdict : `PASS_PARTIEL` — `N01` fermée, le reste `BLOCKED_AMONT`.

Preuves du chapitre : `evidence/CH27/chap27.json`,
`evidence/CH27/chap27-nicht-gemessen.json` (la vérification élément par
élément), `lage-p-rolle-*.png`, `entscheidungen-p-rolle-chefin.png`,
`entscheidungen-p-rolle-qm.png`, `assistent-p-rolle-*.png`.

**Chapitre 27 — 2 PASS_PARTIEL (S132, S135), 2 BLOCKED_AMONT (S133, S134),
0 FAILED. Une lecture hâtive corrigée en cours de route : « nicht gemessen »
n'est pas l'état des dimensions de la Lage.**

---

## Chapitre 29 — Nous faisons le dernier passage avec tous les profils (10 instances)

Le chapitre le plus mesurable de ma moitié : ses assertions portent sur la
navigation, l'affichage et les notifications — pas sur des objets de
scénario. Les **cinq** comptes salariés ont été mesurés un par un
(`p-sim5-m01`…`m05`), en lecture seule. Build `index-C6paDQ0l.js`.

### S141-M01 … S141-M05 — « Nous essayons la navigation et les langues sur les mêmes objets » · **PASS_PARTIEL** (5 instances)

**`S141.P01` — « chaque entrée autorisée conserve le bon objet et la période
attendue après navigation / rechargement / Retour » : observé VRAI pour les
cinq comptes, sans exception.** Séquence jouée à l'identique sur chacun :
ouvrir `/ma/plan` → **recharger** la page → aller sur `/ma/stunden` →
**Retour** navigateur.

| Compte | `/ma/plan` après rechargement | Session survit | Retour ramène à `/ma/plan` |
|---|---|---|---|
| `p-sim5-m01` | `/ma/plan` | oui | **oui** |
| `p-sim5-m02` | `/ma/plan` | oui | **oui** |
| `p-sim5-m03` | `/ma/plan` | oui | **oui** |
| `p-sim5-m04` | `/ma/plan` | oui | **oui** |
| `p-sim5-m05` | `/ma/plan` | oui | **oui** |

Aucun des cinq n'est retombé sur le formulaire de connexion après
rechargement (`session_survit_au_rechargement: true` partout) — ce qui
intéresse aussi `S142`.

**`S141.P03` — « les mêmes objets s'ouvrent sur téléphone sans compromettre
les droits » : observé VRAI pour les cinq.** Fenêtre ramenée à **375 px** :
les **sept** onglets de l'espace salarié restent visibles, le contenu reste
rendu (640 à 730 caractères de texte utile selon le compte) et il n'y a
**aucun débordement horizontal** (`debordement_horizontal: false` partout).

**`S141.P02` — NON MESURABLE EN L'ÉTAT, et c'est un constat utile.**
L'assertion demande que « libellés et notifications soient vérifiés **dans
les langues assignées aux cinq salariés** ». La fixture les assigne :
**M01 `de`, M02 `fr`, M03 `tr`, M04 `pl`, M05 `ro`**. Mesuré à l'écran, compte
par compte :

| Compte | Langue attendue (fixture) | Langue **en place** | `<html lang>` | Témoins de langue trouvés |
|---|---|---|---|---|
| `p-sim5-m01` | `de` | 🇩🇪 DE | `de-DE` | allemand uniquement |
| `p-sim5-m02` | **`fr`** | 🇩🇪 DE | `de-DE` | **aucun mot français** |
| `p-sim5-m03` | **`tr`** | 🇩🇪 DE | `de-DE` | **aucun mot turc** |
| `p-sim5-m04` | **`pl`** | 🇩🇪 DE | `de-DE` | **aucun mot polonais** |
| `p-sim5-m05` | **`ro`** | 🇩🇪 DE | `de-DE` | **aucun mot roumain** |

Les libellés témoins relevés sont les mêmes partout et tous allemands
(`Heute`, `Plan`, `Stunden`, `Anträge`, `Profil`, `Material`), et les témoins
`Aujourd'hui` / `Bugün` / `Dzisiaj` / `Astăzi` sont à **0 occurrence** sur les
cinq comptes.

**Ce que ce constat dit, et ce qu'il ne dit pas.** Il dit que les quatre
langues assignées par la fixture **ne sont pas en place** sur les comptes :
`S141.P02` et `S141.N01` (« traduction disponible ne signifie pas traduction
des messages libres ») sont donc **inéprouvables** aujourd'hui — on ne peut
pas vérifier qu'un texte libre reste dans sa langue d'origine si l'interface
entière est dans une seule langue. Il ne dit **pas** que Josan traduit mal :
le sélecteur de langue est présent dans l'en-tête de chaque compte, et rien
dans cette mesure n'indique que le changement de langue fonctionnerait mal.
L'explication la plus simple est que **le semis n'a jamais posé la préférence
de langue** de M02 à M05 — une lacune d'amont, pas un défaut d'application.
Ce qui trancherait : lire la préférence stockée du compte (onglet Profil) et,
si elle vaut bien `fr`/`tr`/`pl`/`ro` alors que l'écran reste allemand, ce
serait alors un défaut d'application à ouvrir. **Je ne l'ai pas tranché**, et
je n'ai pas changé la langue d'un compte pour le savoir : ce serait modifier
une donnée de compte, ce que le brief interdit.

**`S141.N02` — non mesurée.** « Un lien partagé n'ouvre pas un objet interdit
au destinataire » demandait de copier un lien avec un profil puis de l'ouvrir
avec un autre moins habilité. Le geste « 🔗 Link kopieren » existe sur les
écrans de bureau (relevé aux chapitres 23-27), mais je n'ai pas joué la
traversée. Dit comme non fait.

Verdict pour les cinq : `PASS_PARTIEL` — `P01` et `P03` fermées sur preuve ;
`P02` et `N01` inéprouvables faute des langues assignées ; `N02` non mesurée.

### S142-M01 … S142-M05 — « Nous relisons les notifications et les reprises de connexion » · **PASS_PARTIEL** (5 instances)

**`S142.P01` — « la notification ramène au bon objet et reflète son état réel
au moment de lecture » : la moitié « bon objet » est observée VRAIE pour les
cinq.** La cloche (`schale-glocke-knopf`) s'ouvre sur chacun des cinq comptes
et porte des avis **réels, nommant leur objet**, chacun avec son geste :

- `m01` — « **Dokument angefordert** · *SIM5 chapitre 3 (S011) —
  Prüfungsschein attendu pour la fonction 150 SA, demandé par la
  Verwaltung* · 5 Std. · `Öffnen` » ; « **Neue Schicht zugewiesen** ·
  *Musterstadt A - déroulement nominal — bitte bestätigen* · `✓ Bestätigen`
  `✕ Ablehnen` » ; « Fahrzeug zugeordnet ».
- `m02` — « **Material übernommen** · *MAT-DUR-01 · 1 Stück · Musterstadt A
  - déroulement nominal — bitte Rückgabe im Blick behalten* · `Öffnen` ».
- `m03` — « Material übernommen · *MAT-DUR-01 · 1 Stück · **Musterstadt B -
  imprévus*** » ; « **Fahrzeug zugeordnet** · *SIM5-VA · V-A SIM5
  (Alice/Benoit Muster, Baustelle A)* ».
- `m04` — « Material übernommen · *MAT-DUR-01 · 1 Stück · Musterstadt B -
  imprévus* ».
- `m05` — « 2× Material übernommen » ; « Material übernommen · *MAT-DUR-01 ·
  1 Stück · **Musterstadt C - évolution de commande*** » ; « **Fahrzeug
  zugeordnet** · *SIM5-VC · V-C SIM5 (Elena Beispiel, Baustelle C)
  (**2026-11-04 – 2026-11-05**) — bitte Zustand prüfen und das
  Übergabe-Protokoll ausfüllen* ».

La cloche est structurée : filtres `Heute / Woche / Monat / Alle`, sections
`➜ ALS NÄCHSTES`, `ZU ERLEDIGEN (n)`, `INFOS (n)`, et par avis un rappel
`⏰ Erinnerung · ⏰ 24 h`, plus les gestes d'ensemble « Alle als gelesen
markieren », « ↩ Alle-gelesen zurücknehmen » et « 🧹 Erledigte aufräumen ».
Le geste « ↩ Alle-gelesen **zurücknehmen** » est d'ailleurs la marque que lu
et non-lu sont réversibles et distincts.

**Reprise de connexion — observée VRAIE pour les cinq** : le rechargement
complet de la page ne casse pas la session et ramène sur le même écran (table
de `S141.P01` ci-dessus). C'est la part « reprise » du titre du step.

Ce qui reste non observé : `S142.P02` (« coupure / session expirée rendent
visible l'état de saisie et la nécessité de confirmation ») demande de
**provoquer** une coupure ou une expiration au milieu d'une saisie ;
`S142.P03` (« après confirmation, le collègue suivant retrouve le bon objet
sans double ressaisie ») demande de confirmer une saisie ; `S142.P04` (le
push) demande **un appareil où l'autorisation a été donnée**, que ce lot n'a
pas ; `S142.N01` (« sauvegarde locale, saisie en attente et enregistrement
confirmé ne sont pas équivalents ») et `S142.N02` demandent le même montage.
Ce sont des écritures et une manipulation de session : non jouées.

Verdict pour les cinq : `PASS_PARTIEL` — « la notification nomme son objet »
et « la session survit au rechargement » fermées sur preuve ; le reste non
joué.

Preuves du chapitre : `evidence/CH29/chap29.json` (les cinq comptes, langues,
navigation, téléphone, cloche), `evidence/CH29/p-sim5-m0*-telephone-375.png`,
`evidence/CH29/p-sim5-m0*-cloche.png`.

**Chapitre 29 — 10 PASS_PARTIEL, 0 FAILED. Deux assertions fermées sur les
cinq comptes (`S141.P01` navigation/rechargement/Retour, `S141.P03`
téléphone 375 px) et la cloche observée sur les cinq ; un constat d'amont
remonté : les langues `fr`/`tr`/`pl`/`ro` de M02-M05 ne sont pas en place.**

---

## Chapitre 28 — Nous terminons la semaine puis le mois (3 instances)

Mesuré avec `p-rolle-chefin` (direction), le profil le plus large.
Build `index-C6paDQ0l.js`. Lecture seule.

### S136 — « Nous relisons les trois chantiers avec les vues de semaine » · **BLOCKED_AMONT**

**Les quatre vues de l'entrée du contrat existent et s'ouvrent toutes** :
`Wochen-Übersicht` (`/quartal`), `Wochenbilanz` (`/bilanz/kw43-2026`),
`Cockpit` (`/cockpit`, ancres `cockpit`, `einsatzleiter-cockpit-accueil`) et
`Monat & Statistik` (`/monat`). L'URL de la Wochenbilanz est **datée par
semaine** (`kw43-2026`), ce qui est la forme que `S136.P02` suppose, et
`/monat` porte même un geste « Monat wieder öffnen ».

Ce qui bloque : le step demande de **comparer A, B et C**. Sur les quatre
vues, `Musterstadt A` / `B` / `C` et `Muster A` / `B` / `C` sont à
**0 occurrence** — la semaine courante (KW43) et le mois courant ne portent
aucun des trois chantiers du jeu (voir l'addendum sur les périodes, plus
bas : l'activité de A est datée du 23.09, celle de C du 04-05.11). `P01`,
`P02` (je n'ai pas changé de semaine ni de mois), `P03`, `N01` et `N02` sont
donc tous sans objet observable aujourd'hui.

### S139 — « Nous finissons les moyens et les pièces » · **BLOCKED_AMONT**

Le step demande de **confirmer** les retours de matériel et de véhicules, les
fins de séjour et de trajet, les soldes carburant, puis d'**archiver**
uniquement ce dont le parcours est terminé. Ce sont des écritures, et ce lot
n'en joue pas.

Deux observations utiles tout de même, prises ailleurs dans la mesure : les
retours **sont** réellement en attente et visibles — la cloche de `m02`,
`m03`, `m04` et `m05` porte « Material übernommen · MAT-DUR-01 · 1 Stück ·
*Musterstadt A / B / C* — **bitte Rückgabe im Blick behalten** », et celle de
`m05` « Fahrzeug zugeordnet · SIM5-VC … **bitte Zustand prüfen und das
Übergabe-Protokoll ausfüllen** ». La matière de `S139.P01` (« chaque métier
retrouve l'état final réel des moyens et les pièces restant attendues ») et
de `S139.P02` (« les soldes et obligations non terminés restent ouverts et
identifiables ») **existe donc bel et bien** côté salarié — elle est juste
non terminée, ce qui est normal à ce stade de la campagne. `P03`, `N01` et
`N02` demandent d'archiver pour voir ce que l'archivage ne fait pas.

### S140 — « Chaque département remet sa documentation » · **BLOCKED_AMONT**

`/dokumentation` existe et porte exactement le chooser du contrat : ancres
`dokumentation.schritte`, `dokumentation.wahl`, `dokumentation.meta`,
`dokumentation.aktion`, `dokumentation.anzeigen`, `dokumentation.archiv`,
avec `Abteilung` (5 occurrences) et `Zeitraum` (4) — « choisissez le
département et la période que votre profil peut documenter ». Le bouton
**« 📄 Als PDF herunterladen » est présent et désactivé**, ce qui est cohérent
avec un choix de département/période encore à faire (l'écran n'a pas été
poussé plus loin, donc je ne l'affirme pas).

`/verlauf` est atteignable par la direction, mais **pauvre** : `Verlauf` 3,
`Entscheidung` 1, et **aucune occurrence de `Autor` ni de `Grund`**.
`S140.P02` (« les décisions importantes se retrouvent avec **auteur et
motif** ») n'est donc **pas** évidencée par cette mesure — ni confirmée ni
infirmée : l'écran peut très bien nommer auteur et motif dans des libellés
que mes témoins n'ont pas captés. À reprendre avec une lecture ciblée du
Verlauf.

`P01` (le dossier ouvert contient les fichiers réellement annoncés) demande
de télécharger ; `P03` (la rectification autorisée explique l'erreur en
gardant sa trace) demande de rectifier ; `N01` et `N02` sont des gardes qui
suivent. Non joués.

Preuves du chapitre : `evidence/CH28/chap28.json`, `wochen-uebersicht.png`,
`wochenbilanz.png`, `cockpit.png`, `monat-statistik.png`,
`dokumentation.png`, `verlauf.png`.

**Chapitre 28 — 0 PASS, 3 BLOCKED_AMONT, 0 FAILED. Les quatre vues de semaine
et le chooser de documentation existent ; aucun des trois chantiers n'est dans
la période courante. Une part explicitement non évidencée : `S140.P02`.**

---

# ADDENDUM — ce que le chapitre 29 a corrigé dans mon fait transversal

Je corrige ici, pour la deuxième et dernière fois, le fait transversal écrit
en tête de ce document. Il a été établi en trois temps, et c'est le troisième
qui est juste.

1. **Premier temps (chapitre 18)** : sur le `Baustellen-Postfach`, le
   `LN-Dossier` et la recherche de l'app, j'ai conclu que **les chantiers B et
   C n'existaient pas**.
2. **Deuxième temps (chapitre 19)** : l'écran « Projekte & Nachträge » a
   montré `SIM-A`, `SIM-B` et `SIM-C` bien présents comme **projets**, avec
   Budget et Soll, mais à `0 Schichten · 0,0 h` et sans chantier rattaché.
   J'ai corrigé en « ils existent comme projets, pas comme chantiers joués ».
3. **Troisième temps (chapitre 29), et c'est l'état juste** : la **cloche des
   cinq comptes salariés** nomme les trois chantiers comme des objets
   **opérationnels et vivants** :
   - « Material übernommen · MAT-DUR-01 · 1 Stück · **Musterstadt A -
     déroulement nominal** » (m02) ;
   - « … · **Musterstadt B - imprévus** » (m03, m04) ;
   - « … · **Musterstadt C - évolution de commande** » (m05) ;
   - « Fahrzeug zugeordnet · **SIM5-VA · V-A SIM5** (Alice/Benoit Muster,
     **Baustelle A**) » (m03) ;
   - « Fahrzeug zugeordnet · **SIM5-VC · V-C SIM5** (Elena Beispiel,
     **Baustelle C**) (**2026-11-04 – 2026-11-05**) » (m05) ;
   - « **Neue Schicht zugewiesen** · Musterstadt A - déroulement nominal —
     **bitte bestätigen** » (m01), avec `✓ Bestätigen` / `✕ Ablehnen`.

**Donc : A, B et C existent, du matériel y a été sorti, des véhicules y sont
affectés et des vacations y sont assignées.** Ce que mes premiers écrans
montraient vraiment, et que je reformule proprement :

- le `Baustellen-Postfach` n'a de **Kasten** que pour `U310 Baustelle Muster
  A` — B et C n'ont pas (encore) de Postfach, ce qui explique leur absence
  là, dans le `LN-Dossier` et dans l'index de recherche ;
- l'onglet **Plan** des salariés est vide parce que leurs vacations sont
  **assignées mais non confirmées** (« bitte bestätigen » dans la cloche) ;
- les vues de la **semaine courante** (KW43) et du mois courant ne montrent
  rien de A/B/C parce que leurs **dates sont ailleurs** : l'Einsatz de A est
  daté du **23.09.2026** (KW39, confirmé par l'Akte `akte-kw39-2026-38`) et
  le véhicule de C du **04-05.11.2026** — soit la **KW45**, précisément la
  semaine que le brief de d2 écartait déjà sous `BLOCKED_CALENDAR/KW45`.

**Conséquence honnête sur mes verdicts.** Aucun verdict ne change de valeur :
rien ne devient `PASS`, rien ne devient `FAILED`, et aucune assertion n'était
en échec. Mais **le motif de plusieurs `BLOCKED_AMONT` doit se lire corrigé** :
là où j'ai écrit « l'objet n'existe pas », il faut lire « **l'objet existe
mais n'est pas joué jusqu'au point que le step mesure** » — pas de Postfach
pour B/C, vacations non confirmées, période hors de la semaine courante.
Les instances les plus concernées : **S091** (LNW de C), **S096/S097**
(Nachtrag de C), **S098** (Postfach de B et C), **S114** (tâche B),
**S125** (résultat de A/B/C), **S132.P01** (carte de B), **S136** (les trois
chantiers). Pour chacune, le préalable réel n'est pas « créer le chantier »
mais « confirmer les vacations, rattacher les chantiers à leurs projets et
mesurer dans la bonne semaine — KW45 pour une partie du jeu ».

Je laisse les sections de chapitre telles qu'elles ont été écrites, avec cet
addendum qui les corrige, plutôt que de réécrire l'histoire : la coordination
doit pouvoir voir dans quel ordre la mesure a appris ce qu'elle sait.

---

# BILAN DU LOT T15-B — chapitres 18 à 29

**56 instances mesurées, 0 FAILED, 0 assertion de Josan en échec.**

| Chapitre | Instances | PASS | PASS_PARTIEL | BLOCKED_AMONT |
|---|---|---|---|---|
| 18 — papier de B, correction de C | 3 | 2 | — | 1 |
| 19 — factures et Nachtrag de C | 2 | — | — | 2 |
| 20 — dossier commun et Datencenter | 1 | — | 1 | — |
| 21 — checklist et contrôle chantier | 5 | — | 2 | 3 |
| 22 — écart QM et sa mesure | 11 | — | — | 11 |
| 23 — communication et passation | 5 | — | — | 5 |
| 24 — Stellungnahme et faits | 7 | — | — | 7 |
| 25 — tous les coûts | 5 | — | — | 5 |
| 27 — Lage Josan et décisions | 4 | — | 2 | 2 |
| 28 — fin de semaine et de mois | 3 | — | — | 3 |
| 29 — dernier passage, tous profils | 10 | — | 10 | — |
| **Total** | **56** | **2** | **15** | **39** |

## Les assertions réellement fermées sur preuve d'écran

- `S089.DENY` × 2 (M04, M05) — aucune porte de dépôt LN dans l'espace
  salarié, avec la réserve de portée nommée.
- `S098.P01`, `P02`, `P03`, `N01` sur le chantier A — et la vue agrégée du
  Postfach ne distribue pas l'écriture (LN désactivé pour le Statistiker).
- `S103.P01`, `P03`, `N01` — la checklist reprend les références de A et
  renvoie à la source au lieu d'inventer.
- `S106.P01`, `P02`, `N01` — périmètre et jour réels, 12 manques motivés, et
  « die Anwendung unterschreibt nicht ».
- `S114.N01` — `ERLEDIGT` ≠ `GEPRÜFT`, états réellement distincts.
- `S116.N02` — lu ≠ traité, deux gestes séparés.
- `S118.N02` × 5 — le QM n'a aucun accès à Notation & Stellungnahme.
- `S123.N01` — proposition ≠ décision (510 propositions en attente, 153 non
  décidées).
- `S132.P02`, `S132.N01` — sept dimensions qui disent leur origine ; le
  Kompass borné au profil.
- `S135.N01` — Entscheidungen diffère sur trois profils.
- `S141.P01` × 5, `S141.P03` × 5 — navigation/rechargement/Retour et
  téléphone 375 px, sur les cinq comptes.
- `S142.P01` (moitié « bon objet ») × 5 et la reprise de connexion × 5.

## Ce que ce lot remonte à la coordination

1. **Les projets `SIM-*` sont dupliqués** : dix pour trois attendus
   (`SIM-A` ×4, `SIM-B` ×3, `SIM-C` ×3), budgets différents selon
   l'exemplaire. Heurte l'`identity_rule` de la fixture et rendra ambigu tout
   futur `S096.P01`. Rien n'a été corrigé.
2. **Les langues assignées de M02 à M05 ne sont pas en place** (`fr`, `tr`,
   `pl`, `ro` attendues ; les cinq comptes affichent `de-DE`). `S141.P02` et
   `S141.N01` sont inéprouvables jusqu'à ce que le semis les pose.
3. **« Neue Audit-Mappe » est désactivé pour le QM *et* pour
   l'Administrator, sans motif affiché** — alors que partout ailleurs Josan
   nomme ce qui manque. Hypothèse non éprouvée : il faudrait un dossier clos.
   Ce qui trancherait est écrit au chapitre 22.
4. **Une partie du jeu vit en KW45** (véhicule de C daté 04-05.11.2026) et
   l'Einsatz de A en KW39 (23.09) : mesurer dans la semaine courante ne
   montre rien. À cadrer avant la prochaine passe.
5. **Les vacations sont assignées mais non confirmées** : l'onglet Plan des
   salariés reste vide tant que « Bestätigen » n'est pas joué. C'est le
   préalable le moins coûteux pour débloquer beaucoup d'instances.

## Les limites de ce lot, dites franchement

- **Aucune écriture.** Le brief demandait « mesure seulement » et interdisait
  de créer ou modifier des données. Toutes les assertions qui exigent un
  geste qui écrit (déposer, saisir, assigner, décider, publier, archiver,
  exporter, confirmer) sont rendues **non observées**, jamais devinées. C'est
  la raison principale des 39 `BLOCKED_AMONT`.
- **Quatre parts explicitement non établies**, nommées à leur place plutôt
  que comblées : la porte de création sur `/kosten` (S121), le
  `Kosten-Inventar` (S124.P02), `auteur et motif` dans le Verlauf (S140.P02),
  et la traversée d'un lien partagé (S141.N02).
- **Deux lectures hâtives corrigées en cours de route**, et laissées visibles
  dans le document : l'existence de B et C (addendum ci-dessus) et
  « nicht gemessen » qui n'est pas l'état des dimensions de la Lage mais le
  pied du menu (chapitre 27). Un comptage de mots ne vaut pas preuve.
- **La production n'a jamais été jointe** : la garde réseau du jeu réel a
  tenu `uvtruhrykxkvjutbzkup.supabase.co` et `josan-cockpit.de` hors
  d'atteinte sur chaque contexte, et aucun compteur d'abandon n'a signalé
  une tentative vers eux.
