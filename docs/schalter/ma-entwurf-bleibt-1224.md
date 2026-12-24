# ma:entwurf_bleibt_1224 — l'app se ferme au milieu d'une saisie, le brouillon revient (MA-TELEFON, 24.12.2026)

**Clé** : `read_from["ma:entwurf_bleibt_1224"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture au serveur.
Modules : `src/lib/entwurfTelefon.js`, `src/lib/entwurfFoto.js` (photos : IndexedDB `josan-entwurf`, sur le téléphone).
**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → l'app d'hier ; plus rien n'est écrit sur l'appareil ni relu.

## Le défaut

Le téléphone ferme une app en arrière-plan sans prévenir : un appel, l'appareil photo, la mémoire. Le texte commencé dans une feuille était perdu.

## Clé AN, sur l'écran du Mitarbeiter seulement

- Le texte et les dates d'une feuille commencée se gardent sur le téléphone. La même feuille rouverte : ils sont là, et une ligne le dit.
- La photo, un choix fait dans une liste et un Ja / Nein reviennent aussi (au plus 12 photos ou 40 Mo par champ). Une photo que le téléphone n'a plus : la ligne demande de la choisir de nouveau.
- Rien ne part tout seul : la photo de profil, un Nachweis à compléter et les photos d'une discussion, envoyés dès le choix, ne sont pas gardés.
- Envoyée ou fermée exprès : le brouillon et ses photos s'effacent. Une photo retirée à la main ne revient pas.
- Un seul compte par appareil : un autre compte se connecte, tout s'efface aussitôt. Après trois jours, le texte et les photos s'effacent aussi.
- « Abmelden » : le texte et les photos quittent l'appareil, avec les autres copies du compte. Une session qui tombe seule n'efface rien.

## Ce que la clé ne garde pas

Un mot de passe, une recherche, la case « Verlust verstanden » (à cocher soi-même), et le Team-Chat, qui a son propre brouillon (`maTeamB1/teamEntwurf.js`, le temps de l'onglet).
