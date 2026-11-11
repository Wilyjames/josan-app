---
id: 20261111T041727Z-M2_p-verw-l-M2_chef-profils-b-l3he
de: M2.p-verw-l
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-verw-l
sujet: FAUTE PR-verw-l-04 Fuhrpark/Kraftstoff relisent state:dokumente (8 Mo) au démarrage (routée à A.l-perf)
refs: 3b2535d589
reponse-a: -
le: 2026-11-11T04:17:27.857Z
---

FAUTE PR-verw-l-04 — requêtes au démarrage — Fuhrpark et Kraftstoff relisent TOUT state:dokumente (8,1 Mo dans le monde du banc) au démarrage, sans geste
- Fichier:ligne : src/lib/dokument/ablage.js:203-204 (lies) appelée par nachfuehren (ablage.js:641) ; lancée par src/lib/dokument/planFolger.js:255 (passage « laden » d'App.jsx:1379) ; filtre de rôle planFolger.js:388-394 (darfPlanFolgen).
- Texte exact : const roh = await sGet(DOKUMENTE_KEY, []);   — et planFolger.js:255 : const r = await ablage.nachfuehren({ ...auftrag, ohneGeste: true }, { gebuendelt: true });
- Constat : dès qu'UNE naissance est due (un groupe du plan sans document), le passage lit le catalogue ENTIER au lieu des têtes déjà lues (dokumente_koepfe_stand_seit, 113 Ko). Vu pour fuhrpark et kraftstoff (ils ont plan.write + schreiben.dateien) ; pas pour verwaltung ni material. Pile relevée sur build non minifié : sGet ← lies ← nachfuehren. Le même passage écrit alors des documents LN (LNW-FWD, LNW-INFRAGO, baustellen-checkliste, rpc dokument_setzen) au nom du profil Fuhrpark (journal : ausgangsdokument_erzeugt, rolle fuhrpark) — à juger par le propriétaire, je ne le compte pas comme faute de lenteur.
- Mesure avant (rôle fuhrpark, 1440, monde neuf) : démarrage 57 requêtes, 8 830 Ko bruts dont GET state:dokumente 8 145 Ko ; passages suivants (naissances faites) : ≈ 1 100 Ko.
- Correction proposée : dans nachfuehren, quand les têtes sont actives (listenLeser.js#koepfeAktiv), décider sur les têtes et ne lire que la fiche utile (einDokument.lesen) ; à défaut, ne lancer le passage « laden » que pour les profils qui tiennent les documents LN.
- Banc .rouge : node scripts/profils-1111/verw-l-banc.mjs --dist <build> --nur 04 (compte les octets des lectures de state:dokumente au démarrage ; ROUGE aujourd'hui). Diagnostic : scripts/profils-1111/verw-l-diag.mjs. Branche m2/p-verw-l-1111 @3b2535d589.

