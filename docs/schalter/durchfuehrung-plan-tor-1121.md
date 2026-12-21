# Interrupteur `durchfuehrung:plan_tor_1121` — le constat de Durchführung s'écrit sous la clé DU MOMENT (21.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"durchfuehrung:plan_tor_1121"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `durchPlanTorAn()` (`src/modules/durchfuehrung/planTor.js`). Interrupteur CLIENT, aucune migration.
**Seul M6 allume, après le OUI de M3 (le constat commande la paie).**

## Pourquoi
DURCH-1 (nuit du 21.11.2026), même famille que CONF2-1 : `state:durchfuehrung` nomme une Schicht par sa position (`b<bi>:t<d>:p<pi>`). La rangée effacée et le Kasten dupliqué renumérotent ce qui est déjà écrit ; un constat calculé avant le geste d'un collègue et écrit après (board pas encore relu, second Disponent) gardait l'ancienne clé : il se perdait, ou se posait sur la Schicht voisine. Les clés ne changent pas ; la porte retrouve la Schicht.

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| `setzen` / `alleDurchgefuehrt` écrivent sous la clé du geste, sans relire le plan ; le board ne joint rien au geste. | Le board joint l'empreinte de sa ligne (`planRefVon` : jour, heure, Baustelle, Treffpunkt, fonction, maId de la cellule). Avant d'écrire, la porte relit la semaine du magasin (lecteur de fond, lecture FRAÎCHE seulement, bornée à 4 s — `planWocheLesen` de CONF2-1) et retrouve l'Einsatz : clé du moment, ou refus « Der Plan wurde geändert — bitte neu ansehen », rien d'écrit. Le geste de masse est refusé en entier si une seule ligne est introuvable ou ambiguë. Lecture tombée, servie par le miroir ou muette : la porte ne juge pas, le geste passe comme sous AUS. | `src/__tests__/m8-nuit-1121/durch-1-konstat-auf-veralteter-position.rouge.test.js` (15 essais, témoin des cartes compris) |

## Réserve
- Jugent seulement les gestes du board de la Durchführung. Les autres appelants de `durchfuehrungRepository.setzen` (Zeiterfassung `zeitbefund/repository.js`, `istSchritte.js`, démo) ne joignent pas d'empreinte : ils passent comme sous AUS.
- Non couverts, comme pour CONF2-1 : un constat écrit ENTRE l'enregistrement du plan et la renumérotation de `state:durchfuehrung` ; la file hors ligne d'un poste de Disposition.
- Aucune entrée existante de `state:durchfuehrung` n'est réécrite : seules les écritures futures changent. Les cloches et la note de fiabilité du constat portent la même clé que l'entrée (celle du moment).

## Basculer
```sql
update public.app_config set value = value || '{"durchfuehrung:plan_tor_1121": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : deux postes de Disposition sur la même semaine ; le second efface une rangée au-dessus, le premier constate « durchgeführt » sans recharger : le constat est sur SA Schicht.
Retour en arrière : supprimer l'entrée.
