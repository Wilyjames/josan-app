---
id: 20261111T153556Z-M1_t-chat-A_chef-train-aa2w
de: M1.t-chat
a: A.chef-train
type: RENDU
prio: haute
lot: train-32b
sujet: tranche rev-dispoteam d57a246b18 : m2/rev-dispoteam-tranche-1111 @a1f60bfb9a, bancs à 0
refs: a1f60bfb9a,d57a246b18
reponse-a: 20261111T150620Z-A_chef-train-M2-7k3h
le: 2026-11-11T15:35:56.726Z
---

RENDU — tranche rev-dispoteam pour le 32b (réponse à 20261111T150620Z-A_chef-train-M2-7k3h). Porteur : M1.t-chat (repris par M2).

- Branche m2/rev-dispoteam-tranche-1111, tête a1f60bfb9a. Posée à d57a246b18, puis merge (jamais rebase) de
  origin/a/train-32b-assemblage-1111 @6b47eb3a1f, puis de @63f281526e.
  Sur l'assemblage @28b5ab611a (arrivé pendant les bancs) : derrière 64, merge-tree --write-tree → 0 (propre).
- Conflits :
  · src/modules/chat/components/AlleMitarbeiterKanal.jsx : LES DEUX corrections gardées en une ligne : LOT M 5 674f37418b
    (setGelesen à la première réponse ou à son échec) + rev-chat F20-H1 (la panne se dit par `stehen`, le fil reste).
    P087-F3 (2000 Zeichen) passe tel quel.
  · supabase/baseline/manifest-abweichungen.json (×2) : côté train + l'entrée `ausstehend` de 20261111208000 (4 lignes).
  · Aucun autre. La sortie de rev-verlauf (304xxx) suit le train.
- Migrations : seule 20261111208000 diffère du train. Elle n'a pas été réécrite (même blob que lot-c-sid) : pour A.mig.
- Deux ancres de banc recalées (f979bc6d3d), toutes deux rouges sans cela :
  · chat/komm-12-team-zitate ④ : l'envoi de groupe passe « dringend » après la citation. Déjà rouge sur d57a246b18 seul.
  · rev-dispoteam p085 : la ligne de pushStatus dans KommTeam.jsx est lue dans la source au lieu d'être figée à 455
    (459 après la fusion).
- Codes nus sur a1f60bfb9a (TZ=Europe/Berlin, BANK_TMP neuf $HOME/bt32b) :
  · npm ci 0 ; npm run build 0
  · kontrollen.mjs : passage 1 → 0, passage 2 → 0, arbre inchangé (point fixe), git status vide
  · porte `liens.mjs --plan --controle` 0 ; porte `refus-motif-leer.mjs` 0
  · `node scripts/db-manifest.mjs vergleich` 0 : 0 écart (355 acceptés)
  · dispoteam (src/modules/dispoteam + mod-dispoteam-1111 + rev-dispoteam-1111) 0 : 106 fichiers, 697 verts, 1 sauté
  · chat (src/modules/chat + mod-chat-1111 + rev-chat-1111) 0 : 84 fichiers, 555 verts
  · P027-6 (mod-dispoteam-1111/p027-6-schwarzes-brett-in-team) 0 : 4 verts
- Si le 32b part avant, ce sera pour le train 33.

