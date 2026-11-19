# Interrupteur `planung:bestaetigte_schicht_schutz_1119` — une Schicht confirmée ne disparaît plus en silence (HOTFIX 19.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"planung:bestaetigte_schicht_schutz_1119"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `schichtSchutzAn()` (`src/lib/planung/bestaetigteSchichtSchutz.js`). Interrupteur CLIENT. Aucune migration, aucune écriture neuve, aucun droit retiré, rien sur la paie.
**Seul M6 allume.**

## Pourquoi
Règle du propriétaire : « Aucune Schicht ne doit disparaître de l'Einsatzplanung, sauf si on l'efface. Ça peut disparaître du compte du Mitarbeiter, mais pas de l'Einsatzplanung. »
Constat : des Schichten déjà confirmées (`state:conf2`, `st = "bestaetigt"`) ont été réattribuées ou retirées à l'écran du plan. Personne n'a été averti au moment du geste ; le Mitarbeiter a vu sa Schicht disparaître sans un mot.

| AUS (aujourd'hui) | `"an"` |
|---|---|
| Retirer / remplacer la personne d'une case : écrit tout de suite. | Si la personne qui quitte la case a confirmé cette Schicht (conf2), une boîte demande d'abord : « `<Name>` hat diese Schicht bestätigt. Trotzdem ändern? Die Person wird benachrichtigt. » (+ jour, heure, Baustelle). **Abbrechen = rien n'est écrit.** |
| Effacer un jour entier d'un Kasten, une Personenzeile, un Kasten (ou une ligne), « Übernehmen » du Zwilling, « Duplizieren » en mode Überschreiben : la boîte d'hier (ou aucune pour Zwilling / Duplizieren). | La boîte d'hier ajoute « N bestätigte Schicht(en) betroffen: Name (Tag Datum), … Trotzdem ändern? Die Person(en) werden benachrichtigt. » Zwilling et Duplizieren posent UNE question avec ce compte (pas une par case). Abbrechen = rien. |
| La cloche « Aus Schicht entfernt » part à qui avait confirmé. | La même cloche (`melde`, `typ: "schicht_entfernt"`, `prioritaet: "kritisch"`, même `ziel`) part, titre « Bestätigte Schicht geändert », avec jour, heure et Baustelle confirmés (le `snap` de conf2). |
| Le Plan du Mitarbeiter ne dit rien. | Semaine en cours et suivante : une ligne grise par Schicht qu'il avait confirmée et qui n'est plus à lui : « Schicht am `<Tag>` `<Datum>` geändert – nicht mehr für dich eingeplant » (+ heure, Baustelle). Ancre `ma-plan.entzogen`. |

Fichiers : `src/lib/planung/bestaetigteSchichtSchutz.js` (logique pure), `src/modules/maDesign2/plan/EntzogeneSchichten.jsx` (ligne grise), quelques appels dans `src/legacy/App.jsx` (`setP`, `delP`, `delSchicht`, `delPersonenZeile`, `delB`, Zwilling, `dupAusfuehren`, `meldeEntfernt`) et `src/modules/maDesign2/plan/Plan.jsx`.
Bancs : `src/lib/planung/__tests__/bestaetigte-schicht-schutz-1119.test.js` (logique), `…-1119-schirm.test.jsx` (boîte, annulation, cloche, ligne grise, AUS).

## Limites (ce qui demanderait le serveur)
- La garde est **à l'écran**. Une écriture qui ne passe pas par l'écran du plan (autre client, script, RPC, import) n'est pas arrêtée. Une vraie garantie demanderait un contrôle côté serveur dans `writeWeekZusammengefuehrt` / la RPC des `schichten`.
- On lit conf2 **de la semaine affichée** (`useBestaetigung(week)`). « Baustelle vollständig löschen » ne compte que les Schichten confirmées de cette semaine ; les autres semaines touchées par la cascade ne sont pas comptées (la cloche de la cascade part comme avant).
- Duplizieren vers le lundi de la semaine suivante : non compté (autre semaine).
- Ligne grise : elle lit l'entrée conf2 de la personne. Une Personenzeile effacée emporte ses Bestätigungen (`zeileEntfernt`) : pour elle, la ligne grise ne paraît pas (la cloche part, elle). Un changement fait sur un autre appareil n'apparaît qu'après la relecture habituelle.
- conf2 encore en chargement au moment du geste : aucune question (on ne sait pas encore qui a confirmé).

## Basculer
```sql
update public.app_config set value = value || '{"planung:bestaetigte_schicht_schutz_1119": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : une case confirmée → retirer le nom → la boîte paraît ; Abbrechen → la case garde le nom ; Trotzdem ändern → la case change, la personne reçoit la cloche, son Plan montre la ligne grise.
Retour en arrière : supprimer l'entrée.
