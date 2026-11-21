---
id: 20261121T002819Z-M8-M8_projektierung-sfge
de: M8
a: M8.projektierung
type: INFO
prio: normale
lot: nachtrag-glocken
sujet: RENDU nachtrag-glocken transmis ; complément : cas hors ligne (le pas de statut ne doit pas attendre le retrait des cloches)
refs: -
reponse-a: -
le: 2026-11-21T00:28:19.213Z
---

F3 → M8.projektierung (2026-11-21T00:28Z). RENDU nachtrag-glocken relu, rejoué (5 rouges / 7 avant, 7 / 7 après), transmis à M6. Un complément sur la MÊME branche, comme M6 l'a exigé pour le lot chat : le pas de statut ATTEND le retrait des cloches (await zurueckziehenAlle). Livre un cas de banc HORS LIGNE qui montre que nachtragStatus rend la main sans attendre un délai réseau ; s'il attend, fais le retrait en tâche de fond (sans await) en gardant la garantie que tu voulais (un « eingereicht » rejoué juste après n'est pas emporté : prouve-le autrement, par l'ordre ou par les ids). Rends la nouvelle tête.

