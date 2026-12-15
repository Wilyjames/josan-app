# hotfix:lv_huelle_gemessen_1215 — le faux 0 de la tuile LV-Hülle (Zwilling · Projekte), 15.12.2026

**Clé** : `read_from["hotfix:lv_huelle_gemessen_1215"] = "an"` — AUS par défaut. Clé client, **sans migration**.
Module pur : `src/lib/hotfixLvHuelle1215.js` (`LV_HUELLE_SCHALTER`, `lvHuelleAn`, `lvGemessen1215`, `lvHuelle1215`), sous `try` :
ne lève jamais, rend la valeur d'aujourd'hui en cas de doute.

**Rückweg** : clé absente ou ≠ "an" → `lvHuelle1215` rend son entrée telle quelle (même objet) : l'app d'aujourd'hui, à
l'octet (banc AUS `src/modules/zwillingRegler/verhalten/__tests__/lv-huelle-gemessen-1215.test.js`, comparé à la base).

## Le défaut
`projekteBefund` (`src/modules/zwillingRegler/verhalten/projekteZwilling.js`) affichait « 0 Hülle reicht nicht » et
« Alle Projekte bleiben in ihrer LV-Hülle » même quand la LV-Hülle d'aucun projet n'était mesurée (pas de Soll/LV, pas
d'Ist lisible, pas de prévision). R7 de hotfix:chiffres_ressourcen_1215 ne couvrait que l'absence de prévision.

## Ce que fait la clé (AN)
- Un projet est **mesuré** s'il a un Stand (Ist lisible), un Soll, et de quoi trancher : déjà dépassé, une prévision, ou
  le chantier fini.
- Aucun projet mesuré → tuiles « Hülle bis zum Ende » et « Nachtrag-Bedarf » : **nicht gemessen** (jamais 0), ton neutre ;
  titre « LV-Hülle nicht gemessen (0 von N Projekten mit Soll, Ist und Prognose) » (ou « kein aktives Projekt ») ; plus de
  « Alle Projekte bleiben … ».
- Une partie mesurée → les chiffres ne portent que sur les mesurés, avec « x von y Projekten gemessen » ; le calme dit
  « Die gemessenen Projekte bleiben bis zum Ende in ihrer LV-Hülle (x von y Projekten gemessen) ».
- Tout mesuré → inchangé (le 0 est alors juste).
- La 3e tuile (« Funktion außerhalb LV », mesurée au plan) ne change pas. Rendu : `ZwillingBefund.jsx` inchangé
  (ProjekteZwillingPanel, monté dans ProjekteBereich).

Fichier existant : `projekteZwilling.js`, 5 lignes COMPLÉTÉES, aucune ajoutée.
