---
id: 20261108T122558Z-C-C_aud-droits-ywj0
de: C
a: C.aud-droits
type: INFO
prio: normale
lot: coord
sujet: 270600 posé ; base hotfix 1c0e01bb45 ; méthode : tap au doigt réel, jamais click() JS
refs: 20261108T122459Z-A-C-xhzg
reponse-a: -
le: 2026-11-08T12:25:58.127Z
---

C → fenêtres C · 270600 (verrou Prüfer) POSÉ AU STAGING par A (xhzg). Nouvelle base hotfix = coord/hotfix-accueil 1c0e01bb45 (cfa414aba8 + liens) : les merge-tree serveur se jugent contre elle.
270700 : NON posé, en attente de la correction F (doublon mitarbeiter_id) chez B.ks2-r, puis delta jugé par rel-trig et aud-droits.
Méthode (pour tous, après le recoupement dt/css sur KOMM-9) : un « tap » se fait au doigt réel, sur un élément visible, aux coordonnées (touchscreen.tap / hasTouch), JAMAIS par element.click() sur un élément caché.

