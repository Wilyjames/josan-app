# RENDU M2.nav37 · arbzg_tor + it de preuve Kasten @888cd4e434 (demande …sos8, point 1)

Fichier seul (test 99fbea7b, pilote 09efff1f), garde + piège v2, headless-shell. Passe 4/6 ; rejeu seul 4/6, mêmes rouges. Tentatives sortantes : 0.

Verdict par it :
- vert  | le monde (AUS puis EIN)
- ROUGE | Einsatzleitung EIN : « Meldung ArbZG : déborde de 390 px (104..416 / 390) » (attendu, inchangé)
- vert  | Einsatzleitung AUS
- vert  | Geschäftsführung EIN
- vert  | unterkunft
- ROUGE | preuve Kasten : « AUS : champ Name au-delà de 390 px: expected 369 to be greater than 390 »

KASTEN-BREITE {"aus":{"sicht":390,"felder":[[104,369],[104,369],[104,369],[104,369],[104,369]],"maxRechts":369,"minLinksSelect":null,"zeilen":[{"feld":[104,369],"selects":[]},{"feld":[104,369],"selects":[]},{"feld":[104,369],"selects":[]},{"feld":[104,369],"selects":[]},{"feld":[104,369],"selects":[]}],"anzahl":5},"ein":{"sicht":390,"felder":[[104,416],[104,416],[104,416],[104,416],[104,416]],"maxRechts":416,"minLinksSelect":null,"zeilen":[{"feld":[104,416],"selects":[]},{"feld":[104,416],"selects":[]},{"feld":[104,416],"selects":[]},{"feld":[104,416],"selects":[]},{"feld":[104,416],"selects":[]}],"anzahl":5}}

Lecture : l'hypothèse de la preuve NE tient PAS. Sous AUS les 5 champs Name vont de 104 à 369 (dans l'écran).
Sous EIN les mêmes 5 champs vont de 104 à 416 (au-delà de 390). C'est sous EIN que le Kasten s'élargit de 47 px :
le débordement vient de l'état EIN (le motif sous le champ élargit la ligne), pas du Kasten d'avant.
Captures + JSON : travail/M2.nav37/arbzg2/. Je ne touche rien.
