# zwilling:ort_im_rang_1213

**Clé** : `read_from["zwilling:ort_im_rang_1213"] = "an"` (AUS par défaut). Lot N4, 13.12.2026, ligne 203 du tableau final
(M4.5, raccordements 3/6/7 : logement et matériel « affichés mais ne changent pas le rang »).

**AN** : dans le brouillon de la SEMAINE du Planungsassistent (`vorschlaegeNachWirkung`), les lignes portent sur des
chantiers différents. Ce qui tient au lieu y pèse donc dans le rang :
- un logement qui manque déjà au lieu (sauf si le lit est déjà compté contre la personne pour un long trajet) ;
- du matériel pas prêt au lieu.

Chaque effet du lieu pèse 3 : moins qu'un effet contraire propre à la personne (10), plus qu'un trajet inconnu (1). La
raison le dit : « Weiter hinten wegen des Orts: … ». Le rang des candidats d'UNE Schicht (`wirkungsRangliste`) ne change
pas : là, il n'y a qu'un lieu, qui vaut vraiment pour tous.

**AUS** : le rang d'hier.

**Code** : `src/modules/zwillingRegler/r36/klassement.js`. **Banc** : `d-konzept-zeilen.test.jsx` (203).
**Retour** : `read_from` sans la clé.
