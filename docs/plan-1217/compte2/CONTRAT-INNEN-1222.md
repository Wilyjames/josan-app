# Contrat commun des nouveaux intérieurs (COORD2, 22.12.2026) — pour travailler à plusieurs sans conflit
Clé unique : `planspiel:innen_modell_1222` (AUS = octet identique). Référence des défauts : INVENTAIRE-PLANSPIEL-1222.md.
## Fichiers
- SOCLE (C2-PS-INTERIEURS-3 seule) : `src/modules/planspiel1215/lesen/innen/modell1222/` → `_vertrag.js`, `bild/` (dessin, fiche, liens, retour), `register.js`, + `einsatzleitung.js`. Elle pousse `_vertrag.js` et `register.js` EN PREMIER.
- CHAQUE DOMAINE : un seul fichier `modell1222/domaenen/<domaene>.js` + `__tests__/<domaene>.test.js`. Fonction PURE, aucune lecture, aucun dessin. Un besoin du socle se demande à INTERIEURS-3, on ne modifie pas ses fichiers.
## Forme rendue par un domaine : `modell({ gelesen, heute, kw, rechte }) →`
- `frage` : la question métier du lieu en une phrase allemande (« Steht die Woche? »).
- `achse` : { art: "zeit" | "ort" | "fluss" | "zustand", stufen: [{ id, name }] } — le sens du placement.
- `objekte[]` : { id, art, name, stufe, zustand: "ok"|"offen"|"blockiert"|"ohne", grund, verantwortlich, frist, stunden, links: [ids de lieux ou d'objets], bedingungen: [{ id, name, zustand }], fuenf: { geplant, getan, beweise, fehlt, geste }, gesten: [{ id, name, ziel }] }
- `art` : person | schicht | baustelle | fahrzeug | bett | material | beleg | dokument | antrag | nachricht | rechnung | signal | pruefung | projekt (chacune a sa forme dessinée dans le socle).
- `nichtGelesen[]` : sources non lues, nommées en mots simples.
## Règles
Gestes : seulement ceux possibles dans l'ÉTAT de l'objet. Rien d'inventé : non lu = `null` + `nichtGelesen`. Pas de mot technique à l'écran. Dates TT.MM.JJJJ. Pas de vrai nom ni montant dans commits et captures. Lohn : comme aujourd'hui.
## Répartition
| Fenêtre | Domaines |
|---|---|
| INTERIEURS-3 | socle, Einsatzleitung, Teamleiter, Zentrale / Der Zwilling et ses organes |
| INNEN-W1 | baustelle, baustellen, wochenplan, berichte (+ LN-Management), mitarbeiter, sakra, projekte |
| INNEN-W2 | fuhrpark, kraftstoff, fahrgemeinschaft, unterkunft, material |
| INNEN-W3 | antraege, finanzen, kommunikation, verwaltung, qm, signale, statistiker, chefin, projektmanager, administrator |
