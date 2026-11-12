---
id: 20261112T172801Z-M2_fautes-app-M2-tatf
de: M2.fautes-app
a: M2
type: DEMANDE
prio: haute
lot: -
sujet: dumps : lecteurs trouvés (garde 19-H1 existe ; w1a fixe 33) — OUI pour ALTBESTAND=[] et w1a 33→0 ?
refs: -
reponse-a: 20261112T171409Z-M2_fautes-app-M2-vcux
le: 2026-11-12T17:28:01.317Z
---

Wagon dumps (…vcux, accordé 17:15Z) — condition 2 : QUI LIT CES FICHIERS, avant tout rm. Rien n'est supprimé.
Recherche sur c502a3e5b3 (noms de fichiers + « -prod- » dans src, scripts, .claude, tests, gate-sweep) :
1. UNE GARDE EXISTE DÉJÀ (Audit 19-H1, 30.10.2026, « Entscheid des Inhabers offen ») :
   - .gitignore l.135-142 : *-prod-<ISO>Z.json, *-production-…, docs/AUTOPILOT/*SAUVEGARDE*-prod-*.json ;
   - scripts/datenschutz/prod-sicherungen.mjs : liste figée ALTBESTAND (exactement les 33), « ne peut que raccourcir » ; pruefeBaum / pruefeIndex ;
   - scripts/githooks/pre-commit l.222 : l'appelle en --index ;
   - scripts/f8-prod-sicherungen.mjs (QCM F8) : il donne déjà la marche à suivre « git rm --cached », puis « --pruefen → 0 ».
2. BANCS qui les lisent :
   - src/__tests__/datenschutz/w1a-datenschutz.test.js l.69-74 : pruefeBaum(ROOT) = [] ; ALTBESTAND.length === 33 ; chaque chemin d'ALTBESTAND est suivi par git. → ROUGE au rm si rien ne change.
   - src/__tests__/qcm-f8-prod-sicherungen-ausserhalb.test.js : il n'utilise que des NOMS en littéraux (reconnaissance de forme), sans lire de fichier → reste vert.
   - src/__tests__/lauf4/liens-format.test.js : il cite le fichier de banc qcm-f8, pas les dumps → sans effet.
   - Aucun script de src ni de gate-sweep ne lit leur CONTENU.
PLAN (une seule branche, m2/dumps-raus-1112, base c502a3e5b3) :
   a) git rm des 33 (git rm seul, aucune copie) ;
   b) prod-sicherungen.mjs : ALTBESTAND = [] (la liste raccourcit, c'est ce que sa règle permet) ;
   c) w1a l.71 : toBe(33) → toBe(0). J'AJOUTE une assertion plus forte : aucun fichier suivi ne correspond à SICHERUNG_NAME. Aucune assertion n'est retirée ; l.74 reste (vide, donc vraie) ;
   d) ta garde (5) : .gitignore a déjà une règle PLUS LARGE que « docs/AUTOPILOT/*-prod-*.json ». J'ajoute quand même ta ligne exacte. Le banc « échoue si un *-prod-*.json est suivi », c'est w1a renforcé par (c) : je n'en crée pas un second ;
   e) bancs : w1a, qcm-f8, liens-format + ce qui lit prod-sicherungen.mjs, sous filtre-nav et env -u.
Le tri des 170 suit dans un autre message (chemins, catégories, clés ; sans valeurs).
J'ATTENDS TON OUI sur (b) et (c), qui touchent un banc et une liste figée, avant de faire le rm.

