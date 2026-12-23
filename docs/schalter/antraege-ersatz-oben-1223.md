# antraege:ersatz_oben_1223 — was heute und morgen Ersatz braucht, steht oben

**Clé** : `read_from["antraege:ersatz_oben_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : qui voit déjà les Anträge et le Wochenplan (Einsatzleitung, Geschäftsführung, …). Aucun droit changé : sans le plan, aucun bouton ; sans le Schreibrecht du plan, la Ersatzkette ne s'ouvre pas.

**Le défaut** : l'Einsatzleitung confirme une Krankmeldung à 05:16. La ligne passe tout en bas, sous « Genehmigt ». « Ersatz suchen » y ouvre la Baustelle : il faut encore retrouver la personne, le jour, puis le bon menu.

**Ce que fait la clé** :
- en haut de « Anträge » : « 2 Schichten brauchen Ersatz », aujourd'hui puis demain, avec l'heure, la Baustelle, le nom ;
- « Ersatz suchen » ouvre directement la Ersatzkette de cette Schicht. Une absence pas encore confirmée mène à la Baustelle, comme avant (la Kette la refuse) ;
- un remplaçant inscrit fait partir la ligne. Personne n'est remplacé tout seul.

**Rückweg** : « aus » ou absente → l'écran d'hier.

**Empfehlung: an**

**Bancs** : `src/modules/abwesenheit/__tests__/ersatz-oben-1223.test.jsx`.
