# Schalter `zwilling:objekt_unterkunft_1213` (AUS par défaut)

Z1-HF4, 13.12.2026 — audit A, ligne 189 (« journal relié aux objets : … logement ») du TABLEAU-FINAL-CONCEPT-1213.

- **AUS** : rien ne change ; `leerstandKonstate` rend `null`, aucun appel ne part.
- **AN** (avec `zwilling:zustand_1213` et `zwilling:alle_sinne_1213`) : l'UnterkunftWaechter publie dans la file unique un
  fait par maison louée **vide ou sous-occupée** (la règle `verschwendung` du module, seule juge du Leerstand), relié à
  l'objet `unterkunft` par une référence hachée de l'id de la maison. Titulaires : Verwaltung, Unterkunft (ligne du
  catalogue `1e559adf53`). Aucun montant, aucun coût, aucun nom de personne ne part.
- Fichiers : `src/modules/zwillingZustand/assistenten.js` (`leerstandKonstate`), `UnterkunftWaechter.jsx` (une ligne
  existante prolongée, nombre de lignes inchangé). Aucune migration : le serveur accepte déjà `objekt_art = 'unterkunft'`
  (`20261213050000`).
- Banc : `src/modules/zwillingZustand/__tests__/objekt-unterkunft-1213.test.js`.
- Limite nommée : le matériel reste sans objet (`objekt_art` null) — le concept (ch. 7, raccordement 1) ne compte pas
  l'article parmi les objets et le serveur n'a pas cette sorte ; rien n'est inventé.
