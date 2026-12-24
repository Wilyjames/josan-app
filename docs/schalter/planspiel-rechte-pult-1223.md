# `planspiel:rechte_pult_1223` : Rechte in der Planspiel-Seite selbst (23.12.2026)

Ort: `public.app_config`, `key = 'read_from'`, Eintrag `"planspiel:rechte_pult_1223"`. Nur `"an"` schaltet ein; **geliefert: aus** (fehlt).
Wirkt nur, wenn auch `planspiel:rechte_1223` an ist. Diese ist in der Produktion schon an; darum hat dieser Teil einen eigenen Schlüssel.

**Der Chef liest und genehmigt jede Änderung an Rechten. Vorher nicht einschalten.**

Betroffen: Steuerpult, Stopp, « Einstellen », Regelkreis, « Was wäre wenn » und die Lesungen der Seite.

| | aus (heute) | `"an"` |
|---|---|---|
| Lesen: Einstellungen, Autonomie, Abläufe | Geschäftsführung und Administrator | das ganze Büro; was der Server nicht gibt, bleibt « nicht gelesen » |
| Soll, Abläufe, Motoren, « Wieder starten » | Knöpfe bei der Geschäftsführung | nur der Administrator, wie der Server es schon verlangt |
| Fristen, Vertretungen, Zuständigkeiten | Geschäftsführung und Administrator | dazu die Einsatzleitung |
| Anhalten | Geschäftsführung | Geschäftsführung und Administrator |
| Satz ohne Recht | mehrere Sätze | « Nur ansehen. Freigeben kann der Administrator. » |

Keine Migration, kein Eintrag in `role_permissions` ändert sich: der Server prüft wie heute.

**Reihenfolge**: App, Zustimmung des Chefs, dann Schlüssel.

**Rückweg**: Schlüssel entfernen, wirkt beim nächsten Öffnen.

**Empfehlung: warten auf die Zustimmung des Chefs.**

Bank: `src/lib/__tests__/planspielRechtStadt1223.test.jsx`.
