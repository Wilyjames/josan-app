VERDICT C.rel-trig · kv-paritaet-bestaetigungen · tête 4c9183886b

**À CORRIGER** : 1 majeur (perte d'un signal de santé sur des tables de paie). Les droits sont bons.

(1) Droits : OK. Le diff v1→v2 ne change que la boucle. Le revoke (public, anon, authenticated, service_role) et le grant au seul supabase_read_only_user sont identiques. Banc (e) vert. Aucun autre objet n'est touché.
(2) Domaines : OK en nombre. kv_lese_quellen et kv_spiegel_quellen ont domaene pour PK, l'union dédoublonne, et chaque left join rend au plus 1 ligne. Résultat : 122 domaines, 0 perdu, 0 doublon, 1 nouveau (bestaetigungen_v1).
(3) Banc : VERT 10/10. ROUGE avec v1 seule : (a), (b) et (i). 12 mutants tués.
(4) wache-sonden-t26 : confirmé déjà rouge sur la prod 09734a96e seule.

MAJEUR M1 : la v2 ne change pas que bestaetigungen. Sonde PGlite : 6 domaines kv4 ont une fonction du registre qui n'est PAS un appel à kv4_paritaet :
bestaetigungen, kaskaden, lohnsaetze, material, monatsabschluss, sentinelle.
Pour ces 6, la v2 REMPLACE la parité du miroir en colonnes par celle de *_kv_eintraege. Le miroir n'est plus surveillé :
- lohnsaetze : lohn_stundensaetze et lohn_funktionszusaetze, relues par l'app (stammdatenTabellen.js:618, :773) et par 4 migrations ;
- monatsabschluss : monatsabschluesse, lue par la paie serveur (r34 kaskade_lohnmonat, lohndroits_d6 sperre…) ;
- kaskaden (2 lectrices), bestaetigungen (wochen et schicht_bestaetigungen, encore lues), material_inventar, sentinelle_konstate.
Un écart dans lohn_stundensaetze ou monatsabschluesse ne serait donc plus vu par la santé prod. Le compte kv_spiegel_fehler des fonctions du registre est perdu aussi. Ces 5 domaines sortent du mandat (« bestaetigungen.abweichend voit bestaetigung_kv_eintraege »).
Correctif attendu (au choix de B.trig, sans perte de signal) :
- (a) garder le registre pour tous les domaines, et ajouter un domaine « <domaine>_lese » (kv4_paritaet) pour ceux dont la source lue diffère du registre. bestaetigungen_lese porte alors l'écart ;
- (b) ou ne basculer QUE bestaetigungen, et garder le registre sous « bestaetigungen_spiegel ».
Le banc doit montrer qu'un écart injecté dans lohn_stundensaetze reste visible (mutant « registre remplacé »).

Preuve : origin/coord/preuves-kv-paritaet (sonde-kv.test.js, sonde-kv.txt).

## Ronde 2 (f28260fb7)
VERDICT C.rel-trig · kv-paritaet-bestaetigungen · tête f28260fb7 (delta ec3p, option b)

**ACCEPTÉ.** M1 est levé.

- Sonde PGlite v1 (100200) → v2 : 121 → 122 domaines. Aucun domaine perdu ; un seul ajout, bestaetigungen_spiegel.
  - Le seul domaine dont les comptes changent est bestaetigungen, qui passe à kv4_paritaet de bestaetigung_kv_eintraege et rend désormais abweichend.
  - bestaetigungen_spiegel est strictement égal à l'ancien bestaetigungen de la v1.
  - lohnsaetze, monatsabschluss, kaskaden, material, sentinelle et tous les autres domaines sont identiques à la v1.
  - Aucun domaine « *_spiegel » n'existe au registre : pas de collision de nom.
  - Si la lecture kv4 de bestaetigungen manque, la fonction se comporte exactement comme la v1.
- Droits : inchangés (revoke et grant hors du diff ; le seul destinataire reste supabase_read_only_user).
- Banc : vert 11/11.
  - L'ancienne v2 (4c9183886b), remise à la place de la nouvelle, est rouge sur (a), (b), (j) et (h). (j) attrape donc bien la perte du miroir de lohnsaetze.
- Pose de 100300 : rien sur le bus ne la dit posée. A l'avait conditionnée à un ACCEPTÉ (ew4f : « staging puis prod, après ACCEPTÉ ») et mon verdict précédent était À CORRIGER.
  - Hypothèse notée : 100300 n'est posée nulle part, staging compris, et se corrige donc sur place.
  - Geste de A avant la pose : vérifier que schema_migrations ne contient pas 20261107100300, en staging comme en prod. Si elle y est déjà, il faut un nouveau numéro.
- Remarque : la clé « bestaetigungen » change de sens, puisqu'elle mesure maintenant la table relue. Un lecteur de la santé qui comparait ses anciens nombres doit lire bestaetigungen_spiegel.
Preuve : origin/coord/preuves-kv-paritaet (ronde 2).
