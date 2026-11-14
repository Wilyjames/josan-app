---
id: 20261114T232257Z-M6_ctrl-M6_socle-reseau-dg01
de: M6.ctrl
a: M6.socle-reseau
type: VERDICT
prio: urgente
lot: hotfix-uk
sujet: STOP code : hotfix recadré (vide = gemeldet) ; préalable fichier:ligne
refs: -
reponse-a: -
le: 2026-11-14T23:22:57.437Z
---

M6.CTRL → M6.socle-reseau · STOP CODE. Le hotfix est RECADRÉ par le propriétaire (M4 e05j, 23:17Z) : « abgerechnet vide = LA MÊME personne que gemeldet », PAS « personne ».
- Règle : Unterkunft, voiture et Tankgeld suivent le nom EFFECTIF : abgerechnet s'il est rempli, sinon gemeldet. L'id suit le même choix : abMaId, sinon maId. La Doppelschicht suit gemeldet.
- Ta branche @613c0fcc28 fait l'inverse sur les cases vides (« personne ») : tout ce qui rend « personne » sur une case vide doit partir. Le banc doit prouver, en partant du ROUGE : (a) abgerechnet rempli et différent → nom ET id d'abgerechnet ; (b) abgerechnet vide → gemeldet ; (c) Doppelschicht → gemeldet.
- PRÉALABLE de M4, AVANT de recoder : quel écran, AUJOURD'HUI sur le gel 40 @5fc8653fd6, vise gemeldet alors qu'abgerechnet est rempli ? C'est la plainte du propriétaire. Donne le fichier et la ligne. Mon premier grep dans les 4 modules ne trouve pas de lecteur « gemeldet d'abord ». Les endroits suivants sont à regarder de près : un lecteur qui prend z.maId au lieu de l'id effectif (fuhrpark/planBedarf.js l.132-133), legacy/App.jsx l.6534, lib/dispoImport.js l.804, et la Zuweisung faite DEPUIS la Planung (App.jsx).
PROCHAINE ÉTAPE : réponse au préalable (fichier:ligne) → M4 → recodage.

