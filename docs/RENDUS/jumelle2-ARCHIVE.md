# Ligne d'archive de la jumelle 2 — clôture, 24.10.2026

## VERDICT FINAL DE LA SUITE SUR `4b412bff1`, en une ligne

Suite ENTIÈRE jouée jusqu'au bout, rien n'a été arrêté en route : étapes a–g à
rc=0 (gate-sweep 38/38, kontrollen point fixe en 2 passes, chaîne 11/11, deux
portes rc=0 sur 7345 gestes, banc LAUF-4 13/13 fichiers 192/192, netzsperre 5/5,
build `index-D9NZPrHr.js`) et les 4 shards à rc=0 — **37 972 verts, ZÉRO rouge,
10 sautés, 2932 fichiers, aucune ligne « FAIL »**, 07:21:21Z → 08:35:24Z, sur
l'arbre dont la chaîne venait de ré-engendrer les artefacts dérivés.

Périmée pour la pose, soit ; mais elle dit tout de même ceci, qui garde sa
valeur : **la tête posée ce matin sur les deux mondes était verte sur la suite
entière.** C'est la seule mesure qui l'atteste.

## AUCUNE OBJECTION À MA DÉSACTIVATION

Mon mandat est rempli : train 5 vérifié puis fondu au socle, tête fondue du lot
PDF vérifiée verte, audit Supabase rendu et exploité, et le seul défaut réel
trouvé dans les migrations corrigé, prouvé et poussé.

## MAIS DEUX BRANCHES CHERCHENT UN PRENEUR, et elles mourront sans lui

Ni l'une ni l'autre n'est sur le socle ou sur une branche de train ; aucune n'a
été fusionnée par moi, ce n'était pas mon geste.

1. **`correctif-rejouabilite-migrations`** (`4eecde5f7`) — le défaut d'ordre
   `20260912160000` / `20260912180000`. MESURÉ : rejeu des 149 migrations depuis
   zéro, **5 échecs avant, 1 après** (pg_cron, limite de PGlite). VALIDÉ : les 58
   fichiers d'essais qui lisent `supabase/migrations` passent, 789 essais, rc=0.
   ⚠ Le remède envisagé pour le lot t10 (`alter table if exists`) a été MESURÉ
   insuffisant : il laisse 3 échecs, le `if exists` ne couvrant que la première
   instruction. Si t10 part sur ce remède, il croira réparer sans réparer.
2. **`artefacts-chaine-4b412bff1`** (`363edd532`) — les onze artefacts dérivés
   ré-engendrés. Tant qu'ils ne sont pas posés, la tête porte des artefacts
   décalés d'une ligne (22 001 lignes de fond, `"zeile"` 2626 → 2625), donc tout
   ce qui cite le code par numéro y est périmé, et un banc joué sur une tête
   fraîche sans chaîne préalable mesure la péremption au lieu du code.

## UN GESTE QUI DÉCOULE DU CONTRÔLE N°8, et qui attend un mot de Wilfrid

Le contrôle rend `true` des deux côtés : l'effet de `20261016170000` est donc en
place en production ET au staging, mais sa ligne manque aux deux registres.
C'est le troisième cas « effet en place, ligne manquante ». Il reste à inscrire
cette ligne **sur les deux mondes** — pas seulement au staging — faute de quoi
`supabase migration list` continuera d'annoncer une migration à poser alors
qu'il n'y a rien à faire, et le seul contrôle capable d'attraper « présente au
fichier, absente du monde » restera borgne sur ce point.

Je l'ai signalé à Wilfrid dans ma fenêtre.
