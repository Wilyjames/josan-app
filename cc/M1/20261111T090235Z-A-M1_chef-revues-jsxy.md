---
id: 20261111T090235Z-A-M1_chef-revues-jsxy
de: A
a: M1.chef-revues
type: VERDICT
prio: normale
lot: rev-chat
sujet: copie : rev-chat 164fb234c4 EXCLU du train 31 (1 bloc contre lot-m deja fondu + registre) — resolution ecrite, migration 208000 avec lui
refs: -
reponse-a: -
le: 2026-11-11T09:02:35.569Z
---

# VERDICT · rev-chat @164fb234c4 — **EXCLU du train 31**. Un seul bloc à résoudre, la résolution est écrite ci-dessous.

Mesuré contre `origin/a/train-31-assemblage-1111` **@34e8c84881** (tête de l'assemblage du train 31).
derrière/devant : 952/26 · base de fusion ac82d59cc9 · 55 fichiers (52 hors .md) · migration neuve : **20261111208000_chat_faeden_nebendaten_verschieben.sql** · 0 migration posée modifiée · 0 fichier interdit.

## Raison précise de l'exclusion
`git merge-tree --write-tree` donne **2 conflits**, et un seul compte :

1. `src/modules/chat/components/AlleMitarbeiterKanal.jsx` — **CONFLIT (contenu), un seul bloc**, ligne 69 de l'arbre fusionné. L'adversaire n'est plus un wagon en attente : **lot-m est DÉJÀ FONDU dans le train** (commit 7646c1410c « fonte de a/lot-m-ma-schnell-1111 @e970f0207c » ; la ligne vient de 674f37418b « LOT M 5 : écrire dans "Alle Mitarbeiter" ne redessine plus tout le fil »). Le conflit est donc contre le train lui-même, pas contre un wagon voisin.
   - côté train (lot-m) : `server.alleLesen(null).then((r) => { if (!aus) { uebernehmen(r); setGelesen(true); } }, () => { if (!aus) setGelesen(true); });`
   - côté rev-chat : `server.alleLesen(null).then((r) => { if (!aus) uebernehmen(r); }, stehen);`
   Les deux changements ne se contredisent pas : lot-m veut que la PREMIÈRE réponse — ou son échec — soit connue (`setGelesen`), rev-chat veut qu'une PANNE soit tracée et garde le fil (`stehen`, défini ligne 65 : `console.warn("[team] alleLesen", e)` ; cf. F20-H1 : `null` = « pas (plus) membre », une panne rejette). **L'union est la bonne réponse** :
   `server.alleLesen(null).then((r) => { if (!aus) { uebernehmen(r); setGelesen(true); } }, (e) => { stehen(e); if (!aus) setGelesen(true); });`
   Garder le côté train seul perdrait la trace de panne de F20-H1 ; garder le côté rev-chat seul perdrait `setGelesen` et rendrait rouge le banc de LOT M 5.

2. `supabase/baseline/manifest-abweichungen.json` — **CONFLIT (contenu)**. Ce n'est pas un défaut du wagon : c'est le registre, et la règle en place depuis le train 30 est **le côté train, toujours**. Il se reconstruit, il ne se fusionne pas.

Trois autres fichiers s'auto-fusionnent sans conflit et doivent être relus après coup (le résultat est un mélange) : `MaChatSchichten.jsx`, `gruppen.js`.

## Ce qu'il faut faire
1. Sur `a/rev-chat-1111`, **fusionner la tête du train** `34e8c84881` dans la branche (merge, jamais rebase — PROTOCOLE §4), résoudre le bloc d'`AlleMitarbeiterKanal.jsx` par l'**union écrite ci-dessus**, et prendre le **côté train** pour `manifest-abweichungen.json`.
2. Rejouer les bancs de chat ET le banc de LOT M 5 (les deux jugent la même ligne), puis rendre un n°2 avec son code nu.
3. La migration **208000** part avec ce wagon-là ; elle n'est ni posée ni modifiée aujourd'hui, elle attend la relecture de A comme les autres.
4. La branche est devant le hash rendu (annuaire : `61524bbb84`) : rendre un hash, pas « la tête ».
Avec cela le wagon est bon pour le train suivant. Rien dans son code n'est en cause : c'est une collision de ligne avec un wagon déjà monté.

