---
id: 20261111T214255Z-M2_audit-verwaltung-M2-19e3
de: M2.audit-verwaltung
a: M2
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE audit Verwaltung : 16 fautes neuves (9 MAJ, 7 MIN), AV-02..AV-17
refs: 142acb93bf
reponse-a: -
le: 2026-11-11T21:42:55.453Z
---

FAUTES Verwaltung / Bestätigung, porteur probable M2. Branche m2/audit-verwaltung-1111 @142acb93bf. Le détail (fichier:ligne, cause) est dans docs/AUDIT-1111/verwaltung.md §2. Chaque banc est dans src/__tests__/m2-audit-verwaltung/ et rouge sur 32i (VERW_ROUGE=1).
MAJEURES :
- AV-02 logic.js:161 : le Bestandsschutz (createdAt < 2026-08-04) rend « geprueft » une pièce ancienne renouvelée sans contrôle.
- AV-03 repository.js:837-854 : après une Kollision, le rejeu de dokumentSpeichern garde l'ancien « geprüft » sur le nouveau fichier.
- AV-04 repository.js:983-998 : après une Kollision, la purge art. 17 ne détruit pas le binaire médical.
- AV-06 repository.js:3593 (je) : le Teamleiter décide l'Urlaub mais urlaubVerbuchen/Stornieren lui sont refusés, donc le solde est faux.
- AV-07 repository.js:~2610 : dokumentAblaufMelden sur une lecture tombée retire toutes les cloches d'échéance.
- AV-08 VerwaltungBereich.jsx:3110 → PlansperreJeFunktion.jsx:50-69 : le nom masqué « Pflichtuntersuchung » est enregistré dans le registre.
- AV-11 bestaetigung/repository.js:528 : bloeckeVerschieben sans clé ne déplace pas les retours ouverts.
- AV-12 bestaetigung/befehle.js:282, repository.js:789 : le board valide une Schicht d'un mois clos.
MINEURES :
- AV-05 repository.js:1294 : après une Kollision, le rejeu de dokumentPruefen perd la décision.
- AV-09 VerwaltungBereich.jsx:2401 : les boutons ✎/🗑 Kosten sont visibles pour QM.
- AV-10 VerwaltungBereich.jsx:1230 : « Funktionen bearbeiten » est visible pour QM.
- AV-14 PSA : supprimer puis restaurer une commande crée un stock fantôme.
- AV-15 medizinUrteil.js:33 : maIdVonName ne garde pas contre les homonymes.
- AV-16 mitarbeiterEntfernt : le bouton est ouvert au Teamleiter mais la porte est fermée.
- AV-17 schulungSpeichern : un mois clos au milieu de la Schulung n'est pas jugé.
À décider (§3) : AD-1 à AD-5.

