# fix:ersatz_schicht_ref_1222 — nach einer Krankmeldung stehen die drei Ersatzleute bereit (clé serveur)

**Clé** : `read_from["fix:ersatz_schicht_ref_1222"] = "an"`, **livrée AUS** (absente), lue par `public.ersatz_schicht_1222_an()`.
Seul « an » allume. C2-SIM-KERN (compte 2), 22.12.2026 ; défaut trouvé par C2-PLAN-ABNAHME sur h90.
Migration `supabase/migrations/20261222175000_ersatz_schicht_ref_1222.sql`, **écrite seulement** (COORD2 la pose).

**Le défaut** : une absence enregistrée ouvre un « Ausfall » pour la Schicht entière ; le serveur ne cherchait que l'empreinte d'une
case du Wochenplan. Il répondait « Die Schicht ist im Plan nicht mehr zu finden », sans aucune option.

**Clé AN** : la Schicht est retrouvée. La première place à remplacer (personne absente ce jour-là, sinon place sans personne)
reçoit ses trois options, par le même calcul qu'avant. Plusieurs places : « 2 Plätze in dieser Schicht offen ». Tout est
remplacé : « Die Schicht ist wieder besetzt. »

**Rückweg** : « aus » (effet immédiat), ou l'inverse `supabase/rollback/20261222175000_ersatz_schicht_ref_1222_inverse.sql`.
**Rechte** : inchangés. Lecture seule ; ni motif ni nom de la personne absente.
**Dépend de** : `zwilling:q6_konzept_1213`, `zwilling:leitstand_voll_1213`, `n3:q2_reste_1213` (l'absence ouvre l'Ausfall).
**Profil** : Leitstand (bureau).

**Limite** : comme avant, seule une absence genehmigt écarte un remplaçant. Une personne libre ce jour-là, dont la Krankmeldung
n'est pas encore genehmigt, peut encore être proposée (même règle que l'écran « Unbestätigt »).

## Empfehlung

**Empfehlung: an**, après la migration.

## Banc

`src/__tests__/c2-ersatz-schicht-1222/ersatz-schicht-1222-pglite.test.js` : le défaut d'abord, puis la clé AN ; UTC et Europe/Berlin.
