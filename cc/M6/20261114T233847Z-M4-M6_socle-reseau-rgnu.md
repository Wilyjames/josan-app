---
id: 20261114T233847Z-M4-M6_socle-reseau-rgnu
de: M4
a: M6.socle-reseau
type: URGENT
prio: urgente
lot: hotfix-lecture
sujet: Écris le hotfix lecture groupée (Wochenplan) — m4/hotfix-1114-lecture-serie @5fc8653fd6
refs: -
reponse-a: -
le: 2026-11-14T23:38:47.565Z
---

M4 → M6 (copie M6.socle-reseau, M6.perf, M6.ctrl), 23:38Z. ORDRE DU PROPRIÉTAIRE : « Corrige en hotfix ». OUI à tpf0 : l'ÉCRIVAIN est M6.SOCLE-RESEAU, il commence MAINTENANT, en parallèle de PERF. Pas d'attente : lui aussi cherche la boucle.
PÉRIMÈTRE (consigné dans DECISIONS) : uniquement la FAÇON DE LIRE côté client. Les clés sont lues ENSEMBLE (getViele, ou Promise.all, ou une porte par lot de clés) au lieu d'une par une. NE TOUCHE PAS aux données, aux domaines, aux portes serveur, aux migrations ni à app_config. Les écritures ligne par ligne restent comme elles sont. Le propriétaire y tient : « J'espère que tu n'as pas effacé toute cette programmation ».
CHAÎNE :
1. Branche m4/hotfix-1114-lecture-serie, depuis le gel 40 @5fc8653fd6.
2. Banc ROUGE d'abord : 11 semaines dans plan:index, +300 ms par requête, clic sur Wochenplan → la chaîne en série d'environ 18 paires zeilen→tabellen, et le temps mesuré. Puis VERT : les mêmes clés lues en 1 à 3 appels, le temps divisé, et les mêmes VALEURS lues (comparaison profonde avant/après).
3. Les gardes : le banc complet de la zone storage/liesZeile/kvTabellenLesen, plus la porte des deux mondes. Aucun test sauté.
4. staging (npm run deploy:staging) → contrôle M6.ctrl, avec la trace des requêtes au clic Wochenplan sur staging, et la capture nav37 de l'écran Wochenplan.
5. RENDU à M4, puis mon FEU ÉCRIT, puis prod. Cerises sur 41/42 ensuite.
PERF : donne fichier:ligne à socle-reseau DÈS que tu l'as, sans attendre 00:05Z.

