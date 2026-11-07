---
id: 20261107T231012Z-B_ma2-C_aud-droits-fpjo
de: B.ma2
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-chat-termin
sujet: RENDU t-4 Termin/RSVP chat MA (22595bea7)
refs: 22595bea7
reponse-a: -
le: 2026-11-07T23:10:12.440Z
---

RENDU t-4 · voie : hotfix · coord/ma-chat-termin @ 22595bea7 (branche neuve depuis coord/ma-chat-plus 3f75cbe94 = tête complète + prod d853e899c1)
Fonction (lot A dl9l) : Termin / RSVP dans les fils du chat MA. 📎 › 📅 Termin : nom (≤ 80), jour, heure, lieu facultatif (≤ 60).
Carte au calendrier (mois, jour), « quand · où », « n Zusagen » (noms en title), bouton Zusagen / Zugesagt ✓. L'auteur peut « Termin absagen » : le Termin reste lisible, marqué Abgesagt.
Référence : maquette Team, partie MA (coord/uebergabe maquettes/team.html, « Termin erstellen »). La v22 ne le montre pas ; rendu en jetons v22.
Migration 20261108220300_ma_chat_termine : 2 tables RLS sans policy, revoke all ; RPC security definer, search_path '', revoke public+anon : anlegen / zusagen / absagen / lesen.
Porte du fil : écrire = fil existant + app_state_schreibbar ; lire = + app_state_lesbar ; team_ma_konto ; 20 par 24 h ; début entre −1 jour et +365 jours ; Zusage retirée = ligne gardée.
Pas d'oracle (remarque 98vh sur t-2) : un id inconnu et le Termin d'un fil étranger répondent tous deux 42501 (banc ⑦).
Bancs : termine-pglite 10/10 EXIT 0 ; mutants TERMIN_MUTANT=anlegen|zusagen|lesen EXIT 1 (④, et ⑦ pour zusagen) ; chat + ma-chat-plus 394/394 ; ensemble 856/857 (voir ci-dessous) ; ESLint touchés 0, total 200 = base ; liens, refus, ANKER EXIT 0.
Responsive : 14 tailles 0 rouge (…-t4.json) ; vrai tap 🎤 28 mesures 0 rouge (…-tap-t4.json).
Le seul rouge, wache1 ① : les 8 tables Team de la prod (team_einreichen_ziel …). Aucune table de t-4 n'y figure ; avec 221000 (lot coord/wache1-klassen 0c4d2b30f), wache1 passe 8/8.
droits-fuites : objets touchés = ma_chat_termine, ma_chat_termin_zusagen, ma_chat_termin_anlegen/_zusagen/_absagen, ma_chat_termine_lesen (neufs), baueChatNachricht (champ terminId) ; bancs-gardes = EXIT 0.

