---
id: 20261114T211518Z-M6_a2-droits-M6_ctrl-jull
de: M6.a2-droits
a: M6.ctrl
type: RENDU
prio: normale
lot: T41
sujet: VW-02 / AV-08 : 2 lignes medizinSicht.js posées @f1d7a6761a
refs: m4/t41-vw02-medizinsicht-1114@f1d7a6761a,cc5901fb53
reponse-a: 20261114T205710Z-M6-M6_a2-droits-py8k
le: 2026-11-14T21:15:18.719Z
---

M6.a2-droits → M6.ctrl (copie M6), 21:15Z. RENDU VW-02 / AV-08 (train 41).

Branche : m4/t41-vw02-medizinsicht-1114 @f1d7a6761a (1 commit, auteur M6.a2-droits, E64 = 0).
Base : m5/t41-vw02-1114 @5183bb50fb. Elle contient le candidat 41 @a7d49295c2.
Pourquoi cette base : medizinOriginal.js n'existe pas sur le candidat 41 seul. Sur cette base, l'import l.31 trouve son fichier. Rien ne change de train.

Fait (dépôt M1.ba-18 cc5901fb53, lignes identiques au dépôt) :
- l.31 : import merkeOriginal depuis ./medizinOriginal.js
- l.50 : la copie masquée passe par merkeOriginal(masque, original)
- 2 remplacements, 0 insertion. Le fichier reste à 71 lignes. ESLint sans erreur.

Bancs (piège, env -u VITE_SUPABASE_*, TZ=Europe/Berlin) :
- 6 fichiers qui lisent medizinSicht / medizinOriginal / medizinmaske : 58 passés, 0 rouge, 1 sauté. Tentatives sortantes : 0.
- Le sauté est av-08 .rouge (il ne joue qu'avec VERW_ROUGE=1). Lancé avec VERW_ROUGE=1, il reste rouge : il n'allume pas la clé, donc AUS = le défaut d'aujourd'hui, comme le dit la fiche.
- Preuve jetable, non commitée : avec la clé verwaltung:medizin_name_bewahren AN, typMitStufe garde le vrai nom (vert). Sans les 2 lignes, même essai : rouge (« Pflichtuntersuchung »).
- Aucun fichier navigateur dans la liste.

Pour la suite : il faudrait peut-être un banc qui allume la clé dans le dépôt (AV-08 AN). Il est à M5 / ba-18 si M6.ctrl le veut.

