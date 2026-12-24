# material:verlust_lohnabzug_1224 : verlorenes Material, vom Lohn einbehalten

**Clé** : `read_from["material:verlust_lohnabzug_1224"] = "an"`, avec `fuhrpark:bussgeld_abzug` et `material:verlust_nachtraeglich` (déjà allumées). Absente ou « aus » : l'écran d'hier, aucune question au serveur.

**Pour la ligne de la Statistik** : elle demande aussi `statistik:kosten_voll_1224`. Sans cette clé, la proposition et la confirmation marchent, mais la ligne « Verlorenes Material mit Lohnabzug » ne se montre pas.

**Migration** : `20261224011300_material_lohnabzug_1224.sql` (avec inverse), à poser AVANT d'allumer la clé.

**Écrans** : Material, feuille « Verlust melden » : sous le formulaire, les pertes déjà enregistrées et « Lohnabzug vorschlagen » (Mitarbeiter, montant, motif). Lohn, Abzüge : la liste du Fuhrpark s'appelle alors « ABZÜGE AUS FUHRPARK UND MATERIAL » ; « Bestätigen » ou « Ablehnen ». Statistik, Kosten : une ligne « Verlorenes Material mit Lohnabzug : brutto, vom Lohn einbehalten, netto ».

**Règles** : comme le Bußgeld. Rien n'est retenu sans le clic du Lohn. Une proposition par perte ; après un refus, on peut proposer de nouveau. Pas plus que la valeur du Material. Une perte annulée emporte sa proposition. Le Mitarbeiter est informé à chaque étape.

**Droits** : aucun ne change. Le serveur garde la proposition (une personne, un montant) dans une table fermée, lue seulement par la Materialwirtschaft, la Geschäftsführung, l'Administrator et le Lohn. Les autres profils qui écrivent aussi le Material (Einsatzleitung, Teamleitung, Fuhrpark, Verwaltung) ne la voient pas. La Statistik reçoit la perte, le montant et le jour, jamais la personne.

**Rückweg** : « aus ». Ce que le Lohn a déjà confirmé reste dans sa paie.

**Empfehlung: an**

**Banc** : `src/modules/material/__tests__/verlust-lohnabzug-1224.test.jsx`, `scripts/material-lohnabzug-1224/server.pglite.mjs`.
