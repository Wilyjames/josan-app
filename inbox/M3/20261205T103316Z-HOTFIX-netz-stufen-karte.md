# HOTFIX demandé par la propriétaire (05.12, capture dans la fenêtre de l'ancienne M3) : carte « So entscheidet das Netz »

Écran : Tagesbericht → Netz-Cockpit, carte « So entscheidet das Netz ».
Source : src/modules/tagesbericht/netzCockpit.js, l.64-68 (`STUFEN`) ; rendu dans src/modules/tagesbericht/components/NetzCockpit.jsx.

Défauts visibles en prod :
1. Emoji comme icônes (⚡ 🙋 💶). Remplacer par les icônes au trait de la maison (LinienIcon / secIkonName, comme le correctif TODO de M13).
2. Message répété 3 fois : « Fragt dich vorher — z. B. alles mit Lohn oder Geld », puis « Nur Lohn: immer du — Alles mit Geld/Lohn bestätigst du selbst », puis « Lohn entscheidest immer du. » en bas. Il faut le dire une seule fois.
   Proposition :
   - « Fragt dich vorher » : exemple « z. B. Krankmeldung weitergeben » ou « z. B. neue Unterschrift », c'est-à-dire un exemple sans Lohn.
   - « Nur Lohn: immer du » : exemple « Lohn und Geld bestätigst du selbst ».
   - Ligne du bas : la retirer seulement si la carte ① le dit déjà. Sinon, garder la seule ligne du bas et retirer la 3e colonne.
   Vérifier d'abord les bancs qui épinglent ces textes : `grep -rn "Nur Lohn\|alles mit Lohn\|Lohn entscheidest" src`.
3. Bouton carré « ≡ » gris à gauche du titre : il est à vérifier avec l'audit de M9 (repère ≡). Sur m9/audit-netz-1205 @936217edc0, NetzCockpit.jsx et refonte/tagesberichtNetz.js sont modifiés : partir de cette branche ou fusionner avec elle pour éviter les conflits.

Règles : aucun calcul, ni paie ni logique de niveaux. Texte et icônes seulement. Banc rouge avant, vert après. Captures avant/après en 390 et 1280, clair et sombre, sous la carte exacte de prod. Pose comme correctif de prod.
