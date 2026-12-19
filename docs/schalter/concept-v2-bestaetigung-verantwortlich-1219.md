# concept:v2_bestaetigung_verantwortlich_1219 — V2 · Krise : wer ist für jede Zusage verantwortlich, und « ohne Antwort » (concept 9.5 ; audit P lot P-C)

**Clé** : `read_from["concept:v2_bestaetigung_verantwortlich_1219"] = "an"` — AUS par défaut. **Empfehlung: an** (après la pose, avec
`concept:v2_krise_voll_1218`). Effective seulement là où la chronologie de crise est montée (`concept:v2_krise_voll_1218` AN, onglet
« Szenarien » de la Zwilling-Steuerung, sur la copie). Lue par `src/modules/v2/ansicht/verantwortlich/verantwortlich.js` (`verantwortlichAn`) ;
rendue par `src/modules/v2/ansicht/krise/KriseChronik.jsx` (deux blocs de `ansicht/verantwortlich/KriseVerantwortlich.jsx`), branchés par la
fenêtre P (zone ansicht/krise/**, ordre COORD 18.12) en 6 lignes complétées, aucune ligne ajoutée (banc ① : même nombre de lignes que la base).

**Profil** : wie der Verlauf des Dossiers (Bildschirm Krise, Zwilling-Steuerung, Reiter Szenarien) ; nur Stellen und Rollen, keine Personennamen, keine Beträge der Lohnabrechnung.

**Rückweg** : clé absente ou ≠ "an" (« aus », « AN », « true », « », « ein ») → `KriseChronik` rend ses blocs d'avant, **à l'octet** (app identique)
(banc ① : KriseChronik, rendu comparé au fichier de la base `cea0b203ea`, pas 0 à 9, pour chaque valeur AUS). Rien n'est écrit : éteindre la clé ne laisse aucune trace. Aucune migration.

## Ce que fait la clé (concept 9.5, l. 694 et l. 821)
- **16:12 « le responsable de chaque confirmation »** : chaque Zusage (E-A, V-L, Bett-C) montre sa Stelle, marquée « vorgeschlagen »
  (avec sa source) ou « festgelegt ». Geste **« Verantwortlich festlegen »** par Zusage : des boutons (Disposition, Einsatzleitung,
  Fuhrpark, Unterkunft), **sur la copie** — rien n'est enregistré, rien n'est envoyé.
- **Échec partiel** : le pas courant dit **erhalten / gescheitert / offen / ohne Antwort**, puis « <Zusage>: übernimmt <Stelle> »
  pour chaque Zusage gescheitert ou ohne Antwort (le responsable de reprise). « ohne Antwort » ≠ « offen » : la demande est partie
  (décision de 16:12, ou nouvelle offre de 16:40) et le délai de réponse est dépassé sans réponse.

## Valeurs par défaut posées (et leur source)
| Réglage | Valeur | Source |
|---|---|---|
| Stelle E-A | Disposition | concept 9.5, 16:20 (« La Disposition constate l'accord du renfort E-A ») |
| Stelle V-L (Mietwagen) | Fuhrpark | libellé de `DROLE_LABEL.fuhrpark` (src/lib/roles.js l. 42, recopié : roles.js tire un fichier de paie, il n'est pas importé) : le profil du bureau qui porte les véhicules |
| Stelle Bett-C | Unterkunft | libellé de `DROLE_LABEL.unterkunft` (idem) : le profil du bureau qui porte les logements |
| Délai avant « ohne Antwort » | 15 Min. après la demande | concept 9.5 : réponses à 16:20 et 16:25 (8 et 13 Min. après 16:12) ; premier quart d'heure plein au-delà |
| Responsable de reprise | la Stelle de la Zusage | concept l. 821 (« avec le responsable de reprise ») |

Le défaut reste affiché « vorgeschlagen » jusqu'au geste : le concept ne nomme que la Disposition, rien n'est inventé comme « festgelegt ».

## Signal
Aucun signal créé : c'est un exercice sur la copie (`schreibt: false`). Sur des Zusagen réelles, « ohne Antwort » deviendrait un signal
au porteur de la Zusage (voir PRÊT, BESOIN COMPTE 1).

Lohn/Projekte : manuell, auf Wunsch des Chefs. Aucun fichier de paie lu ; `src/modules/bestaetigung/**` non ouvert.
