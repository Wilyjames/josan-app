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
