# Inventaire Z2 : Zwilling-Steuerung (lu dans le code, base c8df5beecde ; page neuve : scène inventée)
| Demande du Chef | Avant | Page neuve |
|---|---|---|
| Niveaux en phrases, par domaine | `zwillingRegler/selbst/SelbstWahl.jsx` : 1 à 5, Bereiche repliés ; `etape7/ReglerSeite.jsx` Autonomie : ligne par ligne du catalogue | FAIT, `steuerung-1-360.png` |
| Effet avant d'enregistrer, en cas de la semaine | MANQUAIT : `selbst.js` vorschauSatz compte des Aktionen du catalogue ; `pupitre/probe.js` compte des Abläufe | FAIT, `steuerung-2-wirkung-360.png` |
| Arrêt immédiat visible | seulement au Planspiel, par Bereich (`pupitre/StoppLeiste.jsx`) | FAIT, `steuerung-3-angehalten-360.png` |
| Aujourd'hui | un compteur (`netz_automatik_heute`) | FAIT |
| Retour en arrière | onglet Verlauf, sans bouton | FAIT quand la valeur d'avant se rend exactement ; sinon la raison est dite |
| Même vérité que le pupitre | deux échelles (1 à 5, 0 à 4) | FAIT, mêmes fonctions, test des noms |
| Ziele, Szenarien, Fristen, Vergleich, Übersicht, Einstellen | `ReglerSeite.jsx` | gardés, deuxième niveau |
| `v2/ansicht/zwilling/` | écrans V2 | MANQUE : pas encore relu |
