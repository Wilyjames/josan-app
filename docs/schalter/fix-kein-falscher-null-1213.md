# fix:kein_falscher_null_1213

**Clé** : `read_from["fix:kein_falscher_null_1213"] = "an"` (AUS par défaut). Lot N4, 13.12.2026, demandé par Z1 après
le rapport N2 (« faux zéros connus : Material-QR, Kraftstoff Leitstand »).

**Règle** : jamais un zéro inventé. Donnée absente (lecture tombée) ou pas encore chargée → l'écran le dit ;
donnée lue → le vrai chiffre.

**AN**
- **Material-QR** (`MaterialVerfolgung.jsx`, vue `matverfolgung` et onglet QR du module Material) : si l'inventaire n'est
  pas lu (`mat.gelesen === false`, `mat.fehler`, ou Lesefehler-Stand de `MATERIAL_KEY` sans inventaire), l'en-tête dit
  « Inventar nicht gelesen » (ou « Wird geladen … »), l'anneau « — », et le corps entier (tuiles, Material je Baustelle,
  Echtzeit, Rückgaben offen, onglets) est remplacé par un seul état : « Material-Inventar nicht gelesen » + « Erneut laden »
  (ou « Wird geladen … »). Plus de « 0 Artikelarten draußen », « 0 Stück », « Alles zurück im Lager ». Dans l'onglet du
  module Material, « Erneut laden » reste celui de l'en-tête Material (un seul bouton).
- **Kraftstoff-Leitstand** (`KraftstoffLeitstand.jsx`) : si les anfragen ne sont pas lues (`lt.gelesen === false`),
  l'en-tête dit « Kraftstoff-Anfragen nicht gelesen » (ou « Wird geladen … ») au lieu de « — », « Neu von Mitarbeitern (0) »
  n'est plus calculé, et tous les onglets qui comptent des anfragen sont remplacés par un seul état
  « Kraftstoff-Anfragen nicht gelesen » + « Erneut laden » (ou « Wird geladen … »). L'onglet Einstellungen reste ouvrable.
- Rien n'est écrit, aucune lecture en plus, aucun calcul changé. Rien de la paie.

**AUS** : les deux écrans rendent à l'octet ce qu'ils rendaient hier.

**Code** : `src/lib/keinFalscherNull.js` (lecteur de la clé), `src/components/NichtGelesenZustand.jsx` (l'état),
`src/modules/material/components/MaterialVerfolgung.jsx`, `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx`
(nombre de lignes inchangé dans les deux).

**Banc** : `src/__tests__/n4-modules-1213/c-kein-falscher-null.test.jsx` (AN lu / non lu / en cours, AUS = hier).

**Retour** : `read_from` sans la clé. Aucune migration.
