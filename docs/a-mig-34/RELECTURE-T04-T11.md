# T04 20261112418410 et T11 20261112418440 (M1.ba-12, texte reçu par le bus …avsv, pas encore poussé) — A.mig, 12.11.2026

Base PG16 : prod 33a + FILE-34 (q34d). Pose des deux, rejeu ×2 : rc 0, rejeu diff 0.

## 418410 T04 Kraftstoff MA nachträglich : OUI
- Seule la règle MA state:fuelreq.teile.anfragen change, en forme « schalter » (kraftstoff:ma_nachtraeglich) :
  - `aus` est ÉGALE, octet pour octet, à la partie anfragen d'avant (md5 vérifié) ;
  - le reste de la ligne est identique (md5 vérifié).
- La forme « oder » existe dans app_state_ma_pruefen ; « schalter » est posée en prod par 429305, et le fichier l'exige.
- EIN : trois gestes du MA sur SES demandes non traitées (corriger, retirer → abgelehnt sans ablehnungsgrund, signaler un Beleg perdu). Ni kein_neu ni kein_weg ne sont relâchés, et aucun argent ne bouge.
- À régler par d'autres avant le montage : le banc 429305 de M2 (①②) rougit ; M1.ba-12 a demandé à M2 un retrait OHNE_T04.

## 418440 T11 chat après la fin : OUI
- Pose : 1 fonction (DEFINER, search_path '', exécutable par personne), le déclencheur trg_15c sur chat:konv:% et sa sonde jumelle.
- AUS : `return new` après la seule lecture de l'interrupteur (une lecture d'app_config par écriture de chat : un coût, pas un droit).
- EIN : session MA seulement. Seul un message NEUF dans un fil daté échu depuis plus de N jours (défaut 30) est refusé. Quittances, réactions et archive ne sont pas jugées.
- À régler avant le montage : le registre des déclencheurs d'app_state passe de 77 à 78 (acte demandé à A.chef-train).

Les bancs de l'auteur (8/8 et 6/6) n'ont pas été rejoués ici : les branches ne sont pas poussées.
