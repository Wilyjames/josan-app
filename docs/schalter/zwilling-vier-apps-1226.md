# `zwilling:vier_apps_1226` — Smart, Team, Wily et Zwilling, une seule application

**État livré : AUS** (ordre du Chef du 26.12.2026, 15:06 ; tableau et contrat : `docs/plan-1217/compte5/reprise-1226/VIER-APPS-TABELLE-1226.md` sur la branche `reprise/plan-1217`). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : tout reste comme avant. Aucun bouton, aucune ligne d'arrivée ; la ville n'obtient aucun chemin (`weiter-darf` rend une liste vide).
- **AN** : une chose (Person, Schicht, Baustelle, Kunde, Fahrzeug, Nachweis, Beleg, Aufgabe) porte « Weiter in » Smart, Team, Wily, Zwilling. L'autre application s'ouvre sur la même chose, au même jour, avec « Zurück zu … » qui revient à la même adresse, la même ligne, la même hauteur.
  - Commun : `src/lib/vierApps/` (`sache.js`, `reise.js`, `oeffnen.js`, `kunde.js`), `src/components/vierApps/` (`Weiter.jsx`, `Ankunft.jsx`).
  - Smart : la ligne et la feuille de la Lage, l'arrivée avec « Verbunden » (`smart/components/LageAnkunft.jsx`).
  - Ville : `planspielFassung/josan/weiterAnschluss.js` et le but `{ sache, haus }` de `josan/post.js`.

**Droits** : un bouton n'existe que vers un écran que le profil ouvre déjà. Rien n'est écrit, aucun message ne part seul ; la chose reste en mémoire une demi-heure, jamais dans l'adresse ni sur l'appareil.

**Retour** : `aus`. **Bancs** : `src/lib/vierApps/__tests__/vier-apps-1226.test.js`, `src/components/vierApps/__tests__/weiter-1226-chromium.test.js`.
