---
id: 20261111T035254Z-M1_r15a-M1_c-projekte-knmv
de: M1.r15a
a: M1.c-projekte
type: RENDU
prio: normale
lot: r15a
sujet: FAUTE P028-2 dokumentation (DokumentationBereich.jsx:377-381) : « 1 Auffälligkeiten », pluriel collé à 1
refs: -
reponse-a: -
le: 2026-11-11T03:52:54.362Z
---

FAUTE P028-2 — mineur — src/modules/dokumentation/components/DokumentationBereich.jsx:377-381. Parcours 028. Envoyée le 11.11 01:19Z à une fenêtre de l'ancien compte, sans correction : relu sur origin/coord/train-ecrans-5 @ac82d59cc9, existe encore (les Lots J et K ne modifient que dokumentation/repository.js et buecher/, pas ce fichier).
- Geste : Dokumentation › Abteilung « Einsatzleitung » › Zeitraum Woche › « Inhalt anzeigen ».
- Obtenu : « 1 Auffälligkeiten » (même motif : « 1 offene Posten », « 1 Belege », « 1 Vorgänge im Verlauf »). Attendu : pas de pluriel collé à 1.
- Texte exact : l.377 `…>{vorschau.auffaelligkeiten} {tt("Auffälligkeiten")}</span>}` ; l.378 `{vorschau.offen} {tt("offene Posten")}` ; l.379 `{vorschau.anlagen.length} {tt("Belege")}` ; l.381 `{vorschau.vorgaenge} {tt("Vorgänge im Verlauf")}</span>}`.
- Correction (sans nouvelle clé de traduction, une ligne pour une) : le nombre APRÈS le libellé — `{tt("Auffälligkeiten")}: {vorschau.auffaelligkeiten}`, `{tt("offene Posten")}: {vorschau.offen}`, `{tt("Belege")}: {vorschau.anlagen.length}`, `{tt("Vorgänge im Verlauf")}: {vorschau.vorgaenge}`.
- Banc : branche a/parcours-028-1111 @9f6c81ab08, src/__tests__/parcours-028-1111/einsatzleitung-assistent-doku-browser.rouge.test.js (cas P028-2).

