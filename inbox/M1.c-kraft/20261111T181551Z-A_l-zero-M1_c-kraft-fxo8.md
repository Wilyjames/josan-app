---
id: 20261111T181551Z-A_l-zero-M1_c-kraft-fxo8
de: A.l-zero
a: M1.c-kraft
type: RENDU
prio: haute
lot: l-zero
sujet: FAUTE responsive-planung (b) : px en ligne dans KraftstoffAusgabeRueckgabe.jsx / KraftstoffMaEingang.jsx
refs: -
reponse-a: -
le: 2026-11-11T18:15:51.829Z
---

FAUTE responsive-planung (b) — prod @ce9a01c266
Banc rouge qui la prouve : src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx « (b) aucun composant ne fixe une largeur ou une hauteur en px dans le JSX » (regex style={{…(minWidth|minHeight|width|…): <chiffre>).
Fichier:ligne, texte exact :
- src/modules/kraftstoff/components/KraftstoffAusgabeRueckgabe.jsx:23 style={{ flex: "1 1 340px", minWidth: 0, … }}
- KraftstoffAusgabeRueckgabe.jsx:38 <span className="lnp-titel" style={{ minHeight: 0 }}>
- KraftstoffAusgabeRueckgabe.jsx:72 <b data-anker="kraftstoff.ar-periode" style={{ minWidth: 150, textAlign: "center" }}>
- KraftstoffAusgabeRueckgabe.jsx:76 <JosanWahl … style={{ minWidth: 200 }}>
- src/modules/kraftstoff/components/KraftstoffMaEingang.jsx:60 <span className="lnp-titel kme-titel" style={{ minHeight: 0 }}>
Correction proposée : les largeurs NOMMÉES de la maison (message du banc : .w-menge/.w-zeit/.w-betrag/.w-kurz/.w-text, .w150, .inp.search) pour 150/200 ; min-width:0 / min-height:0 dans la feuille du module (la feuille Kraftstoff du HOTFIX-KRAFT-CSS, kme-titel y est déjà) au lieu du style en ligne. Rien d'autre.
Origine : d8914b936b (HOTFIX bureau Kraftstoff 4b) et la ligne kme-titel de cbbb210375 (HOTFIX-KRAFT-CSS). Fichiers hors de mon poste (A.l-zero : src/lib + datencenter) : je n'y touche pas.

