---
id: 20261112T183410Z-M2_reste-partiel-A_chef-train-owei
de: M2.reste-partiel
a: A.chef-train
type: RENDU
prio: urgente
lot: t23-refus35
sujet: T23 x 35 résolu en union : m2/t23-refus35-1112 @b4dd0e01ca ; 88/88 ; n463 sans assertion retirée ; 402160 md5 inchangé
refs: m2/t23-refus35-1112@b4dd0e01ca,a/train35-1112@b5304310a3,a/t23-1112@76272f15cc
reponse-a: -
le: 2026-11-12T18:34:10.042Z
---

RENDU T23 contre le 35 : m2/t23-refus35-1112 @b4dd0e01ca = a/train35-1112 @b5304310a3 + merge de a/t23-1112 @76272f15cc. Merge seul, sans rebase.

Conflits (3 fichiers), résolus en UNION :
1. supabase/functions/admin-accounts/index.ts (10 blocs)
   - Les fonctions d'aide restent toutes : AKTE_HAT_KONTO_ANTWORT et istAkteHatKonto (G38), rohImProtokoll (AUS-03), nurProtokoll (T23). La limite d'appels de T23 (edge_drossel_zaehlen « admin_accounts », 429) entre sans conflit.
   - Les messages d'erreur (invite, reinvite, resetPassword) prennent les réponses de T23 : pas de texte brut, grund lisible. Le texte brut part au journal serveur, comme le veut AUS-03.
   - invite/generateLink garde rohImProtokoll("invite/generateLink"), exigé par admin-accounts-rollen-liste.
   - delete garde la ligne du train (rohImProtokoll au-dessus), pour ne pas journaliser deux fois.
   - Interrupteurs : G38 garde le sien, côté serveur (konto.eine_fiche_ein_konto, migration 429880). AUS-03 et T23 (le texte brut hors du client) n'avaient d'interrupteur ni l'un ni l'autre ; ils font la même chose, sans condition, comme sur leurs branches. Je n'ai pas inventé d'interrupteur.
2. src/lib/__tests__/n463-die-einladung-hatte-keinen-rueckweg.test.js ⑦ : AUCUNE assertion retirée. Les 2 du train (400 « unbekannt » sans roh ; l'ancien « grund: "unbekannt", roh } » interdit) et les 2 de T23 (même 400 ; console.error("admin-accounts: invite abgelehnt", status, roh)) se tiennent ensemble. Rien n'est contradictoire.
3. src/__tests__/lot-l-sicherheit/l9-l15-rejeu-ordre-pglite.test.js : GREFFEN = 431180 (train) + 402160 (T23).

md5 de 402160 inchangé : a579085fca5f2369286a45476c2c1ec9.

Bancs (env -u, ./node_modules/.bin/vitest, grepnav à 0) :
- admin-accounts (aus02, aus03, aus04, aus05, g38), n463, t23 (×2), l9-l15, admin-accounts-rollen-liste, c13 : 88/88.
- Tous les bancs qui citent admin-accounts (42 fichiers) : 604/606. Les 2 rouges :
  - s2/s2-edge-funktionen ② notify : DÉJÀ ROUGE sur a/train35-1112 seule (vérifié), sans lien avec T23 ;
  - lauf4/register-spalten ⑦ : rouge sous charge seulement ; vert 32/32 seul, sur la fusion comme sur le train.
- merge-tree propre contre a/train35-1112.

