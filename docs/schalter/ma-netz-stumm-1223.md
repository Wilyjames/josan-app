# ma:netz_stumm_1223 — le réseau est annoncé, mais rien ne passe : l'écran le dit (MA-TELEFON, 23.12.2026)

**Clé** : `read_from["ma:netz_stumm_1223"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture nouvelle.
Module : `src/lib/netzStumm1223.js`.
**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → l'app d'hier.

## Le défaut

Tunnel, chantier au bord de la couverture : le téléphone se croit en ligne, mais rien ne passe. La saisie est gardée dans le téléphone, mais l'écran ne le disait pas : rien pendant 45 secondes mesurées, et le message écrit à la Disposition restait dans le champ.

## Clé AN, sur l'écran du Mitarbeiter seulement

- Une saisie qui attend le réseau depuis plus de 5 secondes se dit en haut : « Netz antwortet nicht. Deine Eingaben sind gespeichert und werden automatisch gesendet. » Aucun bouton. La ligne part quand la saisie est arrivée.
- Fil de la Disposition : après 4 secondes sans réponse, le champ se vide et la confirmation dit « gespeichert », pas « gesendet ».

## Ce que la clé ne change pas

L'envoi, la file, les conflits, le bureau. Si le serveur refuse le message plus tard, l'app le dit comme aujourd'hui ; le texte n'est alors plus dans le champ.

## 24.12 (A4) : « Unterwegs / Vor Ort / Feierabend » aussi
Ces trois gestes passent par un autre chemin que les saisies : réseau muet, le bouton restait là, sans un mot. Maintenant, après 4 secondes, le geste est gardé avec son heure (« wartet auf Netz »), la ligne du haut le dit, et il repart de lui-même toutes les 15 secondes. Vu à 390 : `src/modules/antraege/checkinStatus.js`.
Banc : `src/modules/antraege/__tests__/status-netz-stumm-1224.test.js`.

## 24.12 (Z3) : la même ligne au bureau
Mesuré (Lohnmonat, « abgerechnet », le serveur répond 503) : 45 secondes sans un mot. Sous la même clé, la ligne grise « Netz antwortet nicht. Deine Eingaben sind gespeichert und werden automatisch gesendet. » paraît maintenant aussi au bureau, après 5 secondes, sans bouton, et part quand la saisie est arrivée. Les cloches, la trace et la présence, qui partent seules, ne la lèvent pas.
