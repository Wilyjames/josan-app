# Interrupteur `lohn:doppelzeile_einmal_1117` — C2, vérification Lohn (17.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:doppelzeile_einmal_1117"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `doppelzeileEinmalAn()` (src/modules/lohn/doppelzeile.js), qui passe par `lohnEntscheidAn` (src/lib/lohnEntscheide1111.js). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord (essai réel R9 paie), puis prod.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| Une personne posée sur deux lignes du même Kasten le même jour (deux fonctions) est payée deux fois : la Zeiterfassung n'en fait qu'une ligne (clause 311), la paie compte les deux Einsätze. Dès que l'unique ligne visible reçoit un relevé, l'alerte « doppelte_stunden » du Prüfassistent se tait. | La première ligne fait foi, comme à la Zeiterfassung : la seconde n'est pas payée (`berechneLohnMonat`), elle porte `lohnDoppelzeile` + `lohnZaehltNicht` à la source (`lohnZaehltMarkiert` : Nachweis, AZK, jours travaillés, Dokumentation, photo Büro), et le Prüfassistent garde l'alerte « doppelte_stunden » (haute), relevé ou non. | calcul de paie | `src/__tests__/lohn-1117/c2-doppelzeile-einmal.test.js` |

Deux Kasten différents le même jour restent deux Schichten. Une Schicht coupée (deux plages) n'est pas concernée.
Pas encore couvert : les agrégats qui reçoivent une liste non marquée par `lohnZaehltMarkiert` (ancienne impression de `src/legacy/App.jsx`, certaines vues Statistik) — ils comptent encore les deux lignes.
Retour en arrière : supprimer l'entrée. L'effet est immédiat ; un mois clos garde ses valeurs.

**Suite du 17.11.2026 (jeton App.jsx)** : l'ancienne impression « Lohnabrechnung » (src/legacy/App.jsx) dressait sa propre liste d'Einsätze et imprimait encore la seconde ligne. Sous la MÊME clé, elle passe sa liste par `ohneDoppelzeilen` (src/modules/lohn/doppelzeile.js) : le bulletin imprimé et le Lohn-Monat disent la même chose. AUS : la même liste qu'avant. Banc : `src/__tests__/lohn-1117/c2-bulletin-liste.test.js`.
