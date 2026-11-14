# Interrupteur `material:fehlschlag_wache_nur_schreiber` — la veille des 14 jours n'écrit que chez qui peut écrire (MT-03, E2)

14.11.2026, M1.ba-22, train 41. Client seul, aucune migration.
Code : `src/modules/material/fehlschlagWache.js`, lu par le bloc 22 de
`src/modules/material/components/MaterialVerfolgung.jsx`.
Banc : `src/modules/material/__tests__/mt03-e2-veille-14-tage.test.js`.

## Ce que fait l'interrupteur
- AUS (défaut) : l'écran d'aujourd'hui. Quiconque ouvre QR-Verfolgung déclenche la veille ;
  une Übergabe sans réponse depuis 14 jours est verbuchée « fehlgeschlagen » au nom du « System ».
- EIN (`"an"`) : seul un rôle qui a le droit d'écrire le Material la déclenche. Un Teamleiter en
  lecture seule (ordre du propriétaire du 24.10) ouvre l'écran sans rien écrire.

Mesure d'origine (AUDIT 1111, E2) : l'effet n'avait aucune garde de droit. Le journal portait
l'écriture d'un lecteur sous le nom du « System ».

## Pourquoi une clé
Règle du propriétaire : aucun droit d'accès retiré sans interrupteur AUS. Ici on retire à un rôle
le pouvoir de déclencher une écriture — même si ce pouvoir n'aurait jamais dû lui revenir, il
s'enlève sur décision, pas à la pose.

## Avant d'allumer — ce qu'il faut vérifier
- La veille doit RESTER déclenchée par quelqu'un : si, sur un chantier, seuls des rôles en lecture
  ouvrent QR-Verfolgung, plus aucune Übergabe ne sera verbuchée automatiquement. À trancher avec le
  propriétaire : soit un rôle écrivain ouvre l'écran, soit la veille passe côté serveur.
- Contrôle visuel : aucun écran ne change (effet de fond). Rien à mesurer par nav37/nav37b.
