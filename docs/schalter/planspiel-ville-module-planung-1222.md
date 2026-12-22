# `planspiel:ville_module_planung_1222` — Planspiel · was der Zwilling in jedem Modul tut: Planung und Terrain (Kap. 6, Abnahme 9.1)

**Clé** : `read_from["planspiel:ville_module_planung_1222"] = "an"` — AUS par défaut (absente). **Empfehlung: an.**
Clé client seulement ; n'agit que dans la ville (`concept:planspiel_1215`). Aucune écriture, aucune fonction serveur neuve, aucune migration.

**Profil** : Büro-Profile mit Planspiel. Jeder sieht nur die Module, deren Bildschirm sein Menü schon hat; der Arbeitsunfall bleibt bei Geschäftsführung und Administrator. Rechte unverändert.

**AN** : 17 modules du jour (8 Planung, 9 Terrain) dans les bâtiments de la ville. Chacun dit ce que le Zwilling y fait, ce qu'il a
vérifié, ce qu'il a trouvé et l'étape suivante, avec l'écran où agir.
- **Planung** : Einsatzsteuerung und Wochenplan (Ersatz, Abdeckung, nächste Woche, Gewohnheit), Bestätigung (Risiko, Erinnerung),
  Durchführung, Zeitbefund, Zeitmeldung, Abwesenheit (offene Anträge, Ersatz, Vorschau auf vier Wochen), Anträge (Tausch, Vorschuss), Dispo-Team.
- **Terrain** : Heute und Mein Zwilling (ein nächster Schritt je Person), Einreichen, Profil und Nachweise, Kraftstoff-Anfrage,
  Fahrgemeinschaft, Checkliste/Unterweisung/Aushang, Anforderungen, Arbeitsunfall, Bautagebuch.

**D'où viennent les résultats** : les règles existantes du chapitre 6 (`src/modules/zwillingRegler/verhalten/`), appelées telles quelles,
sur les lectures existantes des écrans. Neuf dans `host/plan1222/ville-module-planung/befunde.js` seulement ce que personne ne calculait :
absences des quatre semaines à venir, Zeitmeldungen contre le plan, qui traite chaque Einreichung, prochaine étape de chaque personne,
Behinderungen du Bautagebuch.

**Ce qui n'est jamais montré** : le motif d'une absence, le montant d'un Vorschuss, le texte d'un message, l'Arbeitsunfall au-delà du jour
et de la Baustelle. Une lecture tombée dit « nicht gelesen », jamais zéro.

**AUS** : `teil.js` n'est pas chargé, rien n'est lu, la ville d'hier.

**Standardwerte** : keine einstellbaren Werte; die Clé schaltet nur ein oder aus. Lesungen werden 45 Sekunden geteilt.

**Rückweg** : `update public.app_config set value = value - 'planspiel:ville_module_planung_1222' where key = 'read_from';` — kein Zustand bleibt.
