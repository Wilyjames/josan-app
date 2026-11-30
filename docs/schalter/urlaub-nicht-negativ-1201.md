# urlaub:nicht_negativ_1201 — cases Urlaub : Anspruch et Genommen ≥ 0

**Décision de la propriétaire (30.11, bus inbox/M3/20261130T211331Z-M3alt-M3-dec4.md §A.3).** Anspruch et Genommen : nombres négatifs interdits (min 0, refus à la saisie). Übertrag : le négatif reste permis (un congé pris en avance se reporte). Nouvelles saisies seulement.

**Ce que fait la clé (client seul ; pas dans ETAT-CIBLE, règle t12).**
| Valeur | Effet |
|---|---|
| absente / autre que `"an"` | comme hier : aucune borne |
| `"an"` | les cases Anspruch et Genommen de l'Urlaubskonto (VerwaltungBereich) reçoivent `min="0"` : ZahlFeld refuse « -2 » à la frappe (message, Speichern grisé, la valeur d'avant reste). Übertrag : aucune borne. |

**Aucune valeur stockée relue ni réécrite.** Si la valeur d'OUVERTURE d'une case est déjà négative, la borne ne s'applique pas à cette case (sinon ZahlFeld la jugerait illisible au blur et rendrait "" au formulaire, qui l'écrirait). Aucun calcul de paie ne change → cmp IDENTIQUE.

**Allumer.** `update public.app_config set value = value || '{"urlaub:nicht_negativ_1201":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'urlaub:nicht_negativ_1201' where key = 'read_from';`

**Bancs.** `src/__tests__/mobil-b/urlaub-nicht-negativ.test.js` ; `zahlfeld-urlaub.test.js` et `audit18-abwesenheit-rest.test.js` (épinglages de la ligne mis à jour).
