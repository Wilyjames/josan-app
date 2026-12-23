# abwesenheit:abgleich_server_1223 — une absence accordée lève la Schicht confirmée, même si personne n'ouvre la semaine

**Clé** : `read_from["abwesenheit:abgleich_server_1223"] = "an"` — **livrée AUS** (absente). Migration `20261223147000`, avec son inverse.

**Pourquoi** : la règle existe dans l'app (`modules/bestaetigung/absenz.js`), mais elle ne tourne que si quelqu'un ouvre CETTE semaine dans le
Wochenplan. Un Urlaub accordé pour une semaine que personne n'ouvre laissait la Schicht « bestätigt », et personne ne cherchait de remplaçant.

**Ce que fait la clé** : toutes les 15 minutes, entre 5 h et 22 h, le serveur applique la même règle et écrit aux mêmes endroits : la Schicht passe à
« abgesagt » (jour à venir) ou « noch unsicher » (aujourd'hui), un Planungsfall s'ouvre, la Einsatzleitung et le Mitarbeiter reçoivent leur cloche, le
Verlauf garde la ligne « abwesenheit_abgeglichen » (akteur System, quelle server). Mêmes identifiants que l'app : personne ne sonne deux fois.

**Ce que le serveur laisse à l'app** : une Schicht déjà commencée ou passée (paie), « Ausfallschicht bezahlt », un mois clos, une confirmation dont la version
ne se lit pas sans doute (compteur `unsicher`). Une demande qui porte une maId se lit par elle, jamais par le nom.

**Une fois par fait** : un cas déjà ouvert ou déjà clos pour cette Schicht n'est pas refait. **Zurück** : la Einsatzplanung reconfirme la Schicht dans
l'app ; le serveur n'y revient pas. **Stopp** du Bereich Planung : rien n'est écrit.

**Décision** : le serveur écrit « Abwesend » là où l'app écrivait « Krank » (cas et cloches) : le motif de santé n'est pas recopié.

**Contrôle** : `select public.abwesenheit_abgleich_ticken(now());` rend `{"lauf":"aus"}` tant que la clé est absente. Clé allumée :
`abgeglichen`, `unsicher`, `schon_behandelt`, `monat_zu`.

**Rückweg** : retirer la clé. Ce qui a été écrit a la forme de ce qu'écrit l'app et reste valable.

**Une cloche par personne et par jour** (migration `20261223147200`, après 147000) : dès deux conflits le même jour, une seule cloche (« 3 Konflikte mit deiner
Abwesenheit », avec les dates), complétée si un autre s'ajoute ; même chose pour la Einsatzleitung, avec les noms. Un seul conflit : la cloche de l'app.

**Empfehlung: an**, une fois 147200 posée — le premier passage peut lever d'un coup les Schichten à venir déjà en conflit ; chaque personne ne reçoit alors qu'une cloche.

**Banc** : `src/__tests__/c2-stufe4-1223/abgleich-pglite.test.js` (22 cas, le serveur comparé à la règle de l'app ; UTC et Berlin).
