# L8 P-V2-KANAL-ORT — résultat par partie (C3, 21.12.2026, ordre n°138)

Clé : `planspiel:v2_kanal_ort_1221`, livrée AUS (fiche `docs/schalter/planspiel-v2-kanal-ort-1221.md`, 1 ligne `src/modules/v2/pilot/plan.js`).
Base : prod 173df27d63, prod c4640bbdd1 fusionnée en avant (L6 gardé). Carte : `PLANSPIEL-CARTE-CONCEPT-1221.md` (branche c3/planspiel-carte-1221 @4db629b9e0).
Montage : l'intérieur de « Kommunikation » (ort.kanal) reçoit, par le registre des pieds (`host/innenPied1221.js` + `host/pied1221/kanalOrt.js`, lignes identiques à L2 dans `innenMotor.jsx` / `innenSchicht.jsx`), la section « Tausch und Erinnerungen » (`host/KanalOrt1221.jsx`, chargée à la demande) qui MONTE `v2/ansicht/tausch/TauschVerlauf.jsx`. Aucun fichier épinglé touché.

| § | Partie | Résultat | Chemin dans le Planspiel (clé AN) | Captures 390 (avant / après) |
|---|---|---|---|---|
| 4.1 | Intégré / à vérifier — historique des échanges | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « nicht verfügbar » ; ancien chemin ci-après) | Planspiel › Karte › « Kommunikation » › intérieur › « Tausch und Erinnerungen » › « Tausch · vier Stände » (Zustimmung · Im Plan · Bestätigung an die Mitarbeiter · Ergebnis ; vraies demandes ; non lu → « nicht gelesen » ; sans droit : refus dit) | avant-kanal.jpg / apres-4.1-tausch.jpg |
| 4.1 | — rappels annulés par la réponse | **FAISABLE pour la règle** (état de concept:v2_erinnerung_sofort_1218 dit : eingeschaltet / ausgeschaltet) · **BLOQUÉ pour la liste** des relances retirées : aucune lecture ni écran n'existe dans l'app (déclencheur serveur seul) ; la section dit « nicht gelesen » | « Kommunikation » › « Erinnerungen nach einer Antwort » | avant-kanal.jpg / apres-4.1-erinnerung.jpg |

## Banc

- `src/modules/planspiel1215/host/__tests__/kanal-ort-1221.test.jsx` (13) : clé, plan, fiche, pied au registre ; AUS = aucun pied ; AN = pied de ort.kanal seulement, profil de la ville ; TauschVerlauf lu / non lu / clé AUS / sans droit ; règle du serveur ; aucun ✓ ; règles d'écran.
- Captures : `node scripts/planspiel-carte-1221/carte-390.mjs --lot=kanal-ort` (Europe/Berlin, images + texte.json) et `--tz=UTC` (texte-utc.json) : 4/4 vues OK dans les deux fuseaux.
- Voisins (planspiel1215, v2/pilot, v2/__tests__, v2/ansicht/tausch, bancs des générés) en UTC et Europe/Berlin : seuls les rouges déjà présents en prod 173df27d63 ; 0 nouveau rouge.

## Écarts déclarés

- Registre des pieds, lignes de `innenMotor.jsx` / `innenSchicht.jsx` et banc de capture (scripts/planspiel-carte-1221/) : IDENTIQUES à la branche L2 (c3/planspiel-tafel-bahnhof-1221) → aucune différence de code à la fusion. Conflits attendus à la fusion des lots : la liste `HORS_V2` de `pilot-173-174.test.js` (union des fiches) et les générés fichenIndex.json / schalterManifest.json (relancer leurs scripts).
- Captures : clés de la partie simulées AN (concept:v2_tausch_verlauf_1220, concept:v2_tausch_echt_1219, concept:v2_erinnerung_sofort_1218). Données inventées de la scène : « Tausch: nicht gelesen ».
- `pilot-173-174.test.js` : la fiche ajoutée à la liste EXACTE `HORS_V2` ; aucune assertion retirée.

## Reprise K-PS-REPRISE (21.12.2026) — prod ebbec784f9 fusionnée, V2_HOSTS inchangé (n°146)

- `zeit.test.js` et `recette.test.js` : identiques à la prod ebbec784f9 (la ligne V2_HOSTS de 986ea7489e retirée).
- Fusion : `pilot-173-174.test.js` HORS_V2 = union (L11, L1, L8) ; `plan.js` : les deux lignes ; fichenIndex et schalterManifest régénérés (`--pruefen` 0).
- **§4.1 historique des échanges : BLOQUÉ** — cause : `v2/ansicht/tausch/TauschVerlauf.jsx` et `tauschVerlaufEcht.js` lisent et rendent ;
  le seul hôte inscrit vers TauschVerlauf.jsx (einsatzsteuerung/PlanungsPanel.jsx) ne le donne pas (tauschVerlaufDazu reste interne) ;
  le registre est gelé. Sous la clé AN : « Verlauf der Tausche: nicht verfügbar. »
- **§4.1 rappels annulés : inchangé** — la règle (clé concept:v2_erinnerung_sofort_1218, lue par lib/schalterKarte.js) FAISABLE ; la liste BLOQUÉ (aucune lecture).
- Banc kanal-ort-1221 : 10 tests verts UTC et Berlin (④ adapté au blocage ; + aucun fichier du lot hors v2 n'importe la V2).
- Treffer V2_HOSTS du lot : vide ; R33 vert (UTC, Berlin). Captures 390 refaites (Berlin + UTC).
