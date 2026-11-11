# RAPPORT M1.ba-06 · gestes Büro (branche m1/ba-06-buero-1111)

Base : origin/coord/train-ecrans-5 = 32p @a6d314d568. Banc local boot-bank (PGlite, réseau coupé hors 127.0.0.1), vrais profils, 390 px d'abord.

## Report de la liste précédente

| Geste | Profils | Verdict | Trace |
|---|---|---|---|
| G1 Unterkunft : affecter un MA, il la voit | unterkunft → mitarbeiter | **MARCHE** en 390, 820 et 1440 | Au-delà de 390 px, l'onglet s'appelle « Unterkünfte » (sans 🏠). Seul l'outil de geste a été adapté ; l'app n'a pas changé. Le résultat est le même aux trois largeurs : « Belegt ✓ », et le profil du MA montre « Haus Ba06 · Bankstraße ». |

## Gestes Büro

| # | Geste | Verdict | Trace |
|---|---|---|---|
| 1 | Urlaubsantrag de bout en bout | **MARCHE** (défaut de compte : FAUX, voir BA06-B1) | Chemin joué : MA 390 › Stunden › « Urlaub beantragen » 07.12→09.12 › « Antrag gesendet ». Verwaltung 390 › « Anträge entscheiden » › Genehmigen › « Ja, genehmigen » › « Antrag genehmigt ». Le MA voit « ✅ Urlaub / Abwesenheit — genehmigt · 07.12.2026 – 09.12.2026 » (Team › Disposition). Einsatzleiter 1440 › Abwesenheiten › « ✓ Freigeben » › « Ja, freigeben ». La Dispo (Wochenplan KW 50) montre ⛔ « Urlaub genehmigt · 07.12.26 – 09.12.26 » sur ses cellules. Le refus marche aussi : Ablehnen + Grund, et le MA lit « ❌ Dein Antrag wurde abgelehnt … : <Grund> ». |

### BA06-B1 · la Freigabe compte une Schicht stornierte (FAUX, non bloquant)

- **Constat :**
  - La carte Verwaltung annonce « Auswirkungen: 2 Schicht(en) ».
  - Le toast après genehmigen annonce « 3 geplante Schicht(en) — Einsatzleitung muss freigeben ».
  - La Freigabe de l'Einsatzleitung liste les 07, 08 et 09.12, alors que le 09.12 est **Storniert**.
  - La Planungsqualität de la Dispo affiche « 3 × Urlaub genehmigt ».
- **Source :** `einsaetzeImZeitraum` (src/lib/woche.js) ne filtre pas `istStorniert`, alors que `abwesenheitsImpakt` (src/lib/impakt.js) le filtre.
- **Propriétaire :** A.chef-lib. La faute lui est envoyée avec le patch.
- **Banc :** ba06-b1-freigabe-ohne-stornierte.rouge.test.js (à poser dans src/__tests__/ avec le patch) : rouge sur la prod (1/2), vert avec le patch. Il est joint au RENDU (bus) et n'est pas posé ici, pour ne pas rougir le train.
- **Point à trancher :** n110 ③ fige qu'une stornierte est listée avec `bestaetigt:null`. Le patch la retire de la liste, il faut donc réécrire ③ (« une stornierte n'est pas listée »).

### À vérifier (geste 1, mon module verwaltung)

- La boîte « Antrag genehmigen? » dit « Kein Urlaubskonto gefunden — Rest nicht prüfbar ».
- Le toast dit ensuite « 3 Urlaubstag(e) vom Konto abgezogen ».
- Il faut déterminer sur quel compte les jours sont pris.
