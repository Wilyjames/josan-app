# `fix:planspiel_katalog_d1_1222` — Planspiel · Katalog 1217 und Steuerpult aus dem neu zusammengeführten D1

**Clé** : `read_from["fix:planspiel_katalog_d1_1222"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (décision COORD2 « D1 = (A) », 22.12.2026 ; COORD2 l'allume à la pose).
Clé client seulement : aucune écriture, aucune lecture réseau de plus. Une clé `fix:` n'a pas de ligne plan.js.

**Relevé** (prod h87 88d03b4bd2, 22.12.2026) : `docs/ablaeufe-1216/dissection/D1.json` n'était plus l'assemblage de ses parts
(`scripts/ablaeufe-1216/d1-zusammenfuehren.mjs` donnait 488 gestes, le fichier en portait 476) : les générateurs en aval
(catalogue 1217, pupitre, vernetzung) étaient rouges à leur `--check`.

**AN** : le Planspiel lit les fichiers d'aujourd'hui, refaits par leurs scripts depuis D1 réassemblé :
`lesen/ablaeufeKatalog1217.gen.json` (705 Abläufe au lieu de 700 ; les 700 d'hier restent, 5 s'ajoutent) et
`lesen/pupitre.gen.json` (Steuerpult, flux de la ville, intérieurs). Le libellé de la source devient
« docs/ablaeufe-1217/KATALOG.json (705, Steuerpult) ».

**Profil** : Alle Profile, die das Planspiel öffnen — sie sehen im Katalog 1217 und im Steuerpult die 5 Abläufe, die aus dem vollständigen D1 hinzukommen, und die Verknüpfungen daraus. Sonst nichts.

**Standardwerte** : clé absente = AUS = les fichiers d'hier, gelés à l'octet :
`lesen/ablaeufeKatalog1217.gestern-1222.json` (sha256 `ebaaa352d4b5cdc3564216fc29df748f472ca642e1b6b0c72d2afd46e5af2474`, 700) et
`lesen/pupitre.gestern-1222.json` (sha256 `4b2692b557f45767749553a4a152465f1a747956da1cb168765aecd1e26b1c80`) — copies de prod h87.
La clé `fix:planspiel_schirm_deutsch_1221` s'applique par-dessus, comme avant.

**Rückweg** : clé absente ou ≠ "an" → `lesen/katalogD1Schalter1222.js` rend les objets d'hier (même référence à chaque appel) ;
l'export `KATALOG_1217` reste l'objet d'hier dans tous les cas. La carte est relue à chaque appel : retirer la clé suffit,
rien n'est écrit, aucune donnée ne reste.

**Hors clé (Vernetzung, d'accord COORD2 22.12.2026 : les modules (b) suivent D1 sans clé)** :
`src/lib/vernetzung/{domaenen,ereignisse,luecken,pont}.gen.js`, `autoMax.gen.json` et les documents `docs/ablaeufe-1217/{KATALOG.*,
V8-LUECKEN.md,VERNETZUNG-*}` suivent D1 (refaits par leurs scripts, `--check` 0). Tout ce qui s'y ajoute est sous les clés Vernetzung
déjà en place (AUS par défaut) :
- découpage des lots V6/V8 GELÉ tel que posé (`docs/ablaeufe-1217/VERNETZUNG-LOTS-GEPINNT-1222.json`, lu par `vernetzung-bauen.mjs`) :
  aucun Ablauf déjà livré ne change de lot ; les nouveaux vont dans 5 lots « Nachtrag D1 22.12.2026 » (V6.plan.7, V6.verw.4,
  V8.plan.4, V8.projekte.3, V8.verw.4) ;
- 6 gestes Wirkung au plafond 1 (Signal), sans exécuteur ni déclencheur : `wirkung/plan.js` ×4, `wirkung/projekte.js` ×1,
  `wirkung/verwNachtragD1.js` ×1 (le même pas a déjà sa Wirkung dans « Planung nach Vertrag ») ; le Steuerpult les montrait déjà à 1 ;
- `pontDomaenen/plan.js` : la fin de « Ganze Woche bestätigen » reste reconnue au RPC `woche_bestaetigen` (comme avant).
Le catalogue 1216 (l'ancien, 533) ne bouge pas : `scripts/ablaeufe-1216/rassembler.mjs` lit `D1.gestern-1222.json` (copie gelée).
Base (paquet p14-sql, rejoué par COORD2) : `20261222124000_vernetzung_d1_nachtrag_1222.sql` (15 lignes + 1 signal, upserts) et
`20261222124100_auto_max_d1_nachtrag_1222.sql` (plafond 1 des 5 Abläufe, sous vernetzung:auto_max_1217), chacun avec son inverse.
`auto-max-bauen.mjs` fige aussi 20261218600000 (posée) sur son entrée à la pose (`autoMax.600000.json`).

**Fichiers** : `src/modules/planspiel1215/lesen/katalogD1Schalter1222.js` (neuf), les deux copies `*.gestern-1222.json` (neuves),
`lesen/katalog1217.js`, `lesen/innen/ablauf.js`, `host/fluss1221.js`, `host/pupitre/{pupitreDaten,motor}.js`,
`src/modules/zwillingRegler/vernetzung/ketteEinzeln.js` ; générés : `D1.json`, `D1.md`, `ablaeufeKatalog1217.gen.json`, `pupitre.gen.json`.

**Bancs** : `src/modules/planspiel1215/lesen/__tests__/katalog-d1-1222.test.js` (clé ; AUS = empreintes sha256 d'hier, 700,
mêmes références ; AN = 705 et pupitre d'aujourd'hui ; Rückweg immédiat). Les bancs du Planspiel qui lisaient les fichiers générés
(pilot-pult, rundgang-recette, pupitre-probe, pupitre, katalog1217, ablauf-innen, ablauf-ansicht) lisent ce que la ville lit
(`pupitreGen()` / `katalog1217Roh()`) : sans la clé, mêmes empreintes que la prod. Vernetzung : couverture V6 complète, compteurs suivis.
