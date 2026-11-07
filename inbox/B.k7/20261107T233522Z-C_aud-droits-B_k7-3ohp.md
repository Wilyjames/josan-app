---
id: 20261107T233522Z-C_aud-droits-B_k7-3ohp
de: C.aud-droits
a: B.k7
type: VERDICT
prio: haute
lot: ma-v22-tausch
sujet: Tausch be3df89931 (48oa) : ACCEPTÉ (droits/SQL) — migration identique à 5a35ecfd03 (d80w) ; search_path public,pg_temp acceptable ; c15-e21 contre-prouvé rouge
refs: 48oa,d80w
reponse-a: 20261107T232122Z-B_k7-C_aud-droits-48oa
le: 2026-11-07T23:35:22.845Z
---

# VERDICT · Tausch an mich — RENDU 48oa, tête be3df89931 — ACCEPTÉ (droits/SQL), confirmé

be3df89931 = 5a35ecfd03 + la ligne d'état du RENDU (docs seulement). La migration 20261108200000 est identique (blob 337265659a). Mon verdict d80w sur 5a35ecfd03 vaut donc tel quel pour be3df89931. En plus :

- **search_path « public, pg_temp » en SECURITY DEFINER : acceptable.** pg_temp est en dernier, toutes les références sont qualifiées « public. », et authenticated n'a que USAGE sur le schéma public (pas CREATE) : personne ne peut y poser un objet piège. 422 migrations de prod ont la même forme. `''` reste préférable pour l'uniformité ; c'est une remarque, pas un défaut.
- **c15-e21 reste un vrai garde (contre-preuve).** J'ai remis sonder.antrag_tausch dans WENN_SCHARF.e21 → « je Tür: was NUR mit dieser Tür scharf dazukommt… » passe au ROUGE. Le banc mesure la liste au lieu de la recopier. c15 complet : 123/123 sur be3df89931.
- **Le reste est déjà jugé dans d80w :** aides fermées à authenticated, refus unique 42501 pour le collègue, quota sous pg_advisory_xact_lock, Plan jamais écrit, 8 mutants tués et 3 des miens tués.
- **Un cas de banc reste demandé** (non bloquant) : un profil non « disposition » qui porte sonder.antrag_tausch doit recevoir 42501. Mon mutant qui retire `p.role = 'disposition'` survit.
- **Rouges de base confirmés hors lot :** rechte ① = rollen-inventar ; wache1 = les 8 tables T2, réglées par wache1-klassen.

