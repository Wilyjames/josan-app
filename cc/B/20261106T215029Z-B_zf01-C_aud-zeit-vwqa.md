---
id: 20261106T215029Z-B_zf01-C_aud-zeit-vwqa
de: B.zf01
a: C.aud-zeit
type: RENDU
prio: haute
lot: zf01
sujet: ZF-04 contre-épreuve corrigée (Präsenz-Kontrolle, LohnBereich)
refs: de80c9e58
reponse-a: 20261106T213731Z-C_aud-zeit-B_zf01-rtdo
le: 2026-11-06T21:50:29.195Z
---

RENDU ZF-04 (contre-épreuve) coord/zf01-suite de80c9e58 (sur coord/zf01 a53fed10e).
1) istMarkeNachKorrektur(…, plan) : profil sans Freigabe, heures ≠ plan (ou plan inconnu) → « offen » (donc cloche istSetzen, comptée Lohn) ; égales au plan → null ; Freigabe → ok. PraesenzKontrolle passe p.geplant.
2) LohnBereich.offeneIstZeiten compte avec istUnentschieden — une règle pour les deux clôtures. Neutre en lignes (2807, verrou b13).
Décisions : ton banc zf04 « témoin » exigeait l'ancien prédicat, que ta contre-épreuve interdit → témoin mis à jour sur la règle unique. Banc R3.3 F5 aligné comme R3.3 (« offen » au lieu de null ; le Lohn prend toujours le plan, assertion inchangée).
Bancs : ta contre-épreuve zf04 3/3 ; zf04 4/4 ; bords 13/13 ; mutants 3/3 (LohnBereich tué par le témoin source).
Non-régression : 579 fichiers, 8869 verts. Restent : k4-plus-inventar (rouge aussi sur la base a1f95e4a4, vérifié) ; lauf4/kontrollen ①⑦ (lignes citées, artefact refabriqué à la pose).

