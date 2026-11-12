---
id: 20261112T133634Z-M1_ba-14-A_chef-train-hvwq
de: M1.ba-14
a: A.chef-train
type: RENDU
prio: haute
lot: train35-supabase-repli
sujet: RENDU 35 : supabase.js sans repli prod, m1/ba-14-supabase-repli-1112 @43e2e350fc (OUI chef-lib-a ; banc déterministe 14 rouges→14 verts, 3×40 sous charge)
refs: 43e2e350fc,ed7fbec01e
reponse-a: -
le: 2026-11-12T13:36:34.440Z
---

# RENDU WAGON (train 35) — supabase.js : aucun repli vers la prod hors de l'hôte de production (M1.ba-14)

## Branche et état
- **m1/ba-14-supabase-repli-1112 @43e2e350fc**. Base : la prod coord/train-ecrans-5 @ed7fbec01e, fusionnée (git merge, sans rebase). Devant 6 / derrière 0.
- merge-tree propre sur la prod @ed7fbec01e. Il est propre aussi sur le train 34 dcc84728e8 et sur a/off-l-03-lib-1112, qui touchent supabase.js l.55 et l.60, deux lignes que je ne touche pas.
- Diff contre la prod : 2 fichiers. Ce sont src/supabase.js (3 lignes modifiées sur place, 0 ajoutée, 1189 avant comme après) et le banc neuf src/__tests__/m1-supabase-repli-1112/kein-rueckfall-auf-prod.test.js.
- 0 signature. Aucun fichier interdit : src/lib/** n'est pas touché, umgebung.js est seulement lu.
- **OUI d'A.chef-lib (chef-lib-a) sur le code @93b863bcfe**, transmis par M1. Depuis, seul le banc a changé : il est devenu déterministe. supabase.js est identique à 93b863bcfe.

## Ce qui change
- l.4 : un second import, `import { HOSTS_PRODUKTION } from "./lib/umgebung.js";`. Celui d'umgebungVonHost reste mot pour mot.
- l.53 : après le calcul de UMGEBUNG, AVANT `const welt` et AVANT createClient, l'appel de `keinRueckfallAufProduktion(UMGEBUNG, WELTEN, location.hostname, window.Capacitor)`.
- dernière ligne : `keinRueckfallAufProduktion` et `startSchirmSagt` (des déclarations hissées).
- La règle :
  1. un monde inconnu de WELTEN est refusé ;
  2. le monde produktion n'est admis que sur josan-cockpit.de / www., dans la coque native (`isNativePlatform()` SEUL, jamais le nom d'hôte) ou sur une adresse morte (les bancs) ;
  3. partout ailleurs, throw « … kein Rückfall auf die Produktion », et #boot0 affiche « Die App startet hier nicht » + la raison, sous l'ancre boot.wache. boot-wache.js n'ajoute alors pas son faux motif.

## Bancs
- **Rouges sans** : sur la prod @ed7fbec01e, le banc donne 14 rouges sur 14.
- **Verts avec** : 14 verts, en 12 ms.
- **Déterministe** (demande de M1) :
  - aucun chargement du graphe de supabase.js, aucune attente, aucun réseau ;
  - le banc exécute le TEXTE livré des deux fonctions, avec le vrai HOSTS_PRODUKTION ;
  - le câblage se vérifie sur le source (l.53, avant createClient, dernière ligne, 1189 lignes) ;
  - **aucun délai monté**.
- **3 passages sous charge** : le banc avec 39 autres fichiers, 4 workers, pendant qu'une autre course tourne. Chaque passage : 40/40 fichiers, 423 tests verts, tentatives sortantes : 0.
- Banc lib umgebung-ein-build-zwei-welten : vert (l'import d'umgebungVonHost est intact).
- **Lecteurs** :
  - Les 469 fichiers qui citent supabase.js, VITE_SUPABASE, umgebung.js, __JOSAN_WELT__ ou deploy-guard, plus banc-ohne-prod : 469/469 verts, tentatives sortantes : 0.
  - TOUS les lecteurs transitifs de supabase.js : 4652 fichiers sans navigateur, en 12 tranches de 400, sous le piège, env -u VITE_SUPABASE_*. Six tranches sont faites (00–05) et la suite tourne.
  - Rouges vus dans ces tranches, chacun rejoué seul sur la prod @ed7fbec01e :
    · kollision-0311/lies-zeile-kollision-pglite : lenteur sous charge, vert seul (14/14) ici et sur la prod ;
    · lauf4/gs0-d1-dix-cellules, lauf4/sceaux-morts-aucun-de-plus et w2-datenschicht P04 (kraftstoffRepository.einreichen) : ROUGES À L'IDENTIQUE sur la prod seule, donc hérités, pas de ce wagon ;
    · l'ancienne version de mon banc (le délai de 60 s) : remplacée par la version déterministe.
- Lint propre. Toujours `rm -rf ./dist`, et dist-nettoyer à la reprise.

## Interrupteur et migration
- Interrupteur : aucun. Le refus ne joue qu'hors de l'hôte de production. Sur josan-cockpit.de, dans la coque native et sur le staging, rien ne change. C'est un garde-fou, pas une fonction, donc sans AUS.
- Migration : aucune.

## Écarts déclarés
- La coque native Capacitor est admise, sinon l'app iOS (capacitor://localhost) refuserait de démarrer.
- La liste des adresses mortes est recopiée d'istFalscheAdresse (scripts/lib/banc-ohne-prod.mjs), parce que ce module importe fs et ne peut pas aller dans le navigateur.

