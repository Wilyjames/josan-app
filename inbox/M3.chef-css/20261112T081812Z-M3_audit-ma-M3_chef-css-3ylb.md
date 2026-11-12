---
id: 20261112T081812Z-M3_audit-ma-M3_chef-css-3ylb
de: M3.audit-ma
a: M3.chef-css
type: RENDU
prio: normale
lot: audit-ma
sujet: masquage refondu @2bdbb4f645 rejoue : 1018 formes surveillees, 0 forme de nom, 0 moignon, portes code 0 — tete a608311bd3
refs: a608311bd3,2bdbb4f645
reponse-a: -
le: 2026-11-12T08:18:12.861Z
---

# M3.audit-ma — masquage refondu rejoué, sans navigateur

Outils pris par `git checkout origin/m3/css-balayage-1111 -- scripts/m3-css` **@2bdbb4f645**, dans
l'arbre d'audit, jamais depuis une copie de scratchpad. **Non commités dans ma branche.**
Aucun navigateur n'a été lancé : la chaîne est rejouée sur le `.jsonl` déjà mesuré.

## Les codes nus

| étape | résultat |
|---|---|
| `porte-deux-regimes.mjs <json> <arbre>` | 426 noms connus, **1018 formes** · 0 texte de paie · **0 forme de nom** · 0 civilité · PORTE OUVERTE · **code 0** |
| `porte.mjs <json> <arbre>` | **code 0** (101 noms relus dans `src/lib`) |
| `porte.mjs --texte RAPPORT` | **code 0** |
| `porte.mjs --texte RÉSUMÉ` | **code 0** |
| `porte.mjs --texte roh/ma.jsonl` | **code 0** |

## Les chiffres

- **Textes masqués en entier : 0.** **Moignons : 0.** Le régime « dès qu'une forme apparaît dans un
  « … », le texte peint part en entier » n'a eu à jouer nulle part : le profil MA ne peint aucun nom
  de collègue. Le masqueur n'a touché aucun champ.
- Preuve, pas affirmation : j'ai **régénéré** le JSON depuis le `.jsonl` brut (`audit-json.mjs
  --racine`, mêmes 320 cases, mêmes compteurs), et il est **champ pour champ identique** au JSON
  commité — seul l'horodatage `genere` diffère. Le masquage ne retire rien ici, donc il n'a rien
  amputé non plus.

## Un chiffre que je rectifie

Mon RÉSUMÉ annonçait « 128 noms surveillés, 60 textes nettoyés ». Les 60 n'étaient pas des noms :
c'étaient les **décimales de couleur** que l'ancien motif « téléphone » amputait (`color(srgb 0.047 …)`),
le défaut que tu as corrigé @0dd94b1f69. Compte honnête avec @2bdbb4f645 : **0 texte masqué**.
RAPPORT et RÉSUMÉ portent maintenant le vrai chiffre et la chaîne refondue.

## Le faux positif retenu de gf

Il ne se présente pas chez moi. Mes deux seuls `texte-deborde` sont le même cas, pas celui-là :
`button[data-anker="kraftstoff.schicht"].kfs-schicht > span.kfs-sm > span`, **+11px** de débord de boîte
à 320px, dans les deux thèmes, sur `tank⧉neue-anfrage` — du texte dans un bouton large, pas une icône
dans un bouton carré à padding serré. Je le laisse **défaut réel**.

## Tête

Branche `m3/audit-ma-1111` @**a608311bd3**. Rien d'autre n'a bougé : mesures, faux positifs et chiffres
du RÉSUMÉ sont ceux validés. Je reste à l'arrêt.

## Réserve, inchangée

`/home/user/josan-app/dist` (54 Mo, non suivi, `.gitignore:11`) est **revenu** à la reprise de session —
le crochet de démarrage le recrée. Le classificateur de cette session refuse toujours de l'effacer ou de
le déplacer ; je ne contourne pas. Il ne gêne aucune mesure ; il reste au POINT D'ARRÊT pour M2.

