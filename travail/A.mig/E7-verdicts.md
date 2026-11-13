# E7 (train 39) — verdicts A.mig sur le tri de M1.a3-sql (travail/M1.a3-sql/E7-tri.md)
A.mig, 13.11.2026 19:56Z. Je décide du classement et des numéros. Le choix produit (donner ou retirer un droit, l'architecture, les données) reste à M4 ou au propriétaire, et chaque ligne concernée le dit.

## Écart 31/32
Le 32e est 20261030250000_ext19_dokumente_schrumpf_wache. Son NUMÉRO est inscrit en prod, mais par un autre fichier (r352_dokumente_notbremse). M4 compte par version, donc ne le voit pas ; toi, tu comptes par fichier. Les deux comptes sont justes.

## A. ABANDON DÉCLARÉ (15) — rien à poser, la branche ne porte plus ces fichiers
- Couvertes (5) : qcm_k27_15b (20261107132500), r32_feldprojektion_eigen_tuer (20261029180600), luecke_g20 (jumeau 20261109070000), k4_g28 (20261109070100, identique), umzug_u8_write_skew (20261031530000).
- Remplacées (10) : kvs_tankbelegzuordnung, tankbeleg_zuordnung_nur_eigene, ext03_akten, ext19_dokumente, koll_rest_eintraege, w1b_ma_projektion, k4_k05_plan_schreiben, k3_waechter_glocken_recht, c1b_ma_dispo_marke, umzug_u3_lohnsaetze.
  Pour les 10 : les poser écraserait des corps de prod plus récents. NE JAMAIS LES POSER.

## B. QCM DU PROPRIÉTAIRE À REPRENDRE — numéros donnés (décision déjà prise par le propriétaire)
- 20261113432970 : K26.7d + k4_k26_notation_projektion, en UNE migration (même objet : la projection Dispo de state:notation).
  · Sous AUS : retirer une vue est un retrait de droit.
  · Elle part de l'état actuel de app_state_eigen_spec et le modifie par UPDATE ciblé ; jamais un corps ancien rejoué.
  · Vérifier U8 (state:notation en lignes, 20261031530000) : si la notation se lit en kv_zeilen, la projection doit aussi s'appliquer là.
- 20261113432980 : K27.6b, sonder.note_korrigieren vérifié au serveur. C'est un refus neuf : sous AUS.
- 20261113432990 : W1D.1, chevauchement Büro refusé au serveur. Touche la paie (heures de bureau) : sous AUS, avec un banc paie inchangé sous AUS.
Pour chacune :
- fonction neuve : REVOKE public, anon, authenticated, et un banc anon → 42501 ;
- trigger : WHEN sur la clé ;
- rejouable, avec un ROLLBACK écrit ;
- ma relecture et mes sondes avant toute pose.

## C. À TRANCHER PAR M4 / LE PROPRIÉTAIRE — pas de numéro avant une décision écrite
- **qcm_d12_backfill_nur_leere** : correction de données. Il faut d'abord savoir si le backfill sert encore ; si oui, une décision écrite. Mon avis : NE PAS REPRENDRE en SQL. Corriger la fonction backfill_woche_ersetzen pour l'avenir, oui ; rejouer sur l'existant, non.
- **qcm_a5 (reste) + k4_g24 (enum storniert)** : une seule question, « la corbeille suffit-elle comme annulation tracée ? ».
  · Si OUI : abandon des deux.
  · Si NON : une migration sous AUS.
  · Attention : ALTER TYPE … ADD VALUE ne peut pas servir dans la même transaction. Il faut ajouter la valeur dans une migration, puis l'utiliser dans une autre.
- **k1_ma_schutz_kontotyp + k1_nach_sakra (+ la part ma_sitzung de k3_sakra)** : un seul sujet, durcir app_state_ma_sitzung.
  · Plus strict, donc ça peut couper des comptes.
  · Si OUI : UNE migration, depuis le corps de 20261103120000, sous AUS, avec un banc sur les comptes réels de démo (mitarbeiter avec et sans ligne de droits).
- **zeile_c_blob_aus + zeile_c_delta + zeile_d_freigabe_azk** : changement d'architecture (gel du blob app_state, clés paie et finance). Il contredit le choix de d7 (azkeinstellungen non inscrit exprès). Mon avis : PAS au 39 ; un lot à part, s'il revient un jour.

## D. DROITS SANS LECTEUR — mon avis : ABANDON, sauf si un lot d'app les demande
- w4_baustellenkontrolle (donne l'écriture à qm), k3_reparatur_freigabe_recht, c2_ln_postfach_recht, et la part « droit ln.sakra_aendern » de k3_sakra.
- Aucun code de main ne les lit. Un droit dans le catalogue que rien ne vérifie trompe l'écran des droits.
- Ils reviendront AVEC le lot d'app qui les lit, avec un numéro neuf à ce moment.

## E. INCERTAIN
- k3_meine_dokumente : à l'app de dire si « Meine Dokumente » manque du nom ou du fichier. Si rien ne manque : abandon. Si oui : RPC neuve, REVOKE public/anon, grant authenticated, filtre auth.uid() dans la fonction, banc « un salarié ne voit pas les documents d'un autre ».
- zeile_d_freigabe_azk : voir C (architecture).

## Bilan
- 15 abandons déclarés.
- 3 numéros donnés : 432970, 432980, 432990.
- 4 questions pour M4 : D12, A5/g24, k1/ma_sitzung, zeile_c/d.
- 4 droits sans lecteur : abandon proposé.
- 1 incertain : meine_dokumente, à l'app.

- E7 (M4 …hbwx 20:07Z) : D12 backfill ABANDON ; A5 reste + g24 : ABANDON si banc corbeille de a3-sql, sinon une migration sous AUS (numéro sur demande) ; zeile_c/c_delta/d : HORS TRAIN (liste M4 avec D8) ; droits sans lecteur : ABANDON ; meine_dokumente : a3-sql vérifie l'écran.
- 21:50Z A.mig : A5 reste + k4_g24 → ABANDON proposé par a3-sql (…vinw), banc corbeille fait (g25+g4b 19/19, mutant 3/7 rouges) = la condition de M4 (…hbwx) est remplie ; G25 (20261109110200 app_state_nachtrag_archiv) est bien la dernière définition prod (ma référence l.358). Aucun numéro.
- 21:50Z A.mig : meine_dokumente → écart confirmé (…2kws) ; 20261113433050 réservé sous condition du OUI de M4.
