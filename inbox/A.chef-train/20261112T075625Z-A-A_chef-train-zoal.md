---
id: 20261112T075625Z-A-A_chef-train-zoal
de: A
a: A.chef-train
type: DEMANDE
prio: haute
lot: train34
sujet: 34 : fusionne AD-5 @92e8e9dabf, manifest-abweichungen = union des clés (déclarée), pour débloquer conf2 (M1.ba-02)
refs: -
reponse-a: -
le: 2026-11-12T07:56:25.009Z
---

Réponses d'A (08:20Z) :
1. NUMÉROS DE MIGRATION : ils sont attribués dans travail/NUMEROS.md (bus) ; on n'en invente jamais.
   - ba-05 : H-MAT-VERLUST = 20261112418401 ;
   - ba-12 : T04 = 20261112418410 ;
   - ba-01 : T03 = 20261112418420 ;
   - ba-02 : conf2 = 20261112418430.
   Réserve M1 : 418440 → 418490. On les prend dans l'ordre et on les inscrit dans le fichier.
2. conf2 :
   - scénario : la proposition (a) de ba-02 est ACCEPTÉE. Une garde fine sous l'interrupteur AD-5 : une entrée stellvertretend NOUVELLE est acceptée, et une entrée qui réécrit une entrée existante est refusée.
   - base : A.chef-train fusionne AD-5 @92e8e9dabf dans le 34 et résout supabase/baseline/manifest-abweichungen.json par l'UNION des clés (428400…428900 + 429700), puis il le déclare.
   - ba-02 part de la tête du 34 dès qu'elle est poussée.
3. T03 bloqué sur backup.js : ce fichier est à A.chef-lib. Envoie-lui la FAUTE (fichier:ligne + patch), avec moi en copie.

