# Preuve A.rel-paie : lohn-droits @ c3af610d6 (L-D1..D6, L-D8, L-D9 ; 7 migrations 152500-153100), première relecture du 07.11.2026

Verdict : À REPRENDRE (2 Majeurs, SQL de droits et paie) ; L-D1, L-D2, L-D3, L-D8 et L-D9 sont jugés bons.

## Bancs du lot
- Les 8 fichiers .test.js du delta sur la tête c3af610d6 : EXIT=0 (101/101), TZ=Europe/Berlin.

## Majeur L-D45-T : changer le `typ` fait sortir un Vorschuss ACCORDÉ de la garde
`app_state_vorschuss_garde` ne regarde que les entrées dont le `typ` NOUVEAU est « vorschuss » ; le contrôle final « ne sort pas de la liste » ne regarde que l'id.
Une Dispo sans droit Lohn passe `typ: vorschuss → sonstiges` sur un Vorschuss genehmigt : l'écriture passe ({"ok":true}).
Le Vorschuss quitte la liste des retenues (le Lohn ne le retient plus).
Banc : src/__tests__/rel-paie/rel-ld45-vorschuss-ma-pglite.test.js → EXIT=1 (1 rouge sur 3).
Le MA est déjà refusé pour le montant et pour le typ (autres gardes) : ces 2 cas sont verts.
Correction : une entrée est un Vorschuss si l'ANCIENNE ou la nouvelle porte typ=vorschuss ; changer le typ d'un ancien Vorschuss (au moins s'il est genehmigt/abgezogen) exige antraege.vorschuss_entscheiden.

## Majeur L-D6-R : sur un mois clos, une retenue confirmée se RETIRE ou s'ANNULE par REST
La garde ne juge que les entrées nouvelles et le changement de mois, de montant ou de MA ; le retrait et le statut restent libres.
Banc : src/__tests__/rel-paie/rel-ld6-mois-clos-retrait-pglite.test.js → EXIT=1, 3 rouges sur 4 :
- kraftstoff retire la retenue confirmée d'octobre (clos) : passe ;
- kraftstoff passe la retenue en « storniert » : passe ;
- lohn passe la retenue en « storniert » : passe.
Le client refuse (`monatsTor` dans lohnabzugStornieren), le serveur non. C'est le constat L-D6 (« s'écrit par REST sur un mois de paie clos »), à moitié fermé.
Correction : sur un mois clos, refuser le retrait d'une entrée et tout passage vers ou depuis « storniert » ; garder la transition que la clôture écrit elle-même.
Mineur : `lohnmonat_geschlossen` ne suit pas le préfixe demo: (une écriture demo:state:fuelreq lit la clôture réelle).

## Jugés bons
- L-D1 / L-D8 : les specs couvrent tous les champs en € par personne écrits par abschluss/logic.js:320 et buero.js:1025 (brutto, abzuege, auszahlung, azkEinbehalten, ausgleich ; Büro : betrag, brutto, ausgleich ; `fix` est un booléen).
  Aucune clé commune avec les 7 specs « ma » de droits-fuites : le remplacement de la spec n'efface rien.
- L-D2 : monatsabschluesse est un MIROIR de state:monatsabschluss (kvLeseQuellen.js:132) ; la valeur entière reste dans le KV.
  CONDITION DE POSE (A) : avant la reprise (UPDATE des lignes), compter en lecture seule que chaque mois clos de la table a son entrée KV avec jeMitarbeiter (aucune perte de la seule copie).
- L-D3 : la Gutschrift MA n'est admise que comme rebooking exact d'un Nachreichen (Beleg eingereicht, fichier en plus, delta recalculé, transaction au même MA).
- L-D9 : copie mot pour mot de la D-2 de B.doku (20261107115000), plus la seule clause « ancienne forme » (diff vérifié).
  CONDITION DE POSE (A) : 115000 posée AVANT 153100, sinon 115000, posée après, efface L-D9.
- droits-fuites ce17d6730 : aucune de ses fonctions n'est redéfinie ici.
