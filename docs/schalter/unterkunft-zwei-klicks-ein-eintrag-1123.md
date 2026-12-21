# Interrupteur `read_from["unterkunft:zwei_klicks_ein_eintrag_1123"]` — n°606 d3-20 (23.11.2026, M8.p9)

Code : `src/modules/unterkunft/zweiKlicks.js` (`belegungZwilling`, `zahlungZwilling`), appelé par `unterkunftRepository.belegen` et `unterkunftRepository.zahlungErfassen` (`src/modules/unterkunft/repository.js`, remplacements en ligne, 2699 lignes inchangées).
Banc : `src/__tests__/lauf4/d3-20-deux-clics-deux-lits-1123.test.js` (rouge sur T6 @bc5ec4aa54, vert avec le correctif).
Clé lue par le client seul ; aucune migration ; pas d'entrée dans ETAT-CIBLE.json.

## Ce que c'est
Les deux portes ne se gardaient que par `clientRequestId`. Sans clef, un second envoi strictement identique (double clic, réseau lent, appel sans écran) posait une seconde occupation (second loyer compté, collision de lit contre soi-même, avis « Bett doppelt belegt ») ou un second paiement de loyer.

## AUS (défaut : absente, "", "aus", toute autre valeur, carte illisible)
Comme avant, octet pour octet : seul `clientRequestId` garde ; deux envois identiques sans clef font deux entrées.

## AN (la seule valeur "an")
- Seulement quand l'appel ne porte PAS de `clientRequestId` (revue M3, 23.11) : une clef neuve est toujours un geste neuf — deux locataires d'une même maison, même mois, même montant, même jour, même note, avec deux clefs = deux loyers. Une clef déjà vue rend, comme avant, l'entrée de cette clef.
- `belegen` : une occupation déjà au magasin avec la même tête (maId, sinon nom), le même `von`, le même `bis` et le même lit est rendue (`doppelt: true`, faits de lecture recalculés comme pour un rejeu à clef). Rien n'est écrit, rien n'est tracé, personne ne sonne.
- `zahlungErfassen` : un paiement déjà au magasin avec le même mois, le même montant, le même jour d'encaissement (le jour du jour si vide) et la même note est rendu. Le mois clos refuse toujours d'abord.
- Une seule différence (autre personne, autre arrivée/départ, autre lit ; autre montant, jour ou note) = une entrée neuve. La règle 15 (conflit de lit signalé sans bloquer) est inchangée.

## Ce que la clé retire
Sous AN, deux paiements STRICTEMENT identiques (même mois, montant, jour et note) envoyés SANS clef ne peuvent plus être saisis : le second doit porter une note distincte. L'écran envoie une clef par geste : il n'est pas touché.

## Écran à contrôler (clé AN)
Unterkunft › Häuser : double clic sur « Zuordnen » ou sur « Zahlung erfassen » → une seule ligne.
