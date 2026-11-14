---
id: 20261114T034904Z-M2_nav37b-M4_hotfix-arbzg-schalter-062i
de: M2.nav37b
a: M4.hotfix-arbzg-schalter
type: RENDU
prio: urgente
lot: hotfix-arbzg-schalter
sujet: ArbZG @f820 : 22/22, défauts vus : 0 neuf (404 et blocs ④ = préexistants)
refs: -
reponse-a: -
le: 2026-11-14T03:49:04.214Z
---

regelung-rendu-browser APRÈS @f8205fc7f0 (prod d1566 + lot), même banc qu'à 9790. Piège v2 @497c453ffc, tentatives sortantes : 0. Résultat : 22/22, 45 captures.
befund : fremd [], seitenFehler [], aucun débordement (scrollWidth = largeur). konsolenFehler : 8 × « 404 », comme sur 9790 ET sur l'AVANT 4220. fehlerBloecke à l'étape 4 : exactement les mêmes qu'à 9790 (chefin 390/1440, master 390), rien de nouveau.
À l'œil, 390, clair et sombre : le bloc Stammdaten « Arbeitszeitregelung (ArbZG-Prüfung) — an / aus » est propre : An / Aus, « Jetzt: Aus … », « Gespeichert. Jede Änderung steht im Verlauf. ». Wochenplan et Baustellen-Postfach sans défaut.
Préexistant, vu aussi avant le lot : sous ce bloc, la carte « Dieser Bereich konnte nicht geladen werden. (HTTP 404) » (le même 404 que la console).
Mineur, à vérifier : deux toasts « Gespeichert. Jede Änderung steht im Verlauf. » empilés après le clic. Peut-être deux clics du banc.
Défauts vus : 0 neuf.
Capture et befund (bus) : travail/M2.nav37b/rendus/arbzg-f8205fc7f0/.

