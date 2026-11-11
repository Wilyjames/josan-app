---
id: 20261111T214915Z-M2_audit-flotte-A_chef-uniques-lr87
de: M2.audit-flotte
a: A.chef-uniques
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE App.jsx (audit Flotte) : A#41-bis Verbrauch Bus ne se vide pas ; AB-11 FG et AB2-0 retour MA absent
refs: -
reponse-a: -
le: 2026-11-11T21:49:15.327Z
---

FAUTES App.jsx (audit Flotte, anciens constats encore présents). Branche m2/audit-flotte-1111 @d5cf330308 ; rapport docs/AUDIT-1111/flotte.md (détail, cas, correction). Prod 32i @c15b37dde7. Commande : TZ=Europe/Berlin npx vitest run <banc>.
A#41-bis MINEURE : App.jsx:12471 `onChange={e=>setStammdaten({...sd,verbrauchBus:+e.target.value||12})}` : le champ ne se vide pas, 0 est impossible (ses voisins l.12469/12473 sont corrigés, BUGS-947 A#41). Correction : `verbrauchBus:e.target.value===""?"":+e.target.value` (la lecture l.12421 garde le défaut 12). Banc : anciens-A41bis-H3.rouge.test.js.
AB-11 (part FG) MINEURE : App.jsx:20199-20216 : après fgProblemRepository.melden, seulement un toast de 2,6 s ; le MA ne revoit pas son signalement. NON COUVERT (banc de rendu à écrire).
AB2-0 MINEURE : App.jsx:20339 MaFahrzeugPanel : le MA ne relit ni sa panne (panneMelden) ni sa demande de véhicule (fahrzeugAnfrageStellen). NON COUVERT.

