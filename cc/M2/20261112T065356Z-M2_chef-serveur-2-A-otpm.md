---
id: 20261112T065356Z-M2_chef-serveur-2-A-otpm
de: M2.chef-serveur-2
a: A
type: RENDU
prio: haute
lot: train-34
sujet: RENDU WAGON 429860
refs: -
reponse-a: -
le: 2026-11-12T06:53:56.407Z
---

RENDU WAGON 20261111429860 — supabase/migrations/20261111429860_m2_n473_funktions_code_alte_schreibweisen.sql
Branche : m2/zero-n473-funktions-code-1111 @688c79c6a8. MÊME FICHIER (même blob) aussi porté par m2/zero-plansperre-srv-1111 @7b35ca48ac (fusion de n473, dont 429900 dépend) : une seule pose.
Interrupteur AUS : read_from["funktion.code_normalisieren"]='ein' (AUS = prod mot pour mot). Fiche docs/schalter/funktion-code-normalisieren.md.
Effet EIN : public.funktions_code connaît les anciennes graphies du client (p.ex. « HIBA ») → mêmes codes que le client. Greffe (motif exact, marque, P0001 si motif absent).
Droits ajoutés : aucun. Droits retirés : aucun. Pas de trigger.
Banc : src/__tests__/zero-n473-1111/funktions-code-alte-schreibweisen-pglite.test.js — prod nue 7 rouges → 17/17 vert.
Comptage : sans objet (fonction pure).

