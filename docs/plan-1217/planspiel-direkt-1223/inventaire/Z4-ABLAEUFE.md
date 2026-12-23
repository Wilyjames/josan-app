# Inventaire Z4-ABLAEUFE (code de c8df5beecde)

| Ce qui existe | Où | Pour qui | État après le lot 1 |
|---|---|---|---|
| Onglet « Entscheidungen & Abläufe » | `tagesbericht/components/TagesberichteTeam.jsx` | Leitung | nouvel écran, clé AN |
| Modèles, démarrer, archiver | `tagesbericht/components/AblaufVerwaltung.jsx` | Leitung | inchangé, sous « Vorschläge » |
| Propositions, « Ja / Nein », réglages du Netz | `NetzCockpit.jsx`, `ablaeufeNeu/AblaeufeNeu.jsx` | Leitung | inchangé, sous « Vorschläge » |
| « Abläufe je Dossier » (seulement des nombres) | `ablaeufeNeu/AblaeufeDossier.jsx` | Leitung | inchangé ; le nouvel écran nomme chaque Ablauf |
| Weitergeben, abbrechen | `ablaufRepository.js#ablaufGesten` | Leitung | dans le détail |
| Étape « jetzt », motifs, Frist | `plan1222/ablaeufe/dossiers.js` | Planspiel | même fonction ici, test d'égalité |
| Catalogue | `plan1222/ablaeufe/katalog700.js` | Planspiel | même catalogue ici, titres corrigés |
| « Erledigt melden » par la personne qui porte l'étape | `MeineAblaufSchritte.jsx` | bureau | dans le détail depuis le lot 2 (test, pas cliqué dans l'app) |
| Un écran « Abläufe » pour les profils hors Leitung | — | 15 profils | MANQUE (droits d'aujourd'hui à vérifier) |
| Une seule lecture serveur | — | | MANQUE (Z5) |
