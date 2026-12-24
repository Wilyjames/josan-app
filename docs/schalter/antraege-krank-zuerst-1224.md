# antraege:krank_zuerst_1224 — une Krankmeldung pour aujourd'hui se voit tout de suite

**Clé** : `read_from["antraege:krank_zuerst_1224"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration. La partie en haut des « Anträge » demande aussi `antraege:ersatz_oben_1223`.

**Profil** : qui voit déjà les Anträge. Aucun droit changé.

**Le défaut** (journée jouée à 05:32, krank gemeldet à 05:30, Schicht à 06:00) :
- la Lage disait seulement « 1 unbestätigt » sur cette Baustelle ;
- dans « Anträge », la ligne était la dernière des demandes ouvertes, et le haut de la page ne la nommait pas ;
- après « Ja, bestätigen », « Ersatz suchen » apparaissait en haut, hors de l'écran.

**Ce que fait la clé** :
- la Lage, « Jetzt erledigen » : la première ligne est « Ersatz suchen », avec l'heure, la Baustelle et la personne qui manque (aujourd'hui et demain, confirmé ou pas) ; elle ouvre « Anträge ». Rien de nouveau au-dessus de la carte, la Begrüßung reste à sa place ;
- la Lage : « Absage gemeldet 05:30 » sur la Baustelle, comme pour « Kann nicht ». La maladie n'y est pas nommée ; seulement pour qui ouvre « Anträge » ;
- « Anträge » : en haut, « Krank gemeldet, noch nicht bestätigt: 1 Schicht », l'heure, la Baustelle, le nom, et « Zur Krankmeldung » ;
- dans « Offen », les Krankmeldungen qui touchent aujourd'hui ou demain d'abord, par heure de début. Le reste garde son ordre ;
- une fois confirmée, « Ersatz suchen » pour cette Schicht vient sous les yeux.

**Rückweg** : « aus » ou absente → l'écran d'hier.

**Empfehlung: an**

**Bancs** : `src/modules/abwesenheit/__tests__/krank-zuerst-1224.test.jsx`.
