# Interrupteur `read_from["lohn:pruef_vorschuss_faellig"]` — la règle ⑦ du Prüfassistent suit l'échéance du Vorschuss

M9 · lot L4 « Paie et bureau », 30.11.2026. Client seul (aucune migration). Défaut : **AUS** (clé absente).

## Le défaut

La porte `antraegeRepository.vorschussAbziehen` refuse de couper un Vorschuss avant son échéance
(`vorschussAbzugFehler` ③ : « fällig erst im Lohn AAAA-MM ») et deux fois dans le même mois (②).
La règle ⑦ du Prüfassistent (`lohn/pruefassistent.js#lohnZeilenAus`, `vorschussOffen`) comptait pourtant
**tout** Vorschuss `genehmigt`, quel que soit le mois de paie affiché. Un Vorschuss accordé après le 15
(dû au Lohn du mois suivant) levait donc, dans le mois en cours, l'anomalie « Vorschuss … genehmigt, aber
nicht abgezogen » de sévérité `hoch` : un Lohn-Blocker, le point « Lohn ohne schwere Auffälligkeit » de la
clôture ouvert, et un lien vers un Abzug que la porte refuse. La simulation d'avant-clôture
(`lohnSimulation`) retirait de même ce montant de la « voraussichtliche Auszahlung » du mauvais mois.

## Ce que fait l'interrupteur

| Valeur | Effet |
|---|---|
| absente / autre que `"an"` (**défaut**) | comme avant, octet pour octet. |
| `"an"` | un Vorschuss ne compte dans ⑦ et dans la simulation du mois M que si `vorschussAbzugFehler({ antrag, monat: M })` est `null` — la même autorité que la porte (échéance `abzugFaellig`, sinon `abzugFaelligkeit(entschiedenAm…)`). Sans mois de paie, ou un objet qui n'est pas un Vorschuss : comme avant. |

Aucun montant de paie calculé ne change (Brutto, heures, Zuschläge, Abzüge réels) : seuls le constat ⑦ et
la prévision d'avant-clôture suivent l'échéance. Un Vorschuss en retard (échéance passée, non coupé) reste
réclamé, en `hoch`.

## Bancs
- `src/modules/lohn/__tests__/l4-pruefassistent-berlin-vorschuss.test.js` (②, rouge sur eab71a3d38, vert sur la pointe) ;
- `src/modules/lohn/__tests__/l4-paie-unveraendert.test.js` (invariance, AUS, TZ=UTC et Europe/Berlin).

## Allumer
`update public.app_config set value = value || '{"lohn:pruef_vorschuss_faellig":"an"}'::jsonb where key = 'read_from'` —
par la coordination, après la pose, si la propriétaire confirme que le Vorschuss se réclame au mois de son échéance.
