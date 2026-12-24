# lohn:schon_ausgezahlt_frage_1224 — rouvrir un mois demande s'il est déjà payé

**Clé** : `read_from["lohn:schon_ausgezahlt_frage_1224"] = "an"` — **livrée AUS** (absente). À allumer avec le lot (COORD4, 24.12.).

**Profil** : Lohnbuchhaltung, Geschäftsführung, qui rouvrent un mois. Aucun droit changé.

**Le défaut** (ABNAHME-3, D1) : un mois est fermé, rouvert pour une correction avant d'être payé, puis refermé. Si une correction arrive ensuite, le mois suivant comptait depuis la première clôture et retenait la première correction une deuxième fois. Exemple inventé : fermé à 3.064,50 €, rouvert, refermé à 3.028,50 €, puis un Nachtrag de −36 € : le mois suivant retenait 72,00 € au lieu de 36,00 €.

**Ce que fait la clé** : sous « Monat wieder öffnen », une question, « Wurde dieser Monat schon ausgezahlt? », Ja ou Nein.
- **Ja** : le mois suivant compte depuis la première clôture, comme aujourd'hui.
- **Nein** : il compte depuis la dernière. Tant que le mois est rouvert, le mois suivant ne porte rien de lui.

**Ce qui ne change pas** : aucun mois déjà fermé n'est recalculé. Un mois rouvert sans réponse reste comme aujourd'hui. Un mois payé selon l'ancienne règle ou déjà répondu « Ja » n'est plus demandé.

**Rückweg** : « aus » ou absente → la question ne se pose plus. Une réponse déjà donnée reste valable : c'est un fait du mois, pas un réglage.

**Empfehlung: an**

**Banc** : `src/modules/lohn/__tests__/d1-schon-ausgezahlt-1224.test.jsx` (300 mois inventés).
