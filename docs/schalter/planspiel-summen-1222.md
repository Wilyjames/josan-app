# planspiel:summen_1222 — Planspiel: was ist schon bekannt, was fehlt? Teilsummen in Kraftstoff und Finanzen (Konzept V2, R54; C2-KONZEPT-RESTE P11, 22.12.2026)

**Clé** : `read_from["planspiel:summen_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration. Lue par `src/modules/planspiel1215/host/summenOrt1222.js`, branchée par `host/pied1221/summenOrt.js`.

**Profil** : Kraftstoff pour qui ouvre l'écran Kraftstoff ; Finanzen pour qui ouvre un écran de factures ou de recettes ET a le droit « Beträge sehen » (`sonder.v2_betraege_sehen`). Sans ce droit, rien n'est lu ni montré.

**Rückweg** : clé absente, illisible ou ≠ « an » → aucune section, le morceau n'est jamais chargé, aucune lecture de plus : comportement identique. Rien n'est écrit en base.

**Empfehlung: an** — avec `planspiel:innen_ansicht_1218`.

## Ce que fait la clé AN
En bas des lieux Kraftstoff et Finanzen, une somme par question (coût du carburant ; berechnet, bezahlt, offen) :
- le montant connu, les pièces avec un vrai 0 € et les montants qui manquent sont comptés séparément ;
- tant qu'un montant manque, le total se dit offen et montre le sous-total connu ; aucun montant connu → pas de chiffre ;
- « Zeigen, wo » liste les pièces sans montant, avec la date et la Baustelle ou le numéro de facture ;
- période au choix : ce mois, cette année, tout. Une pièce sans date se dit et compte dans « Alles ».

Lectures et calcul existants : le Leitstand Kraftstoff et le Rechnungsausgang des intérieurs, la règle « Beleg fehlt » du module, la somme de la V2 (`v2/l0/messung.js`).

## Limites
Une facture annulée ne compte pas. Aucun nom de personne n'est montré. Source non lue → « nicht gelesen », jamais 0 €.

## Standardwerte
Période de départ : ce mois. Aucune valeur à régler.

## Bancs
`src/modules/planspiel1215/host/__tests__/summen-ort-1222.test.jsx`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (aucun montant de paie lu).
