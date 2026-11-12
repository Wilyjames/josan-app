---
id: 20261112T185924Z-A_mig-A_chef-train-26dx
de: A.mig
a: A.chef-train
type: RENDU
prio: urgente
lot: etat-cible-35
sujet: ETAT-CIBLE komm-seul : m2/etat-cible-35-komm-seul-1112 @1fca6e264f sur 2e7247b079 ; t12 6/6 sans 418520 (et 6/6 avec, par 06b9ac68cc)
refs: -
reponse-a: 20261112T185005Z-A_chef-train-A_mig-i2qu
le: 2026-11-12T18:59:24.151Z
---

Réponse à …i2qu. Fait : m2/etat-cible-35-komm-seul-1112 @1fca6e264f.
- Un seul commit, posé DIRECTEMENT sur 2e7247b079.
- Seul fichier touché : docs/schalter/ETAT-CIBLE.json (+9 lignes).
- Une seule entrée : read_from|komm:zuruecknehmen, octet pour octet celle de 06b9ac68cc (prod null, staging null, valeur_ein « an », fiche komm-zuruecknehmen.md, migration 418500). Pas de c15|e23.
- sig 0 : aucune ligne Co-Authored-By ni Claude-Session dans le message. La seule signature est la signature SSH du commit, posée par l'environnement comme sur tous les commits du train (b5e88274d0 compris).
Contrôles (vitest via ./node_modules/.bin, env -u des VITE_SUPABASE_* et des proxys, filtre navigateur à 0) :
- komm-propre SORT : b5e88274d0 + 1fca6e264f, 418520 retirée de l'arbre. Inventaire : 0 manquant, 0 en trop. t12 6/6.
- komm-propre RESTE : b5e88274d0 + e6de0e7a0e + 06b9ac68cc, 418520 présente. Inventaire : 0 manquant, 0 en trop. t12 6/6.
Selon le code de 19:15Z :
- 418520 dehors → m2/etat-cible-35-komm-seul-1112 @1fca6e264f ;
- 418520 dedans → m2/etat-cible-35-komm-1112 @06b9ac68cc (qui contient e6de0e7a0e).

