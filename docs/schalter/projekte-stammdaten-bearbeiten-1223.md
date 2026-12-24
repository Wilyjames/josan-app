# `projekte:stammdaten_bearbeiten_1223` : corriger les données de base d'un projet

**Clé** : `read_from["projekte:stammdaten_bearbeiten_1223"] = "an"`, AUS par défaut (absente). Client seulement, aucune migration.
**Empfehlung: an.**

**Profil** : qui a le droit d'écriture `projekte` (Administrator, Geschäftsführung, Statistiker, Projektmanager). Aucun droit neuf.

**Avant** : titre, Kunde, Projekt-Nr., A-Nummern, Share-ID et SAP-Nr. ne se saisissaient qu'à la création. Une faute de frappe dans la
Projekt-Nr. détachait les Schichten du projet ; il fallait le supprimer, avec ses Nachträge, et recommencer.

**AN** : bouton « Projektdaten bearbeiten » dans la fiche du projet. Seuls les champs changés partent, sur le projet relu (la correction
d'un collègue reste) ; un projet garde toujours un titre ou une Projekt-Nr. ; trace au Verlauf (`projekt_geaendert`).

**AUS / Rückweg** : aucun bouton. Les corrections déjà faites restent (elles sont au Verlauf).

**Banc** : `src/modules/projekte/__tests__/p1-projekte-1223.test.jsx`.

**24.12.2026, « Auftragssumme (netto) »** : le même formulaire porte ce champ, rangé dans `projekt.erloes` (la marge le lisait déjà, aucun
écran ne l'écrivait). Même droit `projekte` ; vu dans la fiche, à côté du budget. Sans lui, la marge se compte sur les Rechnungen du projet
au Rechnungsausgang et l'écran le dit ; une facture sans montant ou partagée avec un autre projet est nommée, pas comptée.
Banc : `src/modules/projekte/__tests__/auftragssumme-1224.test.jsx`.
