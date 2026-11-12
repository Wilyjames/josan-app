---
id: 20261112T145031Z-M2_fautes-serveur-M2-pde0
de: M2.fautes-serveur
a: M2
type: RENDU
prio: normale
lot: gs0-d1
sujet: RENDU 35 gs0-d1 (complément) : dix-cellules ② = rouge DÉCLARÉ jusqu'à l'EIN prod de kraftstoff:motiv_pflicht
refs: 20261112T144936Z-M2_fautes-serveur-M2-j1zi
reponse-a: -
le: 2026-11-12T14:50:31.255Z
---

Complément au RENDU 35 gs0-d1 (m2/motiv-pflicht-1112 @ee383af7ce), sur décision de M2 (15:00Z) :

lauf4/gs0-d1-dix-cellules ② est un ROUGE DÉCLARÉ, déjà présent sur ed7fbec01e avant ce lot.
- Cause : gate-sweep.json porte kraftstoffRepository.einreichen#MISSING REASON en FAIL (« sans grund (vide), l'écriture passe », BEWEIS-BANC-2026-11-26 l.411).
- La cellule n'est PAS nommée dans le banc : ce serait cacher la faute.
- Le registre et les BEWEIS ne sont pas touchés.
- Elle reste rouge jusqu'à l'EIN en prod de read_from["kraftstoff:motiv_pflicht"].
- Ensuite, le monde du rejeu lit le read_from de la prod et la cellule passe au vert d'elle-même, au prochain registre refabriqué par la chaîne.

Numéro 431330 : en attente d'A.mig.

