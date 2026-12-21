# sicherheit:krank_datum_1217

**Clé** : `read_from["sicherheit:krank_datum_1217"]` = "an" (AUS par défaut). Elle agit sur le serveur ; le client ne fait
que dire « Träger abwesend » quand la date manque.

**Profil** : Kein neuer Bildschirm: Server-Filter der Ablauf-Kontrolle — „abwesend“ nur für die Leitung (`chefin`, `master`), den Träger selbst und seine Vertretung, das Beginndatum für niemanden. Rechte enger.

**Rückweg** : clé AUS → `zwilling_ablauf_kontrolle()` rend la sortie du corps d'hier telle quelle, pour chaque appelant,
erreurs comprises (banc ②). Inverse SQL : `supabase/rollback/20261217410100_c14_krank_datum_inverse.sql`. Il retire le
filtre, et le corps renommé reprend son nom (à l'octet) et ses droits. Aucune table, aucune ligne.

**Ce que fait la clé** (C14 ②, DSGVO Art. 9 ; constat de l'audit 2 sur 110000, 080000, 120000 et 610000) : une absence
approuvée (arrêt maladie compris) ou une fenêtre du Tagesbericht rendait, à tout compte du bureau qui voit l'étape, la
cause « Träger abwesend » **avec sa date de début**. Sous la clé :
- la date de début (`am` de la cause « abwesend ») n'est rendue à **personne** ; le motif ne l'a jamais été ;
- « abwesend » n'est montré qu'à la **Leitung** (chefin, master), au **porteur** lui-même et au compte qui porte la
  **Vertretung** nommée. Les profils de l'appelant sont lus comme le corps les lit (`zwilling_verteil_profile`) : sous
  `fix:nur_hauptprofil_1213` AN, seul le profil principal compte ; AUS, l'union des profils (banc ⑥) ;
- tout autre compte qui voit l'étape ne reçoit ni l'absence, ni la Vertretung, ni le constat « ohne_vertretung » (qui
  n'existe que par l'absence). Ses autres constats restent intacts (Frist, étape d'avant, début de l'Ablauf).

**Comment** : le corps en vigueur (20261213610000) est renommé `zwilling_ablauf_kontrolle_c14roh()`, à l'octet et fermé à
tout client. `zwilling_ablauf_kontrolle()` l'appelle, puis filtre sa sortie. Le calcul ne change pas.

**Chemin vérifié** : il ne passe ni par `AbwesenheitenView.jsx`, ni par `woche.js`, ni par `lohn*`. Aucun fichier de paie
n'a été ouvert.

**Mode d'emploi** : appliquer `20261217410100`, puis allumer la clé.
Banc : `src/__tests__/c14-securite-1217/2-krank-datum-pglite.test.js`.
