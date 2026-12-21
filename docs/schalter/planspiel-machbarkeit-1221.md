# planspiel:machbarkeit_1221 — Planspiel : la Machbarkeit par Baustelle (C2, 21.12.2026, paquet P2 de PLANSPIEL-KONZEPT-ABDECKUNG-1221)

**Clé** : `read_from["planspiel:machbarkeit_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/machbarkeit1221.js` (`machbarkeitAn`, `machbarkeitAnlegen`), appelée par `host/spaet.js` (la même
ligne d'export que les flux). Ville : `docs/planspiel-1215/plan/p8-baustellen.js` (`machbarkeitBlock`, `machbarkeitKurz`) ;
`planspiel.gen.js` régénéré.

**Base** : prod h79 44d024c73d (P1 planspiel:wenn_simulation_1221 déjà en prod ; liste V2_HOSTS retirée en h75).

**Retour / Rückweg** : « aus » ou absente → `machbarkeitAnlegen` ne pose rien sur `PL_APP` ; la ville ne voit pas `machbarkeit` :
l'onglet Baustellen et la fiche d'une Baustelle rendent ce qu'ils rendaient hier, à l'octet ; aucun module chargé, rien n'est lu
ni écrit. Retrait complet : supprimer `host/machbarkeit1221.js`, rendre sa ligne à `spaet.js` et ses lignes à `p8-baustellen.js`
(commentées « MACHBARKEIT 21.12 »), régénérer `planspiel.gen.js`.

**Pourquoi** : le Chef (21.12) : « Où est-ce qu'on fait la Machbarkeit ? ». Dans le Planspiel, elle n'était nulle part
(grisée exprès : `lesen/wasWaere.js`, `gestenBruecke.js`, `einstellen/steuerung.js`). Carte :
`docs/plan-1217/compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md`, trou T2.

**Profil** : tous les profils qui voient l'onglet Baustellen (`planspiel:baustellen_1218`). Aucun nom de personne, aucun montant.

**Dépend de** : `planspiel:baustellen_1218` (l'onglet), `concept:v2_echte_daten_1217` (l'état de l'app déposé, `appStand`).
Les gardes de la Machbarkeit restent tenues : rien dans `lesen/` ni `gesten/` (règle `regelMachbarkeit`), le calcul est chargé
par `import()` depuis `host/` seulement, clé AN.

## Ce que fait la clé AN

- **Liste Baustellen de la KW** : une ligne « Machbarkeit dieser KW: N offene Posten, M nicht gedeckt auf K Baustellen (wie in
  Wochenplan › Diese Woche prüfen) ».
- **Fiche d'une Baustelle avec Schichten** : une section « Machbarkeit · offene Posten » : pour chaque jour (TT.MM.JJJJ) et
  chaque fonction encore ouverte, le verdict de l'app (« Abdeckung in allen Nächten möglich », « … noch zu bestätigen »,
  « In diesen Nächten nicht gedeckt », « Nicht beurteilbar — eine Quelle wurde nicht gelesen »), le nombre de personnes
  mobilisables et à confirmer.
- Le calcul est **celui de Wochenplan › « Diese Woche prüfen »** : `einsatzsteuerung/wochePruefen.js#wochePruefen` →
  `lib/zwilling/machbarkeit.js`, sur `weeks`, `sd`, `verf`, `antraege`, `qualis` déjà chargés par l'app. Aucune ligne de calcul neuve.
- Semaine non chargée dans l'app : « diese KW ist in der App nicht geladen » ; état non déposé : « Wochenplan: nicht gelesen ».
  Jamais 0 à la place d'une lecture absente. « Nur gerechnet: nichts wird eingetragen. »

## Empfehlung

**Empfehlung: an** — c'est la réponse à la question du Chef ; lecture seule, même calcul que « Diese Woche prüfen ».

## Bancs

`src/modules/planspiel1215/host/__tests__/machbarkeit-1221.test.js` (UTC et Europe/Berlin).
