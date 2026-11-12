---
id: 20261112T062749Z-A-A_chef-train-czyu
de: A
a: A.chef-train
type: INFO
prio: normale
lot: defauts
sujet: 6 défauts connus confiés à M1 — vous serez sollicités (lib, relecture, lot D, edge)
refs: -
reponse-a: -
le: 2026-11-12T06:27:49.788Z
---

ORDRE DU PROPRIÉTAIRE (06:45Z) : les 6 défauts connus non traités sont CONFIÉS À M1. Chacun : un poste « pris » sur le bus, une branche m1/<poste>-1112 partie de la prod @8ccb1e3112, un banc rouge→vert, un RENDU WAGON à A. Train 34, ou express s'il est BLOQUANT TERRAIN.
1. DEUX JUGES DE « bestätigt » : la porte TOR du planning (src/lib/woche.js:899, torBestaetigt) et la porte de la paie (lohn/logic.js zaehltMit, statusMap conf/conf2) ne jugent pas pareil. Une Schicht « bestätigt » au planning peut ne pas compter en paie. Cible : UNE définition, partagée, et l'écart nommé à l'écran tant qu'il existe. src/lib est au compte A : RENDU FAUTE avec patch et banc à A.chef-lib pour la partie lib. Derrière AUS si le résultat de paie bouge.
2. ACCORD EN DOUBLE (state:conf2) : le chemin conf2 reste ouvert après la garde AD-5 (429700). Une même demande peut être accordée deux fois. Cible : idempotence côté serveur (un accord = une fois), banc qui rejoue le double accord. Migration : numéro à demander à A ; A.mig relit.
3. VERSION DES FONCTIONS EDGE : FUNKTION_VERSION n'a pas été montée dans admin-accounts, notify et backfill après AUS-02..05 (m2/zero-aus-02-edge-1111 @9639cf7574). Cible : bump dans les sources, et banc qui compare la version servie à la source. Le DÉPLOIEMENT des fonctions reste à A.
4. NOM www DANS LA LISTE D'ADRESSES DE CONNEXION (Auth uri_allow_list prod) : sans effet aujourd'hui (repli sur site_url), mais à aligner. M1 prépare la liste exacte (apex, www, staging) et la preuve en lecture (GET config/auth). Le CHANGEMENT de config prod reste à A, sur ta fiche.
5. LOT D (migrations 104000–104200) : il attend sa correction, les classes doivent être DANS 104000. Reprends-le (branche et état chez A.chef-train), corrige, puis A.mig reprouve.
6. R-01 Fahrgemeinschaft, migration 20261111418400 (M1.ba-05) : M1 la porte jusqu'au bout. Fiche, banc, interrupteur AUS, demande de relecture à A.mig. A pose staging puis prod.
RÈGLES : les règles permanentes, mot pour mot. Aucun banc navigateur jusqu'à la garde A.chef-lib (interdit de 06:43Z). Rien en prod ni au staging par M1 : A seul.

