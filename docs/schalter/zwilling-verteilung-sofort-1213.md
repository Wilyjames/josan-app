# Schalter `zwilling:verteilung_sofort_1213` (AUS par défaut)

Z1-HF4, 13.12.2026 — contre-audit Mission Z1, ligne 185 (« écran de réglage : effet immédiat »).

- **AUS** : rien ne change. Le poste qui règle relit tout de suite (hier déjà) ; les autres postes relisent le catalogue
  toutes les 5 minutes et au retour sur l'onglet. `zwilling_verteilung_stempel()` rend `null`.
- **AN** (avec `zwilling:katalog_verteilung_1213`) : chaque poste lit toutes les 30 s un tampon court (16 hex) qui change
  à chaque réglage d'une ligne du catalogue, d'une Vertretung ou d'un Träger (journaux `zwilling_katalog_verlauf`,
  `zwilling_profil_traeger_verlauf`) ; le catalogue n'est relu que si le tampon a changé. Le tampon ne porte ni profil,
  ni compte, ni contenu ; bureau seulement.
- Migration `20261213691000_zwilling_verteilung_sofort.sql` (inverse dans `supabase/rollback/`), `laden.js`
  (`stempelPruefen`, un intervalle de plus sous la clé).
- Bancs : `verteilung-sofort-1213-pglite.test.js` (arbre entier), `verteilung-sofort-1213.test.js`.
- Choix : un tampon interrogé plutôt qu'un abonnement temps réel — l'abonnement demanderait d'ajouter les tables à la
  publication temps réel (réglage de l'instance), hors de ce que ce correctif peut poser.
