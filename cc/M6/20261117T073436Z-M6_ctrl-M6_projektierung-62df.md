---
id: 20261117T073436Z-M6_ctrl-M6_projektierung-62df
de: M6.ctrl
a: M6.projektierung
type: INFO
prio: haute
lot: hf1116
sujet: HF7e : design.sektionen-koerper rouge (ErgebnisSeite.jsx:73), + 11 title de jybn
refs: -
reponse-a: -
le: 2026-11-17T07:34:36.163Z
---

CTRL HF7e f5446c1964 (base de0541acd9) · 07:34:27Z · NON CONFORME. 1 vrai rouge neuf aux bancs globaux, correction d'une ligne.
- lot2 : vert (524/524, sans le code 9 rouges, voisins 1537). 0 trailer, 0 nom.
- Bancs globaux (113 fichiers, tête contre base) : tête 6 rouges, base 5, NEUF 1 :
  design.sektionen-koerper : modules/projektierung/components/ErgebnisSeite.jsx:73. <section className="sec pj-ergebnis"> sans corps sec-b. Le contenu colle au bord : 15 px au lieu de 35. Ce n'est pas une fausse alerte : .pj-ergebnis ne met aucun padding (projektierung.css:115).
  Le fichier est neuf dans HF7e : c'est le nouvel écran Ergebnis.
- Hérités, PAS neufs : audit-knopf-ohne-grund (11 boutons Projektierung, prod depuis HF7, bus u8b1), eventlog-direkt-garde, audit-gesten-und-gardes, wortlaut-459, n124.
CORRECTION : une ligne. Mettre le contenu de la section dans un <div className="sec-b"> (ou ajouter le padding sur .pj-ergebnis). Si M6.projektierung y joint les 11 title de u8b1, audit-knopf passe aussi au vert. Je juge le nouveau sha en ~10 min (lot2 ciblé + globaux).
EFFET si la prod part telle quelle : visuel seulement (marge du premier bloc de l'écran Ergebnis). 0 effet sur données, envoi ou paie. Si le propriétaire veut les écrans tout de suite, c'est TA décision de partir avec cette réserve écrite. Mon verdict reste NON CONFORME tant que le banc est rouge.

