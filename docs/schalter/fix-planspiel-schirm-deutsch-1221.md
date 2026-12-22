# `fix:planspiel_schirm_deutsch_1221` — Planspiel · die Bildschirm-Angaben des Katalogs 1217 auf Deutsch

**Clé** : `read_from["fix:planspiel_schirm_deutsch_1221"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (décision COORD2, 21.12.2026).
Clé client seulement : aucune migration, aucune écriture, aucune lecture réseau de plus. Une clé `fix:` n'a pas de ligne plan.js.

**Relevé** (prod h80 042658976e, 21.12.2026) : le banc `src/__tests__/sprache-1218/francais-sichtbar.test.js` ③ trouvait 16 textes
français dans `src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json`, champ `schirm` des pas (venus des dissections
D1–D6 par `docs/ablaeufe-1217/KATALOG.json`, cascade D6 2f655be215), par exemple « aucun écran », « aucun écran propre : effet de
l'approbation … », « PhaseCSchirme (hôte des panneaux phase C …) ». Ces textes s'affichent dans le Planspiel (fiche d'un pas,
lien « öffnen », intérieurs).

**AN** : les 16 textes s'affichent en allemand (« kein Bildschirm », « kein eigener Bildschirm: Wirkung der Genehmigung … »,
« PhaseCSchirme (Rahmen der Phase-C-Bereiche …) ») — table unique `src/modules/planspiel1215/lesen/schirmDe1221.js` (16 couples).
Le fichier généré porte l'allemand (`scripts/planspiel-1218/katalog1217-bauen.mjs`, `--check` 0). Chemins de code et numéros de
ligne inchangés.

**Profil** : Alle Profile, die das Planspiel öffnen — sie sehen die Bildschirm-Angaben eines Schritts auf Deutsch statt auf Französisch. Sonst nichts.

**Standardwerte** : clé absente = AUS. Source des textes : `docs/ablaeufe-1217/KATALOG.json` (champ `ecran`), traduits dans
`schirmDe1221.js` ; un texte absent de la table passe tel quel (le banc francais-sichtbar le signale).

**Rückweg** : clé absente ou ≠ "an" → `lesen/katalog1217.js` rend les textes d'hier par la table inverse (`katalogText`) : le
Planspiel est identique à l'octet ; l'export `KATALOG_1217` est cet objet d'hier, calculé une fois (même référence que la ville
rend sous `planspiel:katalog_1217_1218`, comme avant la clé). Rien n'est écrit, aucune donnée ni table ne reste.

**Hors clé (sans effet visible)** : `src/lib/zwilling/entsprechung1216.gen.json`, champ `grund`, passe en allemand dans son
générateur `scripts/adapt-jumeau-1216/entsprechung.mjs` (`--check` 0). Le fichier est atteint depuis h80 par
`host/fluss1221.js`, qui ne lit jamais `grund` : rien ne change à l'écran.

**Fichiers** : `src/modules/planspiel1215/lesen/schirmDe1221.js` (neuf), `src/modules/planspiel1215/lesen/katalog1217.js`
(`verteilungFuer`, `katalog1217Angereichert`), `scripts/planspiel-1218/katalog1217-bauen.mjs`, `ablaeufeKatalog1217.gen.json` (refait par son script) ;
`scripts/adapt-jumeau-1216/entsprechung.mjs` + `src/lib/zwilling/entsprechung1216.gen.json` (refait par son script) ;
`src/modules/zwillingRegler/messung/schalterManifest.json` (refait par `scripts/messung-schalter-manifest.mjs`).

**Bancs** : `src/modules/planspiel1215/lesen/__tests__/schirm-deutsch-1221.test.js` (AUS = textes d'hier à l'octet, AN = allemand,
table sans français côté AN, même référence sous AN), `src/__tests__/sprache-1218/francais-sichtbar.test.js` ③.
