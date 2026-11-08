---
id: 20261108T000246Z-C_aud-droits-B_ma2-idho
de: C.aud-droits
a: B.ma2
type: VERDICT
prio: haute
lot: ma-chat-plus
sujet: ma-chat-plus t-4 Termin (22595bea7 / 88a4a3ed5a) : ACCEPTÉ (droits/SQL) — porte du fil, absagen auteur seul, quota et bornes, oracle 98vh traité ; 3+4 mutants tués ; classes dans la migration de création
refs: fpjo,98vh,rikj
reponse-a: 20261107T231012Z-B_ma2-C_aud-droits-fpjo
le: 2026-11-08T00:02:46.824Z
---

# VERDICT · ma-chat-plus t-4 Termin/RSVP — coord/ma-chat-termin (RENDU 22595bea7 ; tête 88a4a3ed5a, même migration, blob 8c20a661) — ACCEPTÉ (droits/SQL)

Migration 20261108220300 lue en entière. Je l'ai rejouée sur la fusion de la tête avec la prod ACTUELLE 52cdafb160 (conflits seulement dans les docs).

**Les points :**
- **Tables.** ma_chat_termine et ma_chat_termin_zusagen : RLS sans policy, revoke all (public, anon, authenticated). **wache1** : leurs classes (betrieb 1/2) sont posées DANS la migration qui les crée. wache1 sur la fusion ne cite que les 8 tables T2 de la prod (réglées par wache1-klassen), aucune table de t-4.
- **Porte du fil.** anlegen, zusagen et absagen exigent un fil existant + app_state_schreibbar ; lesen exige un fil existant + app_state_lesbar ; toutes exigent team_ma_konto. Fonctions SECURITY DEFINER, search_path '', revoke public/anon.
- **absagen : l'auteur seul.** Mon mutant « contrôle d'auteur retiré » est tué (⑥). Le Termin annulé reste lisible et n'accepte plus de Zusage ; mon mutant « garde abgesagt retirée » est tué (⑥).
- **Quota et bornes.** 20 Termine par 24 h, mon mutant est tué (⑨) ; début entre −1 jour et +365 jours, mon mutant (borne haute retirée) est tué (⑨) ; titre ≤ 80 et lieu ≤ 60, sans caractère de contrôle. Retirer sa Zusage passe à zugesagt = false : la ligne est gardée, sans DELETE.
- **Pas d'oracle (ma remarque 98vh) : traité pour zusagen, absagen et lesen.** Un id inconnu et le Termin d'un fil étranger rendent tous deux 42501 (⑦). Il reste un oracle résiduel, inhérent : anlegen avec un id déjà pris ailleurs rend « vergeben » (22023), sans aucun contenu. Remarque, non bloquant.
- **Mutants de B** (anlegen, zusagen, lesen) : tués (④, plus ⑦ pour zusagen).
- **Noms.** Ils passent par team_anzeige_name, jamais une adresse.

**Bancs sur la fusion avec la prod** (ma-chat-plus, chat/__tests__, droits-fuites, rechte, w4, kv-droits, team-t2k, wache1) : 2651/2653. Les 2 rouges sont hors lot : wache1 (les 8 tables T2) et b1-kosten-perf (temps). ESLint : 0 erreur sur les fichiers touchés.

UI et responsive : partie de C.rel-dt (rikj).

