# concept:v2_echte_daten_1217 — V2 · les écrans sur les DONNÉES RÉELLES (plan 1217, fenêtre V2-RACCORD, concept 16.7)

**Clé** : `read_from["concept:v2_echte_daten_1217"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/anschluss/schalter.js` (`v2EchteDatenAn`, `datenWahl`). Aucune migration, aucune écriture,
aucune lecture réseau de plus : le lecteur `anschlussLesen` (`src/modules/v2/anschluss/lesen.js`) reçoit l'état que l'app
a DÉJÀ chargé (Wochenplan, Stammdaten, Qualifikationen, Abwesenheiten, Fuhrpark, Unterkünfte, Material, Vertretungsplan,
Zwilling-Katalog) et le rend au format du kern (CONTRAT §2), avec l'état de lecture de chaque source.

**Rückweg** : clé absente ou ≠ "an" → `datenWahl` rend la copie fictive et n'appelle jamais le lecteur réel : les écrans
V2 sont identiques à l'octet (bandeau « alle Daten erfunden »).

## Ce que fait la clé
- AN : les écrans V2 (Lage, Wochenplan, Dossier, Vergleich, Krise) calculent sur les données réelles, en lecture seule.
- Chaque source obligatoire « nicht gelesen » → verdict « zu bestätigen · Daten fehlen: … » (`mitDatenstand`), jamais « bereit ».
- Lecteur réel en échec : la copie fictive revient avec `echt: false` et la raison (le bandeau « erfunden » reste).

## Raccordement des écrans (V2-RACCORD LOT 4)
- Le relais du Wochenplan (`v2/ansicht/planHost.jsx`, ligne existante complétée) dépose l'état que l'app lui passe déjà
  (weeks, Stammdaten, verf, antraege, qualis, semaine affichée) dans `v2/anschluss/appStand.js` — clé AUS : rien.
- Lage (`useV2Verdikte`), Wochenplan (`EchtWochenplan`), Dossier 17.2 (`EchtDossier` : personnes planifiées deux fois au
  même moment), Vergleich (`EchtVergleich` : P0 plan lu, P1 + Verstärkung fictive par poste ouvert, Kosten « nicht gemessen »)
  et Krise (`EchtKrise`) basculent par `datenWahl` ; le bandeau « Kopie » devient l'état des sources (`QuellenBand`).
- Les juges de la maison (Qualifikationen, Abwesenheiten) tirent la paie : non injectés, ces sources restent
  « nicht gelesen » → aucun verdict réel n'est « bereit » ; Fahrzeug, Unterkunft, Material, Büro, Katalog : non lus, dit à l'écran.

Paie : rien lu (ni woche.js, ni lohn*, ni vertretungQuelle.js ; banc `anschluss-lesen-1217.test.js`). Aucun message, aucune affectation.

## Convergence des consommateurs (V2-RACCORD LOT 6, concept 16.1–16.2, 16.7)
- UN calcul par version de l'état et par jour (`lauf`, `src/modules/v2/anschluss/echt.js`, cache borné à 4) : écrans,
  Mein Zwilling · Meine Signale (clé concept:v2_signale_1218, tous profils, Terrain compris) et Josan (clé
  concept:v2_assistent_1218) lisent la même population et le même calcul ; les ids de verdict sont les mêmes partout.
  Hypothèse : l'app ne mute pas son état en place (une nouvelle version = un nouvel objet, comme React l'exige).
- Enveloppe commune `v2Lage` (`anschluss/lage.js`) : date de référence, fenêtre, sources manquantes, variante,
  identifiant de calcul (`rechnungsId` de la base lue ; un résultat d'une base plus ancienne ne vaut plus).
- Un filtre d'affichage (`fuerBaustelle`) agit après le calcul de la semaine entière : il ne libère rien.
- Registre `VERBRAUCHER` : porte et lecture de chaque consommateur. Selbstständigkeit garde sa propre trace (autonomie,
  pas le modèle personal) : id de dossier commun seulement quand la trace serveur le portera.

## Calcul et performance (V2-RACCORD LOT 7, concept 16.4)
- Calcul par étapes (`anschluss/rechnen.js`) : premier résultat (Lage), chaque Doppelbelegung, Vergleich P1, Krise ; la main
  est rendue entre deux étapes ; progression « n von m · … » ; « Abbrechen » → Teilergebnis qualifié (« … nicht gerechnet »),
  « Weiter rechnen » reprend ; demande plus récente → l'ancienne est « veraltet » et ignorée ; durée de chaque étape.
- Écrans : semaine ≤ 40 Schichten → calcul direct (comme au LOT 4) ; au-delà, Dossier 17.2, Vergleich et Krise montrent la
  bande de progression (`anschluss/Fortschritt.jsx`). Les dérivés (Doppelbelegungen, P1) sont gardés une fois par calcul.
- Mesure p50/p95 : `node scripts/v2-mess/messen.mjs` → docs/v2-1217/perf/MESSUNG-16-4.md (GÉNÉRÉ ; états inventés
  `anschluss/mess/grosseWelt.js`). Limite mesurée : le pas « Plan prüfen » d'une semaine pleine bloque ~0,8–1,2 s d'un tenant
  (cible 300 ms non atteinte) ; prochain levier : Worker ou recalcul des seuls objets modifiés (16.8).
