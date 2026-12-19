# concept:v2_ergebnis_echt_1219 — V2 · « Ergebniskontrolle » sur les données réelles (A8 ; plan 1217, fenêtre V2)

**Clé** : `read_from["concept:v2_ergebnis_echt_1219"] = "an"` — AUS par défaut. Lue par `src/modules/v2/ansicht/ergebnis/schalter.js`
(`v2ErgebnisEchtAn`). Elle n'agit que si l'écran est rendu (`concept:v2_ergebnis_1218` AN) ET que les données réelles sont demandées
(`concept:v2_echte_daten_1217` AN). Clé AUS, absente ou autre chose que « an » → rien n'est lu, l'écran est celui d'avant, à l'octet.

**Origine** : audit final V2, DOSSIER (7) · 15-01 / 15-13 / 16-07 (CORRECTIONS-AUDIT A8) : l'apprentissage ne tournait que sur des
données inventées ; en données réelles chaque bloc disait « nicht gelesen ».

**Contenu (AN)** — `ergebnis/echt.js`, lectures existantes, aucune RPC ni migration neuve :
- **① Nach der Entscheidung** : les dossiers stockés (`zwilling_entscheidungen_lesen`, via `dossier/speicher.js dossierLesen`) et leurs
  mesures (`zwilling_entscheidung_messungen_lesen`, `messungenLesen`, clé `v2audit:g3_messung_1218`) → niveaux ATTESTÉS :
  « n Dossiers », « n ausgeführt » (ordre de la Vernetzung lu à la source, annulé = non compté), « n Messungen erfasst ».
  « Gleichzeitige Veränderung », « Wirkung geschätzt » (« keine Methode ») et « Wirtschaftliches Ergebnis » restent offen :
  aucune heure, aucune attribution (concept 15.1).
- **② Wochenkette** : `zwilling_kette_woche_lesen` (montag, glied, stunden : agrégats, aucun nom, aucune paie) → `wochenLauf`,
  hypothèse de décalage à part.
- **③ Lektion** : aucun lecteur réel des transports → « nicht gelesen » (inchangé).
Une source non lue (clé du dossier AUS, refus serveur, Mitarbeiter) reste « nicht gelesen », jamais 0.

**Profil** : jedes Profil, das die Zwilling-Steuerung sieht (Recht = Ansicht „plan“); Dossiers und Messungen nur für Büroprofile
(Server-Garde `zwilling_regler_garde`, Mitarbeiter: keine Abfrage). Kein eigenes Recht.

**Rückweg** : clé absente ou ≠ "an" → rien n'est lu, l'écran d'avant.

**Preuves** : `ergebnis/__tests__/ergebnis-echt-1219.test.jsx` (10, UTC et Europe/Berlin ; 4 mutants rouges).
