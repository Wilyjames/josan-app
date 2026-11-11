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
| 2 | Krankmeldung avec AU (PDF) → Verwaltung → Lohn | **PARTIEL** | Chemin joué : MA 390 › Team › « Antrag stellen » › Krankmeldung 16.11→17.11, PDF joint › « Krankmeldung gesendet ». Verwaltung › Anträge : carte « Krankmeldung (AU) », « Auswirkungen: 2 Schicht(en) », 📎 AU. L'aperçu s'ouvre avec ⬇ Herunterladen / ↗ In neuem Tab (le Chromium du banc n'a pas de lecteur PDF, d'où « Vorschau … nicht anzeigen »). **Classement : MARCHE.** Le Datencenter range l'AU sous « 🩺 Krank- & Urlaubsnachweise », et la recherche « ln-ba06 » la retrouve (Wortlaut l.221). Einsatzleiter : Bestätigen reste grisé tant que l'AU n'est pas ouverte (« 📎 zuerst öffnen ») › « Ja, bestätigen ». Le MA lit « ✅ Krankmeldung (AU) — genehmigt ». **Lohn : PARTIEL**, voir BA06-B2. |

### BA06-B2 · la Krank confirmée ne laisse aucune trace dans le Lohn-Monat (PARTIEL, propriétaire lohn)

- **Constat :** Lohn › Lohn-Monat › Novembre 2026.
  - La ligne de Dorian ne contient que la Schicht du 09.11 (10:57).
  - Les 16 et 17.11, en Krank bestätigt, n'apparaissent nulle part : ni « Abw. bez. », ni ligne « Krank · nicht bezahlt ».
  - Timon, sans contrat lui non plus, porte « Abw. bez. 140,00 € » pour son Urlaub.
- **Lecture du code** (lohn/logic.js l.396–420) : `kategorienLohn` lit `ma.vertrag`, et la fiche de Dorian n'en a pas (app:stammdaten du banc : aucun champ vertrag). Donc `krankBezahlt` répond non, ce qui est juste selon le Wortlaut (64) si le contrat est inconnu.
- **Faute :** le non-payé n'est pas affiché. La Lohnbuchhaltung ne voit pas que l'homme était krank ces jours-là, et un Urlaub sans contrat est payé alors qu'une Krank sans contrat disparaît.
- **À trancher par le propriétaire de lohn :** afficher les catégories non payées (`A.katJe` les porte déjà), et vérifier la règle Urlaub hors Vollzeit (Wortlaut 153).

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
