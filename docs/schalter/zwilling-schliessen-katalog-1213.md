# zwilling:schliessen_katalog_1213

**Clé** : `read_from["zwilling:schliessen_katalog_1213"] = "an"` (AUS par défaut). Ne vaut qu'avec
`zwilling:katalog_verteilung_1213` (étape 1) allumée.

**Pourquoi** (Z1, 13.12 ; réponse M3 point 7) : le catalogue adresse une étape d'Ablauf à des profils qui ne la portent pas
(« Zur Kenntnis » dans Mein Zwilling). Sans le droit de la fermer, la personne reçoit ce qu'elle ne peut pas finir. Peut
« Erledigt » = le porteur actuel (règle d'hier, inchangée) OU un profil que la ligne du catalogue du modèle d'Ablauf nomme
OU la Vertretung du jour de ce profil.

**Serveur** (`20261213100000_zwilling_schliessen.sql`, additif : une fonction neuve, aucune réécrite) :
`zwilling_darf_schliessen(kette, nr)` → `{ darf, via: katalog|vertretung, profil }` ou `{ darf: false, grund }`. Les étapes
de classe **paie** ou **geld** (`netz_schutz_klassen`, empreinte vivante) ne se ferment jamais par le catalogue. Clé AUS
(ou clé de l'étape 1 AUS) : 55000. Hors bureau : 42501.

**Client, AN**
- `ablaufRepository.weitergeben` : refus « nicht_dein_schritt » → on demande au serveur ; s'il dit oui,
  `weitergabePruefen(…, katalogDarf: true)` laisse passer (chaîne abandonnée, étape inconnue : toujours refusées).
- Mein Zwilling (Fokus) : l'étape du catalogue montre « Erledigt » (même geste que les étapes portées) au lieu de
  « Zur Kenntnis ».

**AUS** : à l'octet comme avant (aucun appel, `katalogDarf` jamais passé, « Zur Kenntnis »).

**Bancs** : `src/modules/zwillingRegler/__tests__/schliessen-katalog-1213.test.jsx`, `…-pglite.test.js`.

**Retour** : `read_from` sans la clé ; inverse serveur (ferme la porte, n'efface rien) :
`supabase/rollback/20261213100000_zwilling_schliessen_inverse.sql`.
