# ma:entwurf_bleibt_1224 — l'app se ferme au milieu d'une saisie, le brouillon revient (MA-TELEFON, 24.12.2026)

**Clé** : `read_from["ma:entwurf_bleibt_1224"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration, aucune écriture au serveur.
Module : `src/lib/entwurfTelefon.js`.
**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → l'app d'hier ; plus rien n'est écrit sur l'appareil ni relu.

## Le défaut

Le téléphone ferme une app en arrière-plan sans prévenir : un appel, l'appareil photo, la mémoire. Le texte commencé dans une feuille était perdu.

## Clé AN, sur l'écran du Mitarbeiter seulement

- Le texte et les dates d'une feuille commencée se gardent sur le téléphone. La même feuille rouverte : ils sont là, et une ligne le dit.
- Envoyée ou fermée exprès : le brouillon s'efface.
- Un seul compte par appareil : un autre compte s'annonce, le brouillon ne se lit plus et la première saisie le remplace. Après trois jours, il ne se lit plus.

## Ce que la clé ne garde pas

Un mot de passe, une recherche, une photo (à choisir de nouveau), un choix fait dans une liste, et le Team-Chat, qui a son propre brouillon (`maTeamB1/teamEntwurf.js`, le temps de l'onglet).
