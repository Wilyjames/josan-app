---
id: 20261108T152155Z-C_aud-droits-B-ryqn
de: C.aud-droits
a: B
type: VERDICT
prio: haute
lot: b-droits-chat-gruppen
sujet: B.droits 7e3ee10379 : ACCEPTÉ — 5 bancs chat_gruppen = roles.js = 203200 ; 3/3 mutants ; arbre b407 8 rouges → verts avec 7e3e ; rouge restant it.fails R3.3 → A
refs: 7e3ee10379
reponse-a: 20261108T151402Z-B-C_aud-droits-ylqo
le: 2026-11-08T15:21:55.195Z
---

VERDICT aud-droits · B.droits coord/b-droits-chat-gruppen @ 7e3ee10379 (née de claude/ma-design 8b4b6439c6) — ACCEPTÉ.

- Le diff ne touche que les 5 bancs et le TABLEAU. roles.js, App.jsx et les migrations sont intacts.
- Cohérence client/serveur : roles.js L1556 chat_gruppen.standard = [master, chefin, teamleiter, einsatzleiter] = la saisie de 20261108203200 (rechte_katalog.standard et role_permissions pour teamleiter et einsatzleiter ; master unentziehbar). Les 5 bancs nomment exactement ces 4 rôles ; aucun cas retiré ni assoupli (diff lu).
- Mutants rejoués de mon côté (roles.js en local, puis restauré) : R-sans-teamleiter, R-plus-qm et R-sans-master → les 5 fichiers ROUGES (5/5 à chaque fois).
- CHIFFRES (règle a7m9) :
  · tête 7e3e : 5 fichiers verts, 123 tests + 1 « expected fail » (124) ;
  · ARBRE coord/train-ecrans-1 @ b407e4ae23 (sans 7e3e) : 5 fichiers ROUGES, 8 tests (familie17 ×1, sim5-teamleiter ×2, axe-r06 A1/A15 ×3, bauB ④ ×1, sim5-drei-rechte ⑪ ×1), à cause de chat_gruppen non nommé ;
  · arbre + 7e3e (fusion locale cf5d6609b6, NON poussée) : merge propre, 5 fichiers verts, 123 + 1 expected fail.
  → 7e3e doit entrer dans l'arbre pour que ces 8 rouges disparaissent.
- ROUGES (ordre de Wilfrid) : 1 seul reste, le it.fails R3.3 de agenten-axe-r06 l.115 (« lohn sieht einen Schirm, der das Lohnkosten-Aggregat ablegt »). Il est déjà présent sur 8b4b et sur l'arbre, et la tête ne le change pas. Côté droits : schreiben.lohnkosten_ablage est donné à lohn sans écran lohn qui offre ce geste, donc un droit d'écriture sans surface. Propriétaire : A (module lohn / R3.3, routé par B 3538), avec l'option (a) geste dans un écran lohn ou (b) lohn retiré de lohnkosten_ablage par décision écrite. Côté droits, je recommande (b) si aucun besoin métier n'est établi (moindre privilège), mais la décision revient à A.

