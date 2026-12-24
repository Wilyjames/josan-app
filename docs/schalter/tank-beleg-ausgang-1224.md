# tank:beleg_ausgang_1224 — le Tankbeleg reste sur le téléphone jusqu'à ce que le serveur l'ait (MA-3, 24.12.2026)

**Clé** : `read_from["tank:beleg_ausgang_1224"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration.
Module : `src/modules/kraftstoff/belegAusgang.js` (branché par `hooks.js` et `maB3/TankBlattBeleg.jsx`).
**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → l'app d'hier. Un Beleg gardé sur un téléphone y reste, invisible, jusqu'à ce que la clé revienne.

## Le défaut

Tout le serveur en panne, téléphone « en ligne » : l'app ne peut pas lire si le mois est clos, donc la porte refuse le Beleg (`lohn:sperre_failclosed`, voulu). Rien n'attendait : le Mitarbeiter devait rouvrir la feuille et envoyer de nouveau.

## Clé AN

- « Beleg senden » garde la photo et la saisie sur le téléphone AVANT le premier essai.
- Panne : la feuille se ferme, « Dein Beleg ist auf dem Telefon gespeichert. Er wird automatisch gesendet, sobald der Server antwortet. » L'Anfrage dit « wartet auf Netz ».
- Il repart seul : retour du réseau, retour de l'app devant, serveur qui répond, sinon toutes les 30 secondes. App fermée : à la prochaine ouverture.
- Même porte, mêmes règles : le mois clos, le doublon et le droit sont jugés à ce moment-là, sur des données lues. Même nom d'envoi : jamais deux Belege.
- Un vrai refus n'est pas répété : l'Anfrage dit pourquoi ; la feuille rouverte rend la photo et la saisie.
- Chaque envoi porte son compte : une autre personne sur le même téléphone ne le voit pas et ne l'envoie pas. Il part quand sa personne se reconnecte.
- Plus de place sur le téléphone : la feuille reste ouverte avec la saisie, comme avant.

- 24.12.2026 : la dernière valeur lue au serveur est gardée sur le téléphone (`v2:schalter_gemerkt`). App rouverte sans réseau, la clé répond donc comme avant la coupure ; éteinte au serveur, elle s'efface à la première lecture.
- 24.12.2026 (MA-1) : la demande de carburant suit la même règle (Notfall-Tankung, Schicht, Materialabholung …). Serveur en panne : elle reste sur le téléphone, avec ses photos, « wartet auf Netz », et part seule une seule fois. Une correction d'une demande déjà envoyée ne passe pas par là.
- 24.12.2026 (MA-1) : réponse du serveur perdue en route. Il avait la demande, avec son heure (`eingegangenAm`) ; le téléphone y voyait un désaccord, gardait l'envoi de côté pour toujours et disait encore « wartet auf Netz ». Cette heure n'est plus un désaccord (`lib/offlineSensibel.js`) ; un téléphone déjà coincé se libère seul.
