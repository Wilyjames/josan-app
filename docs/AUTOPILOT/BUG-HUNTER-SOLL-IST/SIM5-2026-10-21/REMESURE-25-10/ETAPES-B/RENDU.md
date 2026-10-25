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

**Les chantiers B et C de la fixture n'existent pas dans le monde mesuré.**
La fixture (`paket/03-FIXTURE-5-MA.json`) pose trois chantiers :
`A` (`SIM-A`, « Musterstadt A »), `B` (`SIM-B`, « Musterstadt B - imprévus »,
M03+M04), `C` (`SIM-C`, « Musterstadt C - évolution de commande », M05).
Quatre écrans indépendants, trois profils de bureau, disent la même chose :

| Écran | A | B | C |
|---|---|---|---|
| `Baustellen-Postfach` (Einsatzleitung, Verwaltung, Statistiker) | `U310 Baustelle Muster A` présent | **0 occurrence** | **0 occurrence** |
| `LN-Dossier` (LN-Management, 266 entrées) | `U310 Baustelle Muster A` | **absent** | **absent** |
| `Wochenbilanz` (semaine courante) | hors période (23.09) | **absent** | **absent** |
| **Recherche de l'app** (`schale-suche-oeffnen`) | `🎯 U310 BAUSTELLE MUSTER A` | **0 résultat** (`Muster B`, `SIM-B`) | **0 résultat** (`Muster C`, `SIM-C`) |

Preuves : `evidence/S098/`, `evidence/T15B-suche/recherche.json`,
`evidence/T15B-baustellen/`, `evidence/S091-lnb-dossier/sonde.json`.

Conséquence de mesure, et non d'opinion : toute instance des chapitres 18-29
dont le sujet est B ou C ne peut pas être mesurée aujourd'hui sans créer
l'objet — ce que le brief interdit. Elle est donc `BLOCKED_AMONT`, jamais
`FAILED` : **l'absence de l'objet n'est pas un défaut de Josan**, c'est
l'état d'avancement de la campagne.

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
  et `VT2609-B01…B07`. **Aucun LNW de C**, puisqu'il n'y a pas de chantier C.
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
