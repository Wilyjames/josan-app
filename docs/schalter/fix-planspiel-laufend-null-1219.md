# fix:planspiel_laufend_null_1219 — Planspiel · Innenansicht : « nicht gelesen » statt « 0 laufend » je Ablauf

**Clé** : `read_from["fix:planspiel_laufend_null_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (avec fix:planspiel_null_1218).
Lue par `src/lib/fixPlanspielLaufendNull1219.js` (`laufendZeilen`), appelée par `planspiel1215/lesen/innen/ansicht/InnenAnsicht.jsx`
(la ligne qui forme la liste des Abläufe, complétée). Clé client seulement : aucune migration, aucune écriture, aucun réseau, aucune paie.

**Relevé** (ROUGES 19.12, boot-bank R33, sources coupées, 5 profils bureau × 390/1280, 46 intérieurs) : avec fix:planspiel_null_1218 AN,
l'en-tête dit « Objekte nicht gelesen » mais chaque ligne de la liste des Abläufe disait « 0 laufend » (7 intérieurs : Projekte und
Aufträge, Unterkunft, Einweisung, Material, Fahrzeug, Kraftstoff, Fahrt). Cause : laufend = nombre d'objets du Ablauf
(lesen/innen/_innen.js) ; une liste vide parce que la source n'est pas lue donnait 0.

**AN** : une ligne à « 0 laufend » devient « nicht gelesen » quand le lecteur a déclaré une source non lue (hors signaux) — même règle
que fix:planspiel_null_1218 pour les Objekte. Sources lues : un vrai 0 reste « 0 laufend » ; une ligne avec des objets garde son nombre.

**Profil** : Büro-Profile mit Planspiel (Chefin, Master, Teamleitung, Einsatzleitung, Verwaltung) — Anzeige « nicht gelesen » statt « 0 laufend ».

**Rückweg** : clé absente ou ≠ "an" → la liste telle quelle (même référence), l'écran d'avant à l'octet.

**Banc** : `src/lib/__tests__/fix-planspiel-laufend-null-1219.test.jsx`.
