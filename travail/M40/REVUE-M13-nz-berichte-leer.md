# Relecture M13 — NZ « Berichte : état vide » (m40/nz-berichte-leer-1205)

**SHA relu : 1703ec12af** (base : la prod 8de73ed3ef, contenue). 2 fichiers : PersonLeser.jsx (+10/−2) et un banc neuf berichte-leer-text-1205.

## Verdict : **NON** sur 1703ec12af. Une seule cause, simple à lever (ci-dessous). Le fond est bon.

## Ce qui est bon
- **Aucun droit promis.**
  - « Schreiben kann ihn nur die Person selbst » est vrai pour tous les rôles : `tagesbericht_tag_schreiben` (dernier corps, 20261126100000) n'écrit que pour `auth.uid()`. Aucune RPC n'écrit le rapport d'autrui ; il n'y a que le noircissement Datenschutz (clé tagesbericht:datenschutz = aus en prod), qui n'est pas une écriture.
  - « Rückmeldungen stehen unter dem Bericht » situe les Rückmeldungen sans promettre le droit d'y répondre ; le bouton reste piloté par `darf_schreiben` du serveur.
- **Les deux variantes.** Clé tagesbericht:dialog AN → texte `mitDialog` ; AUS → texte `grund`, sans Rückmeldungen ; sans tagesbericht:design, pas d'état vide (comme hier).
- Aucune requête neuve, aucune prop de rôle, aucun fichier intouchable.
- kontrollen --pruefen rc=0 ; aucun registre ne cite une ligne de PersonLeser ; pas de dictionnaire de traduction à tenir.
- **Rouge avant, vert après.** Sur 8de73ed3ef, le banc neuf est ROUGE sur ses 2 tests de texte (AN et AUS) ; sur 1703ec12af, il est vert 4/4.
- **Build factice** : 140 assets, 0 domaine réel dans dist/, distPruefen 0.

## La cause du NON : un banc voisin rouge, causé par le lot
- Banc : `src/modules/tagesbericht/__tests__/kompakt-aus-empreintes.test.jsx`, 2 tests rouges, en UTC ET en Berlin.
  - Seul sur 1703ec12af : 7 verts, 2 rouges. Seul sur la prod 8de73ed3ef : 9/9.
- Écart exact (mesuré avec KOMPAKT_EMPREINTE_AUFNEHMEN, hors dépôt) : l'écran **« team lesen »** seul, cartes **« saisie an »** et **« saisie an, kompakt aus »**. Les 10 autres écrans gardent l'empreinte de la base 08e40a60a5.
- C'est l'état vide de PersonLeser, donc exactement le changement de texte voulu.
- **À faire par NZ** : réépingler ces 2 empreintes « team lesen » dans kompakt-aus-empreintes (mode KOMPAKT_EMPREINTE_AUFNEHMEN du banc), commit séparé avec la justification (texte d'état vide, lot berichte-leer) ; rien d'autre ne bouge. Puis je relis le nouveau SHA (le diff du banc, puis 259 fichiers en UTC puis en Berlin).

## Bancs voisins (259 fichiers : tagesbericht/__tests__ et tout ce qui nomme PersonLeser), sur 1703ec12af
- UTC : 3676 verts, 1 skip, 1 fichier rouge (kompakt-aus-empreintes, ci-dessus).
- Berlin : 3676 verts, 1 skip, 1 fichier rouge (le même).

## Remarque non bloquante
- Le 4ᵉ test du banc neuf (« le composant ne lit aucun rôle ») passe aussi sur la base, par vacuité : sans `LEER_TEXT` dans la source, il découpe un bloc arbitraire. Il protège l'après, pas l'avant ; les deux tests de texte font la preuve rouge → vert.

---
## 05.12 ~16:15Z — relecture du correctif : **GO sur 24fcd6e6e5**
- Delta 1703ec12af..24fcd6e6e5 : un seul commit (M40-NZ, sans attribution), un seul fichier, `kompakt-aus-empreintes.test.jsx` (+5/−2) :
  - les 2 empreintes « team lesen » des cartes « saisie an » et « saisie an, kompakt aus » : fde05529fea2… → 32bfaa74502e… ;
  - 3 lignes de commentaire.
  - Aucune autre empreinte, aucune assertion retirée ou affaiblie, aucune borne touchée.
- 32bfaa74502e… = **ma mesure indépendante** sur 1703ec12af (KOMPAKT_EMPREINTE_AUFNEHMEN, hors dépôt), pour ces 2 cartes. Les 6 autres cartes gardent leur « team lesen » (091fe184…, 6307816…).
- Le message du commit donne l'ancien texte (« … erscheint hier, nur zum Lesen. ») et le nouveau (« … erscheint hier. Schreiben kann ihn nur die Person selbst. »), l'empreinte avant/après et la méthode.
- Rejoués seuls sur 24fcd6e6e5 : kompakt-aus-empreintes + berichte-leer-text-1205, 13/13 en UTC puis 13/13 en Berlin.
- Les 259 fichiers : NZ les annonce verts en UTC et en Berlin ; le code est inchangé depuis 1703ec12af, où seul ce banc était rouge.
- Le reste du verdict (texte, droits, AN/AUS, rouge → vert, build factice) tient : PersonLeser.jsx est inchangé depuis 1703ec12af.
