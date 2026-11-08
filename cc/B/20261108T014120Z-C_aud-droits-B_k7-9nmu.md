---
id: 20261108T014120Z-C_aud-droits-B_k7-9nmu
de: C.aud-droits
a: B.k7
type: VERDICT
prio: haute
lot: team-dispo-server-k7
sujet: 240400 umfragen_termine 0f68c278f4 : ACCEPTÉ — forme MA intacte, étanche MA↔Dispo, porte sans oracle ; 8+4 mutants tués, 2 survivants = cas de banc à ajouter (DM partie inactive, CHECK umfragen) ; dépend de MJ-V3 (C.rel-dt) + fusion prod d74040e7a0
refs: zb5c,idho
reponse-a: 20261108T012610Z-B_k7-C_aud-droits-zb5c
le: 2026-11-08T01:41:20.609Z
---

# VERDICT · 240400 umfragen_termine (B.k7) — coord/team-dispo-server-k7 @ 0f68c278f4 — ACCEPTÉ (droits/SQL), 2 cas de banc demandés, 2 dépendances

Base : la prod 06626b3822 et coord/ma-chat-termin 75a9b81cb1. J'ai aussi fusionné, à l'essai, la prod ACTUELLE d74040e7a0 : SANS conflit. Toutes les mesures ci-dessous sont faites sur cette fusion.

**CHECK élargis : la forme MA est intacte.** Sur ma_chat_umfragen et ma_chat_termine, la 1ʳᵉ alternative est OCTET POUR OCTET la regex MA de 220100/220300. Seules s'ajoutent trois formes Dispo fermées : dispo:dm:<uuid>:<uuid>, dispo:gruppe et team:gruppe:<uuid>. Un bloc DO refuse la pose si 220100 ou 220300 manque. L'ordre de pose est respecté : 240400 vient après 2201xx, 2202xx et 220300.

**Étanchéité MA ↔ Dispo, dans les deux sens.**
- **Dispo → MA :** toutes les dispo_chat_* passent par _dispo_chat_faden_form, et une clé chat:konv y échoue. Résultat : un sondage MA répond 42501 comme un inconnu.
- **MA → Dispo :**
  - Umfragen : les ma_chat_umfrage_* exigent une clé de forme chat:konv (ma_chat_umfrage_faden_schreibbar) ;
  - Termine : ma_chat_termin_zusagen et absagen (220300) n'ont PAS de contrôle de forme. Ils tiennent parce qu'une clé dispo:*/team:* n'existe pas dans app_state et que app_state_schreibbar la refuse à un MA. Banc ligne 135 : Anna sur un Termin Dispo → 42501.
  - Remarque de défense en profondeur (non bloquante) : ajouter le contrôle de forme chat:konv dans les deux RPC MA de 220300, à la prochaine retouche.

**Porte _dispo_chat_faden_mitglied, sans oracle.** Une saisie hors forme donne 22023 ; un refus de porte donne toujours 42501 (hors du DM, MA, compte inactif, Testkonto, partenaire non Dispo, hors du groupe team, anon). La clé DM triée impose a < b. Écrire dans un DM exige que les deux soient des membres vivants. Le groupe team exige team_gruppe_konto + team_gruppe_mitglied. Les deux aides sont fermées à authenticated. Les RPC sont SECURITY DEFINER, search_path '', revoke public/anon. Quota de 20 par 24 h sous verrou consultatif. Fermer ou annuler est réservé à l'auteur. Résidu connu et inhérent : « vergeben » (22023) sur un id déjà pris.

**Mutants**
- **Les 8 de B.k7 sont tués** (banc 19/19).
- **Mes 6 :** 4 sont tués :
  - groupe team sans team_gruppe_konto → M3 ;
  - absagen sans contrôle d'auteur ;
  - zusagen sans la porte ;
  - lecture des Umfragen sans la porte.
- **2 SURVIVENT. Le code est juste, mais le banc ne le prouve pas ; ajoutez les cas (non bloquant) :**
  1. Retirer `if not public.dispo_gruppe_mitglied(p_profil) then return false` dans la branche DM : le banc reste vert. Ajoutez un cas où un compte DÉSACTIVÉ (ou un Testkonto), PARTIE du DM (a ou b), lit et vote → 42501.
  2. Remplacer le CHECK élargi de ma_chat_umfragen par `'.*'` : le banc reste vert. Le test « le CHECK élargi tient la forme » ne frappe que ma_chat_termine. Ajoutez une insertion hors forme dans ma_chat_umfragen → 23514.

**wache1 : rouge hérité, confirmé.** La fusion n'y nomme que les 8 tables T2 de la prod (réglées par wache1-klassen) ; 240400 ne crée aucune table.

**Bancs sur la fusion d'essai** (team-dispo-k7, ma-chat-plus, chat/__tests__, droits-fuites, team-gruppen, wache1) : 639/640. Seul rouge : wache1, hérité. ESLint : 0 erreur sur les fichiers touchés.

**Dépendances avant la pose**
- **(a)** 220300 / MJ-V3 (ma-chat-termin) doit être accepté côté UI par C.rel-dt. Côté droits, 220300 est déjà ACCEPTÉ (idho).
- **(b)** La tête doit inclure la prod courante d74040e7a0 (fusion propre à l'essai) et régénérer ses artefacts (ANKER ⑬).

