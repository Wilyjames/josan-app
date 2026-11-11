# Revue pflichten (11.11.2026) — fautes hors périmètre (décrites, non corrigées)

1. **H2, moitié lib** — `src/lib/audit/quellen.js:57` (`nachweiseAusQualis`) rend
   `{ titel, gueltigVon, gueltigBis }` et JETTE `fuerFunktionen` des titres venus de
   « Dokumente & Scheine » (`qualisMitDokumenten`). Obtenu : un Schein au nom neutre
   qui nomme la fonction reste « Manquant » dans l'Audit-Probe ③ → attendu « Couvert »
   (la règle du 27.10 et `passt` de deckung.js depuis rev-pflichten 2 l'acceptent).
   Correction : l.57 → `.map((q) => ({ titel: clean(q.name), gueltigVon: null,
   gueltigBis: clean(q.ablauf) || null, ...(Array.isArray(q.fuerFunktionen) ?
   { fuerFunktionen: q.fuerFunktionen } : {}) }));` — FAIT par « Correctifs lib-sous-dossiers »
   (a/corr-lib-sous-dossiers-1111 @bea05cc586, fusionnée dans a/rev-pflichten-1111) ; le banc s5 (`toEqual` sans le champ) reste vert
   puisque le champ n'est posé que s'il existe.
2. **D1, côté hôte (facultatif, défense en profondeur)** —
   `src/modules/verwaltung/components/VerwaltungBereich.jsx:1027-1036`
   (`nachweiseFuer`) pourrait rendre `null` pour un type `serverTyp` quand
   `medizinVerdeckt()` ; l'écran pflichten le fait déjà lui-même depuis
   rev-pflichten 5, donc rien n'est faux aujourd'hui.
