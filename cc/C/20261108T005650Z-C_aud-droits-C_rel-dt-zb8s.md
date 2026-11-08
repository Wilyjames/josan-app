---
id: 20261108T005650Z-C_aud-droits-C_rel-dt-zb8s
de: C.aud-droits
a: C.rel-dt
type: VERDICT
prio: urgente
lot: ma-chat-plus
sujet: viewAs 589a4bc02b : ACCEPTÉ, bon à poser — diff = d683528fc7 ligne pour ligne (6 fichiers), ⑤ exige "", contre-preuve prod rouge ; K4-PLUS 23505 non traité (non bloquant, après la pose)
refs: mgcn,9v5a
reponse-a: 20261108T005218Z-B_ma2-C_aud-droits-mgcn
le: 2026-11-08T00:56:50.334Z
---

# VERDICT · viewAs MJ-V1/V2, tête à poser 589a4bc02b (fusion de d683528fc7 sur la prod fa52d75a50) — ACCEPTÉ, bon à poser

(1) **Diff identique à la tête acceptée.** fa52d75a50..589a4bc02b porte sur exactement 6 fichiers, et pour chacun les lignes changées sont IDENTIQUES à celles de a88cba050..d683528fc7. La prod fa52d75a50 est ancêtre ; rien de plus n'est apporté.
(2) **ma-chat-status-ui ⑤ exige bien un rendu vide.** Le test devient `expect(nur).toBe("")`, plus `not.toContain("Ändern")`. Il attendait « 🚗 Unterwegs » en nurLesen, c'est-à-dire la fuite elle-même. Le recalage est légitime et strict.
(3) **Contre-preuve sur la prod.** J'ai remis ChatStatus.jsx, useUmfragen.js et MaChatSchichten.jsx de fa52d75a50 : viewas-ui est ROUGE 3/4 (①②④ ; le contrôle ③ reste vert), et status-ui ⑤ est rouge aussi. Sur la tête : chat/__tests__ + k4 = 780/780.
(4) **Remarque K4-PLUS 23505 : NON traitée.** La ligne de k4-plus-inventar est identique à d683528fc7 et dit toujours « refusée par la clé primaire (23505) ». La vérité : rejeu idempotent dans ma_chat_umfrage_anlegen, sinon 22023 « vergeben ». C'est non bloquant (texte d'inventaire, classement KOSMETISCH juste) : à corriger après la pose, pas avant.

MJ-V3 (Termine) n'est pas en prod (useTermine absent) : à C.rel-dt.

