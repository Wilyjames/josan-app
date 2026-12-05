# ADAC speichern 1205 — la date ADAC d'un véhicule (Fuhrpark)

Branche m9/adac-speichern-1205 @afd5b1e51c (base 92fc1205c6). Clés de PROD (+ ln:mail_ms_1203), seul kopf présent : celui de
la Zentrale Fuhrpark (ui:zentrale_kopf, « an » en prod) — aucun autre ModulKopf. 390 et 1280, clair et sombre.
Scène : src/modules/fuhrpark/__tests__/browser/fahrzeug-adac.html (le vrai FuhrparkBereich, vue fzliste).
Geste : ✎ Bearbeiten → « Hat ADAC-Schutz » → ADAC-Nr. → « ADAC gültig bis » → Fahrzeug speichern.

| Point | Avant | Après |
|---|---|---|
| Écran → KV (state:fuhrpark : adac, adacNummer, adacBis) | déjà juste (banc vert sur la base) | inchangé, prouvé dans les 4 contextes |
| Ligne `fahrzeuge` du double écrivain (`tSpeichern`) | ni adac, ni adac_nummer, ni adac_bis | les trois, lus comme le miroir (booléen strict, AAAA-MM-JJ) |
| Miroir PGlite kvs_fuhrpark → fahrzeuge.adac_bis | déjà juste | prouvé depuis le KV du formulaire |
| Type du véhicule (Auto/Bus) dans le formulaire | le type choisi peint comme l'autre (règle Fuhrpark écrasait .fp-typ-on) | choisi visible (jetons --rf-fp-offen / --akzent) + aria-pressed |

Fichiers « formulaire » = formulaire rempli avant l'envoi ; « karte » = la carte après l'enregistrement (puce 🛟 ADAC).
Bancs src/__tests__/m9-adac-speichern-1205 : 7 rouges sur la base, 23/23 après (UTC et Berlin).

Constat pour M3 : en prod l'écran écrit bien l'ADAC dans le KV. 21 véhicules sans adacBis veut donc dire qu'aucune date
n'a été saisie. Ce n'est pas une perte. La clé adac_frist parlera dès la première saisie, si le miroir fuhrpark est « an ».
