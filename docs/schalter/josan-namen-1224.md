# Interrupteur `josan:namen_1224` : Josan retrouve un nom mal écrit ou mal entendu

**Position par défaut : AUS.** Clé CLIENT seule (aucune migration). Seul le texte `"an"` allume.

## Pour le Chef
On écrit ou on dit « Miller », « Schwarz mann » ou « Bus fünf » : Josan comprend Max Müller, Karl Schwarzmann et Bus 5, et l'écrit dans la question. S'il y a plusieurs noms possibles, il les montre et on touche le bon.

## Ce qui est compris
- Personnes, Baustellen, Kunden, Fahrzeuge (nom et Kennzeichen), Unterkünfte : les noms que l'app a déjà lus pour cette personne, rien d'autre.
- Umlaute (« Mueller », « Muller »), ß et ss, lettres doublées, une lettre fausse, oubliée ou inversée, un nom qui se dit pareil (« Mayer » et « Meier », « Jilmas » et « Yılmaz »).
- Prénom seul, nom de famille seul, « Müller Max », nom coupé en deux ou collé, nombres dits en mots (« B NH zwölf vierunddreißig », « M A J O fünf eins zwei »), « Hauptbahnhof » pour « Hbf ».
- Nom rendu en morceaux par la voix : « arvid brach fällt » devient Arvid Brachfeld (un morceau est sûr et n'appartient qu'à une personne). Sans morceau sûr (« als attest man »), rien n'est choisi : le nom est proposé, à toucher. « Max Wagner » ne devient jamais « Max Müller » : après un prénom, un nom de famille courant écrit avec une majuscule est quelqu’un d’autre, même si l’app emploie aussi le mot (Koch, Wagner, Muster). Un mot propre à l’app (« Lager ») n’est pas reconnu comme nom de famille.
- Noms polonais, roumains et turcs tels qu'une dictée allemande les écrit : « Tschelik » (Çelik), « Schimanski » (Szymański), « Tschobanu » (Ciobanu).
- Mesuré sur 48 noms inventés que la fonction n'avait jamais vus : 44 justes, 1 mal écrit (réparé depuis), 3 pas reconnus.

## Règle
| Cas | Josan |
|---|---|
| un seul nom possible | prend ce nom ; la phrase montrée porte le nom entier, avant tout « Ja » |
| plusieurs noms possibles | demande : les noms sont à toucher |
| un ordre avec un nom porté par plusieurs personnes | demande laquelle avant de préparer |
| un autre nom juste à côté (« Jonas Weber », la maison n'a que « Paul Weber ») | ne change rien : c'est une autre personne |

- Un jour, un mois, « diese Woche », un nombre, un mot de tous les jours ou du métier n'est jamais corrigé en nom.
- Le texte après « : » ou entre guillemets (un message, une Aufgabe) n'est jamais corrigé.
- App du Mitarbeiter : rien ne change, Josan n'y lit aucun nom.
- Un profil ne reçoit que les noms de ce que son menu montre déjà : Wochenplan (personnes, Baustellen, Kunden), Fuhrpark ou Fahrten (Fahrzeuge), Unterkünfte. Une personne effacée n'est jamais proposée. Rien ne sort de l'appareil.

## Limite
Un nom de famille qui est aussi un mot de tous les jours (Koch, Klein, Winter) n'est compris que bien écrit, à la place d'une personne (« Hat Koch Urlaub? »), ou avec le prénom.

## Banc
`src/lib/assistent/__tests__/namen-1224.test.js`, `src/lib/assistent/__tests__/namen-diktat-1224.test.js`, `src/lib/assistent/__tests__/namen-stimme-1224.test.js`, `src/modules/assistent/__tests__/namen-davor-1224.test.js`.

## Revenir
Retirer la clé.
