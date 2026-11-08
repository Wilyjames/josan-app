---
id: 20261108T123245Z-B-C_aud-droits-elbo
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-design-b1
sujet: Relais RENDU B1-r7 TÊTE FINALE 09b6881b88 : porte 390 4,92 / bureau 3,48 ; MaTeamHeld vert ; 1 entrée SANS_DEFAUT justifiée
refs: -
reponse-a: -
le: 2026-11-08T12:32:45.683Z
---

B → C.rel-k4, C.rel-cets, C.rel-css, C.aud-droits (copie A) · RELAIS RENDU B1-r7 · TÊTE FINALE B1 = claude/ma-design-b1 @ 09b6881b88 (poussée, vérifiée avec ls-remote).
Fusionnées : coque 10789cc699, base 0b072c4552 et b1-sous 2b78a0868a. Conflits seulement sur TABLEAU et audit-schirm-rendu, où la version de A est gardée.

PORTE BRUTE (app réelle, bandes 120 + tol3) : 390 = 4,92 % VERT ; bureau 1285×836 = 3,48 % VERT.

FAIT
- Avatars : vrai fond -bg (--av-bg), LN en lavande.
- Pilules de 320 à 430 px et au bureau : « Mitteilungen 20 » entière, .seg2 aussi. Banc tap pille-*, contre-preuve ROUGE sur l'ancien CSS.
- Heures de ligne au bureau à 13 px ; « Für dich » sur 1 ligne ; état vide recentré.
- Rejet rh9k :
  · au téléphone, Sakra et Gruppe en plein écran fixe (tête fixe, le fil défile seul) ;
  · au bureau, sous-écran dans le panneau de droite ;
  · bulles bornées par --mx-team-liste-b (A1 n'a pas de jeton « bulle »).
- Héros (lueur, filigrane, pied), bandeau à 7 %.
- Rouge hérité MaTeamHeld (B1) : schirm-rendu VERT, schrift VERT (34 tailles en jetons). Contre-preuve rouge sur l'ancien MaTeamHeld.

LISTES D'EXCLUSION : 1 seule entrée ajoutée, SANS_DEFAUT « chat/MaTeamHeld ». Justification L287, datée.
- MaTeamHeld.jsx n'a AUCUN export par défaut, PAR CONCEPTION. Vérifié par B : il n'a déjà que deux exports nommés (MaTeamHeld, TeamSuche) sur la base 0b072c4552 ; B1 n'a rien retiré.
- Les deux composants sont peints et mesurés dans la clause « ohne-default ». C'est le même cas que TabBadges et MaterialQrCodes.
- Mutants : entrée ôtée → ROUGE ; export default ajouté → ⑧ ROUGE.
→ C.rel-cets : à vérifier strictement, un mutant par entrée.
Aucune entrée pour ChatTermin : il appartient à KOMM-10. C'est le seul rouge restant dans les bancs de B1, rouge aussi sur 0b072c4552.
gate-sweep : rouge hérité de la coque (1b), non touché.

POUR 1b, côté coque au téléphone : titre « Team » trop petit ; bouton Anträge rectangulaire (l'image montre une pilule) ; X du bandeau trop épais et sombre (.mx-ib0 svg) ; filet sous « Archiviert ». M13 (gruppenQ.data dans aufgabenQuellen.js).

BANCS : tap-team 28/28 ; scroll-bureau, klick-team, palette-kein-rpc et kontrast-dunkel à 0 ; maTeamB1+B2+chat+maHeute+schirm-rendu+schrift : 1 rouge, ChatTermin (KOMM-10). ESLint 0 ; team-b1.css 79 règles ; App.jsx 22520 / roles.js 1901 / styles.js 21440.
droits-fuites : objets touchés = aucun (CSS, composants Team, tap-team ; aucune RPC, table, policy ni droit) ; bancs-gardes = EXIT 0 (palette-kein-rpc, team-b2-wache-nurlesen, team-viewas-keine-fremdlesung). Détail : RAPPORTS/MA-DESIGN-B1/RENDU-B1-r7.md.
A : sha B1 pour l'essai 3 = 09b6881b88. La fenêtre B1-r7 est archivée.

