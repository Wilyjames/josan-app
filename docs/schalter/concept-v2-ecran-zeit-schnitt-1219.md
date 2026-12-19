# concept:v2_ecran_zeit_schnitt_1219 — V2 · Bildschirm Zeit: Liste zur Bezugszeit und Prognosefehler je Horizont (compte 2, C2-SEUL-ZEITBAND, I122)

**Clé** : `read_from["concept:v2_ecran_zeit_schnitt_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Il faut AUSSI le moteur `read_from["concept:v2_zeit_audit13_1219"] = "an"` (fiche `concept-v2-zeit-audit13-1219.md`) et
l'écran zeit lui-même : `concept:v2_ecran_zeit_1219` + `concept:v2_zeit_genau_1219` (fiche `concept-v2-ecran-zeit-1219.md`),
monté sur la bande Wochenplan V2 (`concept:v2_ecran_wochenplan_1217`). Lue par `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx`
(`v2ZeitSchnittAn()`). Aucune migration, aucune écriture, aucun appel réseau.

**Profil** : Sichtbar für jedes Bürokonto, das den Wochenplan V2 sieht (Geschäftsführung, Disposition, Bauleitung, Büro);
ein Mitarbeiter-Konto sieht nur sich selbst; keine Namen, keine Abwesenheitsgründe, keine Orte von Mitarbeitern, kein Lohn.

**Concept** : ch. 13.1 (le curseur temporel agit sur la liste, les résultats et les hypothèses) et 13.4 (mesure de l'erreur
par horizon, contre une référence simple). Rapport : `docs/plan-1217/compte2/audit/AUDIT-FINAL-RESTE.md`, lignes 13-09
(`zeitSchnitt` sans appelant) et 13-32 (`fehlerJeHorizont` sans appelant). Les deux fonctions de `zeit/audit13.js` sont
appelées telles quelles : le moteur n'est pas modifié.

**AN** — dans l'écran Zeit, sous « Prognose gegen Ist » :
- 13.1 « Liste zur Bezugszeit » : le bouton de vue (Rückblick 7 Tage · Jetzt · 24 Std. · 7 · 30 · 90 Tage) coupe aussi la
  liste. En Rückblick, l'écran montre ce que Josan savait à cet instant ; les corrections reçues plus tard sont listées à
  part (« Später eingegangen, getrennt gezeigt »). En Vorausschau, il montre veröffentlichter Plan, Planentwurf et Annahme,
  jamais confondus. Un résultat absent s'affiche « nicht gemessen ».
- 13.4 « Prognosefehler je Horizont » : mittlerer Fehler, Verzerrung, Anteil auswertbar für 24 Std., 7, 30, 90 Tage und
  darüber, jeweils gegen die Referenz „letzte vergleichbare Woche“; Horizont ohne Fall → « nicht gemessen ».

**Données** : sans `concept:v2_echte_daten_1217` → la copie de référence (`ansicht/zeit/kopie.js` : `kopieSchnitt`,
`kopieFehlerFaelle`, inventées, bandeau « Kopie », instant fixe Mo 14.12.2026 18:00 Berlin). Avec les données réelles →
« Liste: nicht gelesen » et chaque horizon « nicht gemessen » : aucune ligne ni aucune erreur inventée, tant qu'aucune
source datée n'est raccordée. BESOIN COMPTE 1 : un lecteur réel des lignes de plan datées (eingang, stand, ersetzt) et des
prévisions enregistrées avec leur Ist.

**Valeurs par défaut posées (sources)** :
- Vue de départ : « Jetzt » (la même que l'écran zeit, concept 13.1).
- Horizons : `zeit/zeitachse.js` `HORIZONTE` (24 Std., 7, 30, 90 Tage) + « über 90 Tage » (`audit13.fehlerJeHorizont`) ;
  une prévision à moins de 60 min compte dans « 24 Std. ».
- Référence : « letzte vergleichbare Woche » (concept 13.4, `zeitachse.fehlerMasse`).
- Ligne sans état de plan → « Annahme » (concept 13.1, `audit13.zeitSchnitt`).
- Signaux : aucun nouveau signal créé par ce lot (rien à ajouter à `signale1216/signalPlan.js`).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne calcule ni n'affiche de paie ; aucun montant, aucun motif
d'absence, aucune ville.

**Rückweg** : clé absente ou ≠ « an » (ou moteur audit13 AUS) → l'écran zeit rend exactement le même HTML qu'avant (identique à l'octet), sans
nœud ni calcul (prouvé par le banc). En base : rien n'est écrit, aucune migration ni table. Après l'arrêt de la clé, rien
ne reste et rien n'est à défaire.

**Banc** : `src/modules/v2/ansicht/zeit/__tests__/zeit-schnitt-1219.test.jsx` (UTC + Europe/Berlin) ; Chromium 390 et 1280 :
`src/modules/v2/ansicht/__tests__/c2-zeit-schnitt-1219.test.jsx`.
