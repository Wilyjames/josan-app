# zwilling:premium_ueberall_1213

**Clé** : `read_from["zwilling:premium_ueberall_1213"] = "an"` (AUS par défaut). Z1, lot D1 (13.12.2026) : demande de la
propriétaire « tous les écrans du Zwilling 1000 fois plus premium » (registre D12). Clé client seule, aucune migration,
aucun appel serveur neuf, aucune donnée neuve lue : les écrans gardent leurs lectures et leurs gestes, seul le rendu change.

## Le langage commun

`src/modules/zwillingRegler/premium/` : `stil.js` (feuille `zp-`, jetons de l'app seulement, échelle de police) et
`Teile.jsx` (en-tête de section, chiffre fort, chaîne, statut par forme et couleur, action principale, repli des éléments
sans activité, état vide, état d'échec). Un « non mesuré » ne s'affiche jamais comme 0 (`ZpZahl`/`ZpHeld` : `wert == null`
→ « nicht gemessen »). Les mêmes pièces servent à HOTFIX 3 (Regler) et HOTFIX 4 (Digitaler Zwilling).

## AN

| Écran | Fichier branché (une ligne) | Rendu premium |
|---|---|---|
| Mitarbeiter · bande et tiroir « Mein Zwilling » | `raccord7/MaZwilling.jsx` | `premium/MaZwillingPremium.jsx` |
| Mitarbeiter · carte « Mein digitaler Zwilling » sans fonction | `maHeute/components/MeinZwillingPlatz.jsx` | `premium/MeinZwillingMaPremium.jsx` |

(Le tableau est complété écran par écran ; voir le rapport `docs/z1-rapports/d1-premium-zwilling-1213.md`.)

## AUS

Chaque écran rend exactement le rendu d'hier (banc `d1-premium-1213.test.jsx`, partie ②) ; la feuille `zp-` n'est pas posée.

## Bancs

`src/modules/zwillingRegler/__tests__/d1-premium-1213*.test.jsx` ; `design.klassen-existieren` (lit `premium/stil.js`) ;
`design.schrift-einheitlich`. Scène : `src/modules/zwillingRegler/__tests__/browser/d1.html` (`?v=…`, `?p=0` clé éteinte, `?dark=1`).

## Allumer / retour

```sql
update public.app_config set value = value || '{"zwilling:premium_ueberall_1213":"an"}'::jsonb where key = 'read_from';
-- Retour
update public.app_config set value = value - 'zwilling:premium_ueberall_1213' where key = 'read_from';
```
Relu dans les 5 minutes. Aucune migration.
