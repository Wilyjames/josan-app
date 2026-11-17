# Interrupteur `lohn:urlaub_arbeit_mit_ist_1117` — B1, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:urlaub_arbeit_mit_ist_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `urlaubArbeitMitIstAn()` (src/lib/lohnSchalter1117b1.js), qui passe par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| « Le travail l'emporte » (`arbeitsTageVon`, nachweis.js) juge la porte D2 sans le pointage. Une Schicht pointée dont le constat de Durchführung est encore ouvert est payée par la paie, mais ne compte pas comme jour travaillé : l'Urlaub accordé ce jour-là est payé EN PLUS. | `arbeitsTageVon` lit le pointage (Ist, décompte) comme la paie : ce jour est un jour travaillé, l'Urlaub n'y est pas payé. Sans pointage, rien ne change. | **Montant de paie** | `src/__tests__/lohn-1117/b1-urlaub-arbeit-mit-ist` (AN et AUS) |

Couvert : Lohn-Monat, ligne d'un Mitarbeiter, Nachweis (écran, PDF, série), AZK, Sammel-PDF, Verlauf.
PAS encore couvert (ces écrans ne reçoivent pas le pointage) : le compte de congés affiché (Verwaltung, vue MA, aperçu de la Genehmigung), l'avis « Arbeit statt Urlaub », la paie Büro (`buero.js`), la Statistik (`firmenkosten.js`), l'outil LN-Abgleich, et l'ancienne impression Lohnabrechnung de `src/legacy/App.jsx`.

Retour en arrière : supprimer l'entrée (ou la mettre à autre chose que `"an"`). L'effet est immédiat, sans aucune donnée à reprendre.
