# josan:wily_lernt_1224 — Wily apprend (A5, 24.12.2026)

**Clé** : `read_from["josan:wily_lernt_1224"] = "an"`. Serveur : migration `20261224013300_wily_lernt_1224.sql` (à poser AVANT la clé), inverse dans `supabase/rollback/`.
Modules : `src/lib/assistent/wilyLernt1224.js` (pur), `src/modules/assistent/lernt1224/` (mémoire, fil, écran), une ligne dans `AssistentFrage.jsx`, une dans `App.jsx`.

**Empfehlung: an**, après la migration.

**Retour / Rückweg** : « aus » ou absente → aucun appel, aucune lecture, ni question sous la réponse ni liste ; Wily répond comme avant. L'inverse de la migration enlève la table et les phrases apprises.

## Ce qui change, clé allumée

1. Une phrase que Wily n'a pas comprise (« Dazu habe ich in der App nichts gefunden », « Das habe ich nicht sicher verstanden ») est comptée. Avant l'envoi, les noms, chantiers, clients, jours, nombres et montants deviennent des places : `Wat is mit ⟦P1⟧ ⟦Z1⟧`.
2. Sous le Wörterbuch de l'écran Wily, pour la Geschäftsführung et l'Administrator : « Das hat Wily nicht verstanden ». Un clic « Das heißt … », une question ou un ordre du catalogue ; Wily vérifie qu'il comprend la cible, puis toute la firme en profite.
3. Si la personne reformule dans les trois minutes et que ça marche, Wily demande : « Meintest du das auch mit „…“? ». Oui : il le comprend tout de suite pour elle, et la liste montre « Wily vermutet: … » avec un bouton « Stimmt ». Dit par la Geschäftsführung, cela vaut tout de suite pour tous.

## Ce qui ne part jamais

Aucun compte, aucun appareil. Rien de la santé (deux gardes : l'app et le serveur). Aucun nom des Stammdaten, présents ou partis : le serveur refuse la phrase entière. Une adresse, un numéro, un montant : refusés.
Une phrase apprise ne donne aucun droit : elle est relue comme si la personne l'avait dite, avec ses droits et son « Ja ».

## Bornes

2 000 phrases ouvertes au plus, 90 jours sans être redites, 160 caractères.

## Essais

`src/__tests__/wily-lernt-1224/` (SQL dans PGlite, le fil, l'écran dans Chromium), `src/lib/assistent/__tests__/wily-lernt-1224.test.js`.

**25.12.2026, die Sätze kommen an (A5).** Die Tabelle blieb in der Produktion leer. Drei Ursachen: Der Zähler kannte nur drei alte Antworttexte, eine Zahl am Wort (« A-9001 ») und ein Name wie « von der … » sperrten den Satz auf dem Server ohne ein Wort. Jetzt zählt jede Antwort « nicht verstanden », die Zahl wird ein Platzhalter, und Wörter des Alltags gelten nicht mehr als Name (Migration `20261224022000_wily_lernt_namen_1225.sql`, mit Umkehr). Ein Name bleibt draußen. Tests: `src/__tests__/wily-lernt-1224/ankommt-1225.test.js`, `ankommt-sql.test.js`.
