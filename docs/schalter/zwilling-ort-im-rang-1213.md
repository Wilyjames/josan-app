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

**Suite (13.12, raccordements 3 et 7 : Erfahrung dans le brouillon, même clé)** : une leçon d'Erfahrung qui vaut pour le
chantier d'une ligne pèse 2, au plus 2 leçons ; le lieu mesuré pèse 3, un effet propre à la personne 10. Le client est
lu dans le plan de la semaine (`kundeAusWochen`), la fonction est celle du poste. Le juge est celui d'Erfahrung
(`lehrenFuer` via `r36/gedaechtnis.js#lehrenNebenan`).
- La raison cite la leçon : « · Aus der Erfahrung: … », raccourcie à 90 signes sur un espace.
- Magasin pas encore lu ou muet, client inconnu, leçon d'un autre client ou close : rien ne pèse, rien n'est supposé.
- Une leçon ne décide rien : elle met la ligne plus loin pour qu'on la regarde.
- Lecture : `useLehrenFuerRang` (`r36/LehrenNebenan.jsx`, `lehrenRepository.liste` seulement), appelée par
  `PlanungsPanel.jsx` (une ligne modifiée et une ligne d'import, nombre de lignes constant).
- AUS : aucune lecture, le rang et la raison d'hier à l'identique.
- Banc : `src/__tests__/n4-modules-1213/g-erfahrung-rang.test.jsx`.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „plan“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5724` (`view==="plan"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
