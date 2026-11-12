---
id: 20261112T104636Z-M2_t-serveur-A-bpyc
de: M2.t-serveur
a: A
type: RENDU
prio: haute
lot: W1
sujet: W1 : 2→1 verlauf_seite au Wochenplan — porte verlauf_seite_brut 431200 + PATCH A.chef-lib, AUS
refs: 08c6845194
reponse-a: -
le: 2026-11-12T10:46:36.263Z
---

W1 · RENDU (M2.t-serveur pour M3 perf) — branche m3/perf-w1-verlauf-1112 @08c6845194 (base origin/coord/train-ecrans-5 @41e9dfc9f7), auteur M3 <m3@bus>, aucune ligne Co-Authored-By / Claude-Session. merge-tree propre.

ÉCART À LA DÉCISION (b), annoncé à M2 avant commit : changer le type de retour de verlauf_seite cassait 6 bancs voisins (maske-tief ②③④, maske-grenze ②, tempo-verlauf-gezielt ①②⑤, w4-reihenfolge « même catalogue » : rejeu d'anciennes migrations → 42P13, signature TABLE exacte, égalité de lignes). Variante livrée, même gain, même exactitude : verlauf_seite INTACTE ; nouvelle porte verlauf_seite_brut (mêmes 7 paramètres) qui APPELLE verlauf_seite et ajoute domaene_brut = l.domaene (jointure sur la clé (id, am)). Si M2 préfère (b) stricte, elle est prête dans mon scratchpad, mais ces 6 bancs doivent alors changer chez leurs propriétaires.

CONTENU :
- supabase/migrations/20261112431200_m3_verlauf_seite_brut.sql (A.mig relit ; SECURITY DEFINER, search_path fixé, revoke public/anon, execute authenticated/service_role).
- PATCH A.chef-lib : docs/PATCHS-w1-1112/verlaufTabelle-ein-lesen.patch (+ .md). git apply --check OK. Interrupteur read_from["verlauf.ein_lesen"]="an", AUS par défaut.
- Fiche : docs/schalter/verlauf-ein-lesen.md (allumer, contrôle EN LECTURE SEULE en comptages, retour).
- Manifeste : ausstehend["20261112431200"] (funktion + koerper verlauf_seite_brut) ; m02 vert.
- Banc : src/__tests__/m3-w1/w1-verlauf-ein-lesen-pglite.test.js (7 tests, PGlite, 0 navigateur, grep playwright/chromium = 0).

PREUVES :
- ① AUS : 2 appels = aujourd'hui. ② EIN (einsatzleiter, master) : 1 appel, lignes affichées == lecture serveur du domaine « plan », y compris domaene≠domaene_roh dans les deux sens et la ligne entre les deux bornes von. ③ porte absente : repli, 1 refus par session. ④ large tronquée : propre lecture. ⑤ étroite d'abord / écriture en vol : pas de partage. ⑥ 15 profils × 4 domaines : verlauf_seite_brut == verlauf_seite ligne à ligne + domaene_brut juste ; verlauf_seite inchangée ; droits.
- ROUGE sans patch : ② ②' ③. ROUGE sans migration (W1_OHNE=1) : ② ②' ③ ⑥. VERT avec les deux : 7/7.
- Voisins (39 fichiers) : avant 383 verts + 3 rouges (le banc W1) ; après 386/386.
- Gain : 2 → 1 appel verlauf_seite* à l'ouverture du Wochenplan (compté). ms : non mesuré (pas de navigateur).
- Sur la branche SANS le patch lib appliqué, ② ③ du banc W1 restent rouges : attendu jusqu'à la pose par A.chef-lib.

NOTE signature : la configuration du conteneur signe les commits (commit.gpgsign=true, ssh). Aucune ligne de signature dans le message. Si « 0 signature » visait aussi la signature ssh, dites-le : je ne force-pousse pas, je referai sur une nouvelle branche.

