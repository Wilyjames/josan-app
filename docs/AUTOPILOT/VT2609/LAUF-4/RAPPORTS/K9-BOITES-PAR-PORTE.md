# LAUF 4 · K9 — LES ESSAIS INTERDITS À ANCRE DE BOÎTE, PAR PORTE

**Relevé du 15.10.2026, demandé par la coordination** (« rends-moi la liste par porte
triée par nombre de gestes : CET prend les plus lourdes d'abord »). Socle du relevé :
`origin/v2-socle` = `12d5b06e7`, branche `l4c-k9`.

**CE QUE CETTE LISTE EST.** Les gestes dont l'essai interdit ÉCRIT dans un champ de
boîte de question (`frage-box` / `frage-voll` / `frage-lbl`). Jusqu'au 15.10, mon juge
cherchait « le bouton est-il là ? » sur l'ancre de l'ESSAI — le dernier pas, celui qui
écrit — au lieu de l'ancre qui OFFRE, le premier clic : un refus arrivait donc comme
« bouton absent ». La réparation est en place (`angebotsAnker`, la recette jouée en
entier, la question RÉPONDUE avant tout jugement) ; ce qui reste, et que cette liste
nomme, c'est le bouton que le gabarit ne nomme pas.

**CE QU'ELLE N'EST PAS, ET SES LIMITES, PARCE QU'UN CHIFFRE SANS SES LIMITES NE VAUT
RIEN** (discipline adoptée par la maison le 15.10, sur la mesure de D2) :
- elle ne dit pas que ces 44 gestes sont FAUX : elle dit que leur PASS d'écran ne
  reposait sur rien pour les **16 « interface seule »**. Les 28 autres étaient tenus
  par la loi des deux moitiés (WRONG ACTOR / `eingabe.basis` → `basisNoetig`) : un
  refus de base couvrait déjà la moitié manquante ;
- **zéro** de ces 44 est dans un jour MÛR au sens de la porte D : tous vivent dans des
  jours déjà retenus pour d'autres causes, donc la carte des jours mûrs ne bouge pas ;
- **zéro** de ces 44 porte l'idiome par ses propres pas de Drehbuch : les 44 passent
  tous par un gabarit du catalogue, donc pas une ligne à changer dans le Drehbuch ;
- les 12 gestes de **famille C** que CET a signalés (`kanalRepository.alsGelesen`,
  `planungRepository.praesenzVerlassen`, `lohnkostenRepository.hinterlegen`,
  `chatRepository.abteilungPosteingang`, `psaBestellungLiefern`) **ne sont PAS dans
  cette liste** : leur gabarit n'ouvre qu'un écran ou son seul clic navigue, donc
  l'essai interdit n'a aucune cible. Deux défauts distincts, et le remède ne doit pas
  être compté deux fois ;
- le nombre **bouge à chaque train de CET** : il est mesuré, pas figé. Aucun littéral
  de compte n'est posé dans mes bancs.

**LES COMMANDES QUI LE REFONT** (sans navigateur, sans staging) :

```
node scripts/v10/lauf4/ecran/ankren-lecteur.mjs            # le bloc des sept jours
node scripts/v10/lauf4/ecran/ankren-lecteur.mjs --fenster   # la fenêtre entière
node scripts/v10/lauf4/ecran/ankren-dynamisch.mjs <nom>     # l'app bâtit-elle ce nom ?
TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/        # 105 passés, 1 ignoré, 0 rouge
```

## LES 14 PORTES, LES PLUS LOURDES D'ABORD

| # | porte | gestes | interface seule | état de l'ancre qui OFFRE | chez |
|---|-------|--------|-----------------|---------------------------|------|
| 1 | `bueroRepository.konditionEntfernen` | 5 | 2 | aktion-fehlt-roher-waehler | CET / ANC — nommer le bouton qui OFFRE |
| 2 | `fahrgemeinschaftenRepository.ablehnen` | 4 | 2 | aktion-fehlt | personne : jouable aujourd'hui |
| 3 | `fuhrparkRepository.ereignisLoeschen` | 4 | 1 | aktion-fehlt-ankre-unter-filter | K9 — témoin de portée (ou CET : porter l'ancre sans filtre) |
| 4 | `fuhrparkRepository.kfzKostenLoeschen` | 4 | 1 | aktion-fehlt-ankre-unter-filter | K9 — témoin de portée (ou CET : porter l'ancre sans filtre) |
| 5 | `statistikRepository.rechnungZeitraumZuruecksetzen` | 4 | 3 | aktion-fehlt-roher-waehler | CET / ANC — nommer le bouton qui OFFRE |
| 6 | `anschlaegeRepository.loeschen` | 3 | 2 | aktion-fehlt-roher-waehler | CET / ANC — nommer le bouton qui OFFRE |
| 7 | `bestaetigungRepository.zuruecknehmen` | 3 | 0 | aktion-fehlt-roher-waehler | CET / ANC — nommer le bouton qui OFFRE |
| 8 | `fuhrparkRepository.panneMelden` | 3 | 1 | aktion-fehlt-roher-waehler | CET / ANC — nommer le bouton qui OFFRE |
| 9 | `notationRepository.stellungnahmeLoeschen` | 3 | 0 | aktion-fehlt-ankre-unter-filter | K9 — témoin de portée (ou CET : porter l'ancre sans filtre) |
| 10 | `projekteRepository.loeschen` | 3 | 2 | aktion-fehlt-ankre-unter-filter | K9 — témoin de portée (ou CET : porter l'ancre sans filtre) |
| 11 | `verwaltungRepository.urlaubVorlageEntfernen` | 3 | 1 | aktion-fehlt-ankre-nicht-im-code | ANC — poser l'ancre sur le bouton |
| 12 | `faelleRepository.antworten` | 2 | 0 | aktion-fehlt-roher-waehler | CET / ANC — nommer le bouton qui OFFRE |
| 13 | `rueckRepository.verwerfen` | 2 | 0 | aktion-fehlt-ankre-unter-filter | K9 — témoin de portée (ou CET : porter l'ancre sans filtre) |
| 14 | `unterkunft.problemMelden` | 1 | 1 | aktion-fehlt | personne : jouable aujourd'hui |

total : 44 gestes, 14 portes, 16 interface seule

### `bueroRepository.konditionEntfernen` — 5 geste(s), 2 interface seule
- jours : 2026-11-26, 2026-12-03
- ancre qui OFFRE : `.lohn-bar .seg2 button:has-text("Büro")`
- état : aktion-fehlt-roher-waehler
### `fahrgemeinschaftenRepository.ablehnen` — 4 geste(s), 2 interface seule
- jours : 2026-11-30, 2026-12-03
- ancre qui OFFRE : `[data-anker="fg.reiter-vorschlaege"]`
- état : aktion-fehlt
### `fuhrparkRepository.ereignisLoeschen` — 4 geste(s), 1 interface seule
- jours : 2026-11-28, 2026-11-30, 2026-12-03
- ancre qui OFFRE : `[data-fuhrpark-key="${eingabe.id}"] [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]`
- état : aktion-fehlt-ankre-unter-filter
### `fuhrparkRepository.kfzKostenLoeschen` — 4 geste(s), 1 interface seule
- jours : 2026-11-29, 2026-11-30, 2026-12-03
- ancre qui OFFRE : `[data-fuhrpark-key="${eingabe.id}"] [data-anker="fuhrpark.fuhrpark.kfz-kosten-loeschen"]`
- état : aktion-fehlt-ankre-unter-filter
### `statistikRepository.rechnungZeitraumZuruecksetzen` — 4 geste(s), 3 interface seule
- jours : 2026-11-29, 2026-11-30, 2026-12-03
- ancre qui OFFRE : `.sec:has(.sec-n:has-text("🗓")) .sec-h button.btn.ghost`
- état : aktion-fehlt-roher-waehler
### `anschlaegeRepository.loeschen` — 3 geste(s), 2 interface seule
- jours : 2026-11-26
- ancre qui OFFRE : `.an-item:has(.an-item-titel:has-text("${eingabe.titel}")) button.edp-del`
- état : aktion-fehlt-roher-waehler
### `bestaetigungRepository.zuruecknehmen` — 3 geste(s), 0 interface seule
- jours : 2026-11-28, 2026-11-29
- ancre qui OFFRE : `.wax-row:has-text("${eingabe.name}")`
- état : aktion-fehlt-roher-waehler
### `fuhrparkRepository.panneMelden` — 3 geste(s), 1 interface seule
- jours : 2026-11-27, 2026-11-30, 2026-12-03
- ancre qui OFFRE : `.kf-item:has(button:has-text("🙋")) .kf-lt-akt button:has-text("⚠")`
- état : aktion-fehlt-roher-waehler
### `notationRepository.stellungnahmeLoeschen` — 3 geste(s), 0 interface seule
- jours : 2026-11-28
- ancre qui OFFRE : `[data-notation-key="${eingabe.id}"] [data-anker="notation.notation.stellungnahme-loeschen"]`
- état : aktion-fehlt-ankre-unter-filter
### `projekteRepository.loeschen` — 3 geste(s), 2 interface seule
- jours : 2026-11-27, 2026-11-28
- ancre qui OFFRE : `[data-anker="projekte.projekt"]:has(b.kf-item-t:has-text("${eingabe.titel}"))`
- état : aktion-fehlt-ankre-unter-filter
### `verwaltungRepository.urlaubVorlageEntfernen` — 3 geste(s), 1 interface seule
- jours : 2026-11-27, 2026-12-07
- ancre qui OFFRE : `urlaubvorlage-entfernen`
- état : aktion-fehlt-ankre-nicht-im-code
### `faelleRepository.antworten` — 2 geste(s), 0 interface seule
- jours : 2026-11-26, 2026-11-28
- ancre qui OFFRE : `[data-falte="${eingabe.bereich}"] summary`
- état : aktion-fehlt-roher-waehler
### `rueckRepository.verwerfen` — 2 geste(s), 0 interface seule
- jours : 2026-11-29
- ancre qui OFFRE : `[data-anker="bestaetigung.rueck-verwerfen"][data-id="${eingabe.id}"]`
- état : aktion-fehlt-ankre-unter-filter
### `unterkunft.problemMelden` — 1 geste(s), 1 interface seule
- jours : 2026-11-27
- ancre qui OFFRE : `ma-unterkunft-problem`
- état : aktion-fehlt

## LES QUATRE ÉTATS, ET CE QUE CHACUN ATTEND

| état | gestes | portes | ce qui le ferme |
|------|--------|--------|-----------------|
| `aktion-fehlt-roher-waehler` | 20 | 6 | une ancre sur le bouton qui OFFRE : le gabarit le désigne par un chemin du DOM (`.lohn-bar .seg2 button:has-text("Büro")`), et une absence de chemin ne prouve pas qu'une garde retire le bouton — un libellé traduit ne trouve rien non plus |
| `aktion-fehlt-ankre-unter-filter` | 16 | 5 | un TÉMOIN DE PORTÉE. Le gabarit nomme bien l'ancre (`[data-fuhrpark-key="${eingabe.id}"] [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]`, et les six ancres ainsi écrites sont dans la table du code), mais sous un filtre de ligne : « rien trouvé » ne distingue plus le bouton retiré de la ligne absente |
| `aktion-fehlt-ankre-nicht-im-code` | 3 | 1 | une ancre sur le bouton. `urlaubvorlage-entfernen` existe bel et bien — `VerwaltungBereich.jsx:1761` le pose en `data-testid`, et la ligne porte `data-rueckweg` — mais sans `data-anker`, donc la table du code ne le porte pas. `RueckwegKnopf` accepte déjà une prop `anker` : c'est une ligne |
| `aktion-fehlt` | 5 | 2 | rien : ces cinq se jouent aujourd'hui. Les quatre de `fahrgemeinschaftenRepository.ablehnen` parce que `[data-anker="fg.reiter-vorschlaege"]` EST une ancre (un sélecteur d'attribut seul), et `unterkunft.problemMelden` parce que `ma-unterkunft-problem` est un nom que l'app porte |

**Et la part qui est à moi est dite ici en clair** : les 16 `ankre-unter-filter` n'attendent
pas CET, elles attendent que mon juge lise la PORTÉE avant de conclure. Je les tiens en
BLOCKED d'ici là, parce qu'un instrument ne devine pas un bouton.
