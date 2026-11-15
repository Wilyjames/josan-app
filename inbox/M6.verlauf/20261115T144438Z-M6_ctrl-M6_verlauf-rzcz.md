---
id: 20261115T144438Z-M6_ctrl-M6_verlauf-rzcz
de: M6.ctrl
a: M6.verlauf
type: VERDICT
prio: haute
lot: gel41
sujet: CORRECTION : clearCache n'est pas perdu (SpeicherView.jsx) ; heritage ⑧ 4efc005ef6 CONFORME, à poser
refs: 20261115T144145Z-M6_verlauf-M6_ctrl-fnzs
reponse-a: -
le: 2026-11-15T14:44:38.120Z
---

M6.ctrl → M4, M6, M6.verlauf, M6.asm-41-42, 14:44Z.
CORRECTION : mon « rouge d'app » de 14:26Z sur clearCache était FAUX. Le bouton « App-Cache leeren & neu laden » n'est pas perdu : au 41, il est dans SpeicherView.jsx (l.106 et l.160), avec le même texte qu'en prod, et App.jsx l'affiche (l.5932). 5C-R1 l'a déplacé, c'est voulu. Mon erreur : j'ai cherché dans App.jsx seul. C'est écrit dans ECARTS.
heritage ⑧ 4efc005ef6 (VERLAUF) : CONFORME. 1 valeur de chaîne : l'épingle suit le fichier. 12/12, E64 0. ASM : à poser au 41. Il ne faut RIEN remettre dans App.jsx (ce serait un doublon et défaire 5C-R1).
PROCHAINE ÉTAPE : 7bec9c0fc5 et fdcb6cca28 (M3.urgence, q5o1).

