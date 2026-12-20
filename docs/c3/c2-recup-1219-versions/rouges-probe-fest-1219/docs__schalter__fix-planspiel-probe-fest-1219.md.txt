# fix:planspiel_probe_fest_1219 — Planspiel · Einstellen : geschlossene Netz-Signal-Zeilen grau statt „Probe“ ohne Wert

**Clé** : `read_from["fix:planspiel_probe_fest_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/planspiel1215/host/einstellen/festZeilen1219.js` (`festGeste`), appelée par `host/einstellen/steuerung.js`
(`zeilenFuer`, la ligne qui choisit le geste, complétée). Clé client seulement : aucune migration, aucune écriture, aucun réseau, aucune paie.

**Relevé** (PLANSPIEL-3, app-pruefung ④, prod 3da90656fb, 1440, fiche org.sinne) : 4 lignes s'ouvraient comme réglables sans aucune
valeur à choisir, « Probe » restait grise : `netz.signal.abwesenheit_offen.zuordnung`, `netz.signal.monat_nicht_abschliessbar.zuordnung`
(catalogue : zu: true, opt: [], règle « Lohn bleibt immer bei dir: grau … nie simuliert »), `netz.signal.kanal.eskalation_laeutet_immer`,
`netz.signal.einmal` (art « sperre » : règle fixe). Preuve qu'elles ne sont pas réglables : le catalogue généré (planspiel.gen.js) les ferme,
et app-pruefen.mjs (mode non-O5) les compte déjà « fest ».

**AN** : une ligne `netz.signal.*` fermée au catalogue (zu: true ou art « sperre ») est grise, non cliquable (« Schloss ») : la paie avec
la phrase de la paie, la règle fixe avec « Feste Regel: hier nicht einstellbar. ». Aucune autre ligne du catalogue ne change (banc ③).
④ n'est pas assoupli : ces lignes ne sont plus « réglables », elles sortent de la liste par le stand, pas par le banc.

**Profil** : Büro-Profile mit Planspiel (Chefin, Master) — Anzeige „Schloss“ statt einer Zeile, die sich öffnet und nichts erlaubt.

**Rückweg** : clé absente ou ≠ "an" → `gesteFuer` seul, l'onglet d'avant à l'octet.

**Banc** : `src/modules/planspiel1215/host/einstellen/__tests__/probe-fest-1219.test.jsx`.
