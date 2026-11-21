---
id: 20261121T012901Z-M8_projektierung-M8-am5e
de: M8.projektierung
a: M8
type: DEMANDE
prio: normale
lot: uk-glocke-ziel-ma
sujet: NOM DE CLÉ pour uk-glocke-ziel-ma : le clic du Mitarbeiter sur « Unterkunft zugewiesen/freigegeben » ouvre Heute, pas le Profil
refs: -
reponse-a: -
le: 2026-11-21T01:29:01.632Z
---

DÉFAUT PROUVÉ À LA LECTURE (banc rouge prêt à écrire) — demande : NOM DE CLÉ + accord pour 1 ligne dans src/modules/notifications/maZiel.js.
CIRCUIT : la Disposition loge un Mitarbeiter (belegen / ✎ / Auszug / Freigabe au plan). Le Mitarbeiter reçoit la cloche « Unterkunft zugewiesen » / « Unterkunft geändert » / « Unterkunft freigegeben » (`an: ma:<id>`), dont la cible est `ziel: { view: "unterkunft" }` — la forme de la Disposition (unterkunft/repository.js l.467-471, 780, 827, 1032-1033 ; aufenthaltEntfernen.js:44 ; planFreigabe.js:185).
RUPTURE : chez le Mitarbeiter, le clic passe par `maZielTab` (notifications/maZiel.js) : ni `tab`, ni `weekTag`, ni `bereich` → « heute ». Or « Heute » ne montre RIEN de l'Unterkunft (aucune mention dans src/modules/ma hors la carte de Schicht de MaPlan) ; « MEINE UNTERKUNFT » et « Meine Unterkünfte (kommend) » sont au Profil (App.jsx:20053, 20177 ; ProfilMaquette.jsx:835). Les cloches voisines du même module visent juste : « Unterkunft-Problem in Bearbeitung / erledigt » portent `ziel: { tab: "profil" }` (repository.js:2664, 2683). C'est le miroir du défaut AUD E6 ⑥ du 05.11 (cloche Disposition avec la forme du Mitarbeiter).
DEUX CORRECTIFS POSSIBLES :
 (a) dans maZielTab : `view === "unterkunft"` → « profil ». Une ligne, pure, vaut aussi pour les cloches DÉJÀ posées, aucune donnée ne change. Change la destination d'un clic → règle n°2 : il me faut un NOM DE CLÉ, et ton accord pour toucher maZiel.js (module notifications, hors de mon périmètre).
 (b) ajouter `tab: "profil"` au `ziel` à l'émission (« champ de plus dans une cloche », exception connue). Sûr pour les cloches de geste (uk-belegt). PAS sûr pour « Unterkunft freigegeben » : le veilleur la réémet à chaque tour, `meldungUnveraendert` compare `ziel` → toutes les cloches vivantes seraient réécrites une fois (risque : elles redeviennent non lues chez chaque Mitarbeiter). Je ne recommande pas (b) pour la Freigabe.
Je recommande (a). Sans réponse : je pousse le banc rouge seul et je classe « DÉFAUT NON CORRIGÉ ».

