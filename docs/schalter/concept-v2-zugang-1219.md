# concept:v2_zugang_1219 — V2 · Fingerziele ≥ 2.75rem auf allen V2-Bildschirmen (compte 2 ; C2-ZUGANG F12, C2-LANGSAM F17 ; clé posée par C2-ROUGES-BASE)

**Clé** : `read_from["concept:v2_zugang_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an.**
Lue par `src/modules/v2/ansicht/zugang.js` (`v2ZugangAn`) ; appliquée par `V2Stil` (`src/modules/v2/ansicht/Teile.jsx`, ligne existante
complétée) et par la feuille de la Lage (`src/modules/v2/ansicht/lage/V2LageVoll.jsx`, lignes existantes complétées).

**Profil** : alle Profile, die schon einen V2-Bildschirm sehen (dieselben Rechte wie der jeweilige Bildschirm); kein eigenes Recht, keine Namen, keine Beträge.

**Rückweg** : clé absente ou ≠ "an" → `ansicht/stil.js` et `ansicht/lage/stil.js` sont ceux de la base, la chaîne de la Lage garde son
style en ligne : app identique à l'octet (bancs `src/modules/v2/ansicht/__tests__/zugang-1219.test.jsx` et
`src/modules/v2/ansicht/warum/__tests__/warum-dossier-aus-1218.test.jsx`). Rien en base : aucune donnée, aucun stockage, aucune migration.

## Ce que fait la clé
- Au téléphone (≤ 37.5em) ou au doigt (pointeur grossier) : boutons, `summary` et rôles bouton des écrans `.v2e` mesurent au moins 2.75rem.
- Au doigt : petits boutons (`v2e-knopf[data-klein]`, pastilles de verdict, choix, heure de la crise) à 2.75rem de haut.
- Lage : segments, « Umfang », chips à 2.75rem (au lieu de 2.5rem) ; la liste de la chaîne passe en classe (plus de style en ligne).
- À la souris sur grand écran : rien ne change.

## Valeurs par défaut posées (sources)
| Valeur | Défaut | Source |
|---|---|---|
| Hauteur minimale d'une cible | 2.75rem (44 px CSS) | WCAG 2.5.5 ; bancs `c2-zugang-1219-chromium`, `langsam-daumen-1219-chromium` |
| Seuil téléphone | 37.5em de large, ou `pointer:coarse` | C2-ZUGANG (d5ad28b54b) |

Lohn/Projekte : manuell, auf Wunsch des Chefs — cette clé ne touche ni la paie ni les projets. Paie : rien lu, rien écrit.
