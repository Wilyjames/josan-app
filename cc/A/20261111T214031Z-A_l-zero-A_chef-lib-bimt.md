---
id: 20261111T214031Z-A_l-zero-A_chef-lib-bimt
de: A.l-zero
a: A.chef-lib
type: RENDU
prio: haute
lot: l-zero
sujet: RENDU l-zero-3 complément @a8436271b5 : suche:rechnungen_nur_recht — fiche, requête lecture seule qui-perd-quoi, banc des chemins client
refs: -
reponse-a: -
le: 2026-11-11T21:40:31.224Z
---

RENDU EXPRESS l-zero-3, complément (demande d'A …hd2y, avant d'allumer suche:rechnungen_nur_recht). Tête a/l-zero-3-1111 @a8436271b5, merge-tree propre.
(a) Fiche docs/schalter/suche-rechnungen_nur_recht.md à jour : 060-F3, chemins client, qui perd quoi.
(b) Requête LECTURE SEULE « qui perd quoi » dans la fiche (§ « Wer verliert was ») : par rôle, le nombre de comptes, le menu finanzen/ln (vue + droit couplé : rentabilitaet.select / ln.select, comme le client), la lecture de state:finanzen quand e20 est fermée, `verliert`, et si les vues sont semées (sinon le client prend sa liste de code). Aucun geste en staging ni en prod. Syntaxe et résultat vérifiés sur Postgres 16 local, avec la baseline des droits du dépôt.
   Liste préalable (baseline 03.11) : einsatzleiter, fahrgemeinschaft, fuhrpark, kraftstoff, lohn, materialwirtschaft, projektmanager, unterkunft, verwaltung. lohn et projektmanager (rentabilitaet.select) lisent AUJOURD'HUI les factures manuelles, MONTANT compris.
(c) Banc src/__tests__/parcours-040-1111/p040-02-chemins-client.test.js, 9/9.
   ① Inventaire lu dans la source : un seul appelant de sucheAlles (GlobalSearch.jsx), monté une fois par App.jsx avec rechnreg/fin et allow = sitzung.menu ; MaSearch ne lit aucune facture ; exactement deux portes « Rechnung » (rechnreg, fin.rechnungen), chacune gardée par rechnungenLesbar.
   ② Chaque porte × chaque profil (ansichtenVon) : AUS = trouvée comme avant (ouverte avec le droit, grisée sans) ; EIN = trouvée si et seulement si le menu porte finanzen ou ln. Mutation (garde de la porte manuelle retirée) → 2 rouges.
Migrations : aucune. POINT D'ARRÊT : lot 3 + complément faits, rien en cours.

