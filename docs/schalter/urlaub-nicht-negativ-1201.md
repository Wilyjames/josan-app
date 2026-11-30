# urlaub:nicht_negativ_1201 — cases Urlaub : Anspruch et Genommen ≥ 0

**Décision de la propriétaire (30.11, bus inbox/M3/20261130T211331Z-M3alt-M3-dec4.md §A.3).** Anspruch et Genommen : nombres négatifs interdits (min 0, refus à la saisie). Übertrag : le négatif reste permis (un congé pris en avance se reporte). Nouvelles saisies seulement.

**Ce que fait la clé (client seul ; pas dans ETAT-CIBLE, règle t12).**
| Valeur | Effet |
|---|---|
| absente / autre que `"an"` | comme hier : aucune borne |
| `"an"` | les cases Anspruch et Genommen de l'Urlaubskonto (VerwaltungBereich) reçoivent `min` = min(valeur d'ouverture, 0) (`"0"` en général) : ZahlFeld refuse « -2 » à la frappe — la case montre « -2 » en rouge (`aria-invalid`, « Mindestens 0 »), le brouillon revient aussitôt à la valeur d'avant la saisie (onChange de cette valeur) ; au blur la case reprend cette valeur et dit « Mindestens 0 — Wert unverändert ». **Speichern n'est PAS grisé** (UrlaubTab ne passe pas `onGueltig`) : il reste offert et enregistre la valeur d'avant, jamais le négatif. Übertrag : aucune borne. |

**Aucune valeur stockée relue ni réécrite.** Si la valeur d'OUVERTURE d'une case est déjà négative, la borne de cette case est cette valeur (telle que la case l'affiche) : elle-même passe, rien en dessous (voir Nachbesserung f1). Aucun calcul de paie ne change → cmp IDENTIQUE.

**Allumer.** `update public.app_config set value = value || '{"urlaub:nicht_negativ_1201":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'urlaub:nicht_negativ_1201' where key = 'read_from';`

**Bancs.** `src/__tests__/mobil-b/urlaub-nicht-negativ.test.js` ; `zahlfeld-urlaub-ereignisse-chromium.test.js` (Nachbesserung f3) ; `zahlfeld-urlaub.test.js` et `audit18-abwesenheit-rest.test.js` (épinglages de la ligne mis à jour).

## Nachbesserung (01.12, réserves M3 f1 + f2 + f3)

**f1 — la case déjà négative.** Le lot posait AUCUNE borne sur une case dont la valeur stockée était négative : « -9 » passait sur un « -3 ». Désormais `urlaubMinNull` rend min(valeur stockée, 0) : `"0"`, ou la valeur stockée négative telle que ZahlFeld l'affiche et la relit (six décimales ; « -0.1234567 » → `-0.123457`), pour qu'elle passe sa propre borne au blur. Plus bas : refusé (« Mindestens -3 »). Entre elle et 0, ou au-dessus : accepté. Rien de stocké n'est réécrit : ouvrir, toucher, quitter la case n'émet aucun onChange. AUS : `undefined`, comme hier.

**f2 — ce que voit l'utilisateur (le texte d'avant disait à tort « Speichern grisé »).** ZahlFeld ne grise un bouton que par `onGueltig`, et UrlaubTab (VerwaltungBereich.jsx, cases Anspruch/Genommen) ne le passe pas. Pendant la frappe hors borne : la case garde le texte tapé en rouge avec « Mindestens 0 » (ou « Mindestens -3 »), et le brouillon reçoit la valeur d'avant la saisie (ZahlFeld.jsx, branche « HORS BORNES » de onChange) ; « - » seul est une frappe en cours (rien n'est dit ni émis). Au blur : la case reprend la valeur d'avant, message « … — Wert unverändert ». Speichern reste actif et enregistre la valeur d'avant.

**f3 — banc des événements, vrai Chromium.** `src/__tests__/mobil-b/zahlfeld-urlaub-ereignisse-chromium.test.js` (outil mod-gemeinsam-1111/_chromium.js) : frappe « - » puis « -3 », collage « -2,5 », signe moins U+2212, blur, case stockée « -3 » (« -9 » refusé, « -1 » accepté, ouvrir/fermer sans émission) — texte vu, aria-invalid, message et journal onChange, AUS contre AN.
