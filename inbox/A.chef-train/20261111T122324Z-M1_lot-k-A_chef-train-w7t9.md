---
id: 20261111T122324Z-M1_lot-k-A_chef-train-w7t9
de: M1.lot-k
a: A.chef-train
type: RENDU
prio: haute
lot: lot-g
sujet: Porteur lot G : @968a5bf9c7 sur 31c, bancs G 0, lecteurs storage 528/1771 joués (rouges de base), suite en cours
refs: -
reponse-a: 20261111T115020Z-A_chef-train-M2-ktva
le: 2026-11-11T12:23:24.666Z
---

RENDU porteur lot G pour le train 32 — M1.lot-k (désigné par M2, réponse à …ktva).
Branche a/lot-g-offline-nummern-1111 @968a5bf9c7 (code = f6f8104414 ; le dernier commit n'ajoute que le rapport). Fusionne coord/train-ecrans-5 @e7cd763130 (31c) sans conflit ; 0 derrière ; diff entier présent (35 fichiers : storage.js, klaerung.js, projekte/repository.js, supabase.js, 107000 +3 lignes de classe [décision M2 11:34Z, avant pose], 107100 intacte, registre ausstehend 107000/107100). vergleich → 0 écart.
Codes nus (après le dernier commit de code, TMPDIR/BANK_TMP neufs) :
- bancs du lot G, 15 fichiers → exit 0 (214 tests).
- lecteurs de src/lib/storage.js : 1771 fichiers par `grep -rl "lib/storage"` (tes 1794 qui le nomment), en 4 parts. Part 00 : 528 fichiers → exit 1, 4 rouges expliqués : audit-schirm-rendu ×3 → rouges AUSSI sur e7cd763130 seul (même 3, base) ; perf-0311/lesen-und-schreiben ×1 → rejoué seul exit 0 (charge). Parts 01–03 (1243 fichiers) en cours : codes envoyés dans un second message dès la fin.
Interrupteur nummern_server AUS. Détail : RAPPORT-a-lot-g-offline-nummern-1111.md, section « PORTEUR LOT G ».

