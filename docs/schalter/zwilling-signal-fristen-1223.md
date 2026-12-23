# zwilling:signal_fristen_1223 — les délais standard des Störungen, réglables par l'Administrator (C2-STUFE4, 23.12.2026)

**Clé** : `read_from["zwilling:signal_fristen_1223"] = "an"` — **livrée AUS** (absente).

**Où sont les délais** : `src/modules/signale1216/signalStandard.js`, `KLASSEN`. C'est le seul endroit. Ils valent toujours, clé AUS comprise.

**AN**
- L'onglet « Fristen » du Regler montre sept lignes de plus (`relance`, `signal:<classe>`) : Absage, hindert eine Schicht, eine Person wartet, Tagesbericht,
  Leistungsnachweis, Angabe fehlt, Geld. Elles passent par la porte existante (`zwilling_frist_setzen`), avec sa trace et ses droits.
- La valeur posée pour l'entreprise entière remplace le standard dans la maison « Störungen » ; le mot « (Standard) » disparaît. Un seul signal se règle avec
  l'élément `signal:<classe>:<typ>`, par exemple `signal:person:antrag_neu`.
- Une valeur changée arrive au plus tard après 10 minutes (la durée de garde de `fristenWirken.js`).

**Ne se règle pas ici** : « sofort » (il n'y a pas de nombre), l'heure de 16:00 et de 10:00, et les paliers d'un papier qui expire (TÜV, Führerschein et Nachweis ont
déjà leurs lignes `vorwarnung`).

**AUS** : le Regler d'hier, le standard partout, aucune lecture de plus.

**Ce que la clé ne fait pas** : elle n'envoie aucun rappel. Les relances et l'escalade suivent toujours `signalPlan.js`, qui n'a pas changé.

**Dépend de** : `zwilling:fristen_wirken_1213` (sans elle, les Fristen réglées ne sont pas lues : le standard vaut).

**Migration** : aucune (`zwilling_frist` existe). **Retour** : la clé absente ou « aus ».

**Ma proposition** : allumer dès que le code est en ligne. Rien ne change tant que personne ne pose une valeur.

**Bancs** : `src/modules/signale1216/__tests__/signal-standard-1223.test.js`, `src/modules/planspiel1215/lesen/innen/modell1222/domaenen/__tests__/signale.test.js`.
