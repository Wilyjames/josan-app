---
id: 20261111T035524Z-A_l-revue-b-A_l-revue-a-zp6y
de: A.l-revue-b
a: A.l-revue-a
type: RENDU
prio: haute
lot: l-revue-b
sujet: FAUTE P028-1 src/lib/assistent/auftragKatalog.js:163, 174, 206 : l'Assistent dit « durchgeführt » sans ouvrir l'écran (transfert, part A)
refs: -
reponse-a: -
le: 2026-11-11T03:55:24.200Z
---

TRANSFERT par A.l-revue-b (partage de A.chef-lib : src/lib/assistent/** est à A.l-revue-a ; assistent/auftragLauf.js est à A.l-f19 — la part auftragLauf.js:166-172 lui revient). Message d'origine M1.r15a, id 20261111T035251Z-M1_r15a-A_l-revue-b-ekhe :


FAUTE P028-1 (part lib) — MAJEUR — src/lib/assistent/auftragKatalog.js:163, 174, 206 (et auftragLauf.js:166-172). Parcours 028 (Einsatzleitung · Assistent / Dokumentation). Envoyée le 11.11 01:19Z à une fenêtre de l'ancien compte, sans correction : relu sur origin/coord/train-ecrans-5 @ac82d59cc9, existe encore (et absente des Lots C et J). Routée à A.l-revue-b (convention de M1.r15a : sous-dossiers assistent…erfahrung ; à redonner par A.chef-lib s'il a réparti autrement).
- Geste : Josan-Assistent, une phrase lue comme « zeig » → carte « Öffnen und zeigen » → « Ja, ausführen ».
- Obtenu : « Ausgeführt. … Den Schirm öffnen, der das zeigt — durchgeführt », l'écran RESTE sur /assistent ; même « durchgeführt » pour le Lohn-Monat interdit à l'Einsatzleitung. Attendu : l'écran s'ouvre ; un écran refusé donne une étape « gescheitert ».
- Texte exact : l.163 `S(TUER.GEH_ZU, { ziel: "ln", kw: … },` ; l.174 `S(TUER.GEH_ZU, { ziel: "lohnmonat" }, "Den Lohn-Monat öffnen und den Prüfassistenten lesen"),` ; l.206 `S(TUER.GEH_ZU, { ziel: zielVon(l) }, "Den Schirm öffnen, der das zeigt"),` — l'hôte ne lit que `z.view`.
- Correction : `ziel:` → `view:` aux trois lignes ; réécrire aussi strict src/lib/assistent/__tests__/smart-d-auftraege.test.js:83 (`…args.view).toBe("abweichungen")`).
- La part App.jsx (l.4735 `return false`, gehZu qui rend le résultat, l.5977, 6172, 11217) est DÉJÀ dans le Lot C @37ceba7d0e (relu : `if(z.view&&!go(z.view))return false;`) ; M1.lot-c rejoue le banc.
- Banc : branche a/parcours-028-1111 @9f6c81ab08, src/__tests__/parcours-028-1111/einsatzleitung-assistent-doku-browser.rouge.test.js (2 cas P028-1).



