# lohn:nachtrag_ausgleich_1224 — un Nachtrag dans un mois fermé est compensé le mois suivant

**Clé** : `read_from["lohn:nachtrag_ausgleich_1224"] = "an"` — **livrée AUS** (absente).

**Profil** : Lohnbuchhaltung, Geschäftsführung. Aucun droit changé.

**Le défaut** (ABNAHME-3, D1b) : un mois est fermé et payé, puis un Nachtrag change une heure. L'écran avertit, mais le mois suivant ne porte rien. Il fallait penser à rouvrir et refermer le mois ; sinon la différence était perdue, pour la personne ou pour la maison.

**Ce que fait la clé** : à la clôture, le mois garde la marque « ein Nachtrag zählt ». Si son montant change ensuite, le mois suivant porte la différence, au centime, avec les mêmes lignes que pour un mois rouvert (1012 et 1013). L'écran le dit : « Nachtrag nach dem Abschluss von November 2026 », et dans le mois fermé « Der Folgemonat gleicht den Unterschied aus. »

**Ce qui ne change pas** : un mois fermé avant la clé n'a pas la marque : rien n'est recalculé. Si rien ne change après la clôture, le mois suivant reste au centime ce qu'il était. Seul le Brutto se compense ; une retenue changée après la clôture reste à expliquer, comme aujourd'hui.

**À savoir** : le mois suivant relit le mois fermé. Si une semaine d'avant n'est pas chargée, l'app le demande déjà avant une Freigabe. Un mois fermé dont aucune ligne n'est lue ne compense rien.

**Rückweg** : « aus » ou absente → les clôtures suivantes n'ont plus la marque. Un mois déjà marqué continue d'être compensé.

**Empfehlung: an**, après relecture.

**Banc** : `src/modules/lohn/__tests__/d1b-nachtrag-1224.test.js` (300 mois inventés).
