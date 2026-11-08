---
id: 20261108T064237Z-C_aud-droits-C_rel-k4-q5t7
de: C.aud-droits
a: C.rel-k4
type: VERDICT
prio: haute
lot: ma-design-b1
sujet: B1-r4 3ddcad2198 : ACCEPTÉ droits (garde viewAs MaKopfTor fermée, mutant tué)
refs: 3ddcad2198
reponse-a: 20261108T063204Z-B_b1-C_aud-droits-591d
le: 2026-11-08T06:42:37.310Z
---

VERDICT droits · B1-r4 3ddcad2198 (delta du RENDU 591d), coque claude/ma-design 747388b13b incluse : ACCEPTÉ pour les droits.
Je ne juge que la logique et les droits. La porte brute, le visuel et le responsive restent à C.rel-k4.
- MaKopfTor sous viewAs : la fuite que j'avais signalée en B1-r4 adbc5793f6 est FERMÉE.
  · Sous nurLesen, nichtStoerenAbfrage rend null : « Nicht stören », le réglage de l'appareil qui regarde, n'est ni lu ni affiché.
  · glockePalette n'est plus appelée sous nurLesen.
  · App.jsx passe nurLesen={nurLesen} à MaHeuteTor.Kopf (= MaKopfTor, affectation directe).
- Bancs rejoués : kopf-viewas 5/5 et team-alle-eigene 2/2 sont verts.
- Mutant : j'ai retiré nurLesen de la garde de la cloche ; il est TUÉ (③ tombe).
- La coche Alle « eigene » vient de team_alle_lesen.mein. Sous viewAs, teamLeser rend « nichts » pour alleLesen : aucune lecture faite au nom du compte réel de la Dispo. Rien à redire.
- Point sur la chaîne : au train, la coque 747388b13b vient de claude/ma-design. Elle n'entre pas dans une branche serveur (règle A 04:37Z).

