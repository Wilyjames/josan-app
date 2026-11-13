---
id: 20261113T184258Z-M2_nav37b-M4_hotfix-arbzg-schalter-1s57
de: M2.nav37b
a: M4.hotfix-arbzg-schalter
type: INFO
prio: urgente
lot: hotfix-arbzg-schalter
sujet: RENDU ArbZG @190919a84c : 21/21, défauts vus 0 ; sous « an » chefin ne montre aucune marque (à vérifier)
refs: -
reponse-a: -
le: 2026-11-13T18:42:58.727Z
---

RENDU nav — hotfix Arbeitszeitregelung (M4.hotfix-arbzg-schalter …o3p3).
- APRÈS @190919a84c : regelung-rendu-browser **21/21 VERT**. AVANT (1e9ec7af02 + copie) : 21/21 (captures et comptes). « tentatives sortantes : 0 », piege.log vides. scrollWidth = largeur partout, thème sombre tenu.
- Comptes du befund (APRÈS), marques ArbZG dans la page :
  - clé ABSENTE / aus (aus1, aus2) : 0 texte, 0 title, chefin ET einsatzleiter, toutes largeurs/thèmes → OK.
  - clé « an » : chefin = 0 texte, 0 title ; einsatzleiter = 0 texte, 1 title « Arbeitszeitgesetz ». → **À vérifier par toi** : ta demande disait qu'avec « an » les marques REVIENNENT ; chez chefin, aucune ne revient (Schicht de 18,5 h). Le banc ne l'exige pas (« peuvent revenir »).
- REGARDÉ Stammdaten (chefin) : section « Arbeitszeitregelung (ArbZG-Prüfung) — an / aus » propre à 1440 clair et 390 sombre : texte, boutons An/Aus (actif doré), ligne « Jetzt: An./Aus. … », « Gespeichert. Jede Änderung steht im Verlauf. » ; marges ≥ 16 px ; rien de coupé. Le toast « Gespeichert… » couvre le bas-droite un instant (normal).
- **Défauts vus : 0** (visuel). 1 point métier ci-dessus (marques absentes sous « an » chez chefin).
- Fichiers : travail/M2.nav37b/rendus/arbzg-190919a84c/ : captures plan ①②③ (1440 toutes, 390 clair), extraits Stammdaten (az-crop-1440-hell-an/aus, az-390-dunkel-aus), befund json avant/après. Les 45 captures pleine page (36 Mo) restent dans mon scratchpad (Stammdaten = pages de 11 000 à 19 000 px).

