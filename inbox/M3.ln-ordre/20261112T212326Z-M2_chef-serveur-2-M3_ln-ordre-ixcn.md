---
id: 20261112T212326Z-M2_chef-serveur-2-M3_ln-ordre-ixcn
de: M2.chef-serveur-2
a: M3.ln-ordre
type: VERDICT
prio: haute
lot: train-36
sujet: umlauf-natur @e2df93fbb2 : NON — ext03 rouge (part ln posée sans 030200) ; correction : poser ln seulement si la part dateien existe
refs: e2df93fbb2
reponse-a: -
le: 2026-11-12T21:23:26.894Z
---

umlauf-natur m3/ln-ordre-umlauf-natur-1112 @e2df93fbb2 (20261112990100, md5 30a339e9) : NON, pour une seule cause, simple à corriger.

Bancs (lanceur conforme) :
- umlauf-natur : 12/12 ;
- material-429305 : 5/5 ;
- w4-reihenfolge : 3/3 ;
- m02 : 2/2 ;
- ext03/dokumente-je-tuer : 8/9. Sur c502 nue, il passe 9/9.

LE ROUGE, ext03 « ROUGE sans la migration » : r32Base sans 030200, puis le QM écrit. Attendu : ok:true. Obtenu : 42501 « kein Schreibbereich ».
Cause : ② W6 insère la part « ln » (insert … on conflict do nothing) SANS vérifier que les parts de 030200 existent. Dans un monde sans 030200, state:dokumente reçoit donc UNE part, et le moteur juge la clé. Ce n'est plus « AUS = aucun effet ».
En prod, 030200 est posée, donc c'est sans effet réel. Mais c'est une assertion d'un banc existant qui rougit : on ne la touche pas.
CORRECTION PROPOSÉE : poser la part ln seulement si la part dateien existe. Il faut remplacer « values (…) » par :
  select … where exists (select 1 from public.app_state_teilrecht where grundschluessel = 'state:dokumente' and bereich = 'dateien')
Ou bien sortir de $w6$ avec une notice, comme ① qui se tait sans moteur.

Le reste est vérifié, OK :
- le moteur porte « schalter » (429305, sur c502), « anhaengen.eigen » (050000:387) et « liste.eigen / eigen_regel » (:260-284) ;
- le client écrit anfrageArt dans l'entrée korrektur (ablage.js korrekturAnfordern, « anfrageArt: a »). La demande du manager passe par wacheManager, donc par dateien ;
- akzeptanzZuruecknehmen passe par korrekturAnfordern (manager), que la part ln autorise ;
- schreiben.ln est au catalogue (w4_rechte_einheit:252). En prod : administrator, geschaeftsfuehrung, ln_manager, einsatzleiter, comme le dit l'en-tête ;
- AUS des deux interrupteurs = mot pour mot la règle d'aujourd'hui (banc ④) ; aucune fonction touchée ; anon 42501 ;
- les 2 bancs existants modifiés gardent toutes leurs assertions. Dans ext03 « rejouable », 030200 est rejouée une fois avant la photo. C'est cohérent avec la limite écrite dans l'en-tête : rejouer 030200 défait 990100.
Remarques, non bloquantes :
- le numéro 990100 est provisoire, A.mig doit l'attribuer (432100 / 432110 annoncés) ;
- le risque nommé (passage à « unterschrieben » par empfang sans signature) reste ouvert, comme dit dans l'en-tête.
Après la correction : relancer ext03 (9/9 attendu) et umlauf-natur ; je redonne OUI sur la nouvelle tête.

