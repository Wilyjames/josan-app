# Interrupteur `material:transfer_grau_mit_grund` — « ⇄ Transferieren » grisé avec son motif (MT-08, R33)

14.11.2026, M1.ba-22, train 41. Client seul, aucune migration, aucun droit ne change.
Code : `src/modules/material/transferGrau.js`, `src/modules/material/components/MaterialVerfolgung.jsx`
(bouton de la carte « dehors » et « ⇄ » de la liste des positions ouvertes).
Banc : `src/modules/material/__tests__/mt08-transferieren-ausgegraut.test.jsx` (clé EIN/AUS, les deux boutons).

## Ce que fait l'interrupteur
- AUS (défaut) : l'écran d'aujourd'hui. Sans `schreiben.material`, le bouton n'est pas là.
- EIN (`"an"`) : le bouton reste visible, grisé, et son titre dit pourquoi :
  « Nur lesen — Transferieren braucht das Schreibrecht für Material. » Le clic ne part pas.
  C'est la façon de faire de la table des Einsätze : on ne fait pas disparaître un geste en silence.

Mesure d'origine (R33, 27.10.2026, Tagesbericht) : le bouton s'effaçait sans un mot ; le lecteur
ne savait ni qu'un transfert existe, ni ce qui lui manque.

## Pourquoi une clé pour si peu
Le banc `p014-teamleiter-qr-zentrale-schreibgesten` mesure l'ordre du propriétaire du 24.10
(le Teamleiter est en lecture seule sur Material) en vérifiant que le geste ne lui est PAS offert.
Sous AUS, cette mesure reste vraie ; la nouvelle façon de faire ne s'allume que sur décision.

## Contrôle avant d'allumer
- Contrôle visuel (règle du propriétaire du 13.11) : Material › Verfolgung, profil SANS
  `schreiben.material`, à 390 et 1440 px, en clair et en sombre — le bouton grisé ne doit ni déborder
  ni se lire comme un bouton actif.
- Vérifier avec le propriétaire que le Teamleiter DOIT voir ce bouton grisé : sous EIN il le verra.
