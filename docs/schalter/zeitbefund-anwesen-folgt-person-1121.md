# Interrupteur `zeitbefund:anwesen_folgt_person_1121` — la présence suit la PERSONNE, pas la case (21.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"zeitbefund:anwesen_folgt_person_1121"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `anwesenGehoertZu()` (`src/modules/zeitbefund/adapter.js`, fin du fichier), même forme que `istGehoertZu` (`zeitbefund:ist_folgt_person`). Interrupteur CLIENT, aucune migration.
**Seul M6 allume, après le OUI de M3 (la présence commande la paie).**

## Pourquoi
ANWESEN-1 (n°19, nuit du 21.11.2026) : `state:anwesen` range la présence sous l'id POSITIONNEL de la case (`<weekTag>_<bi>_<d>_<pi>`). Quand la Disposition donne la case à une autre personne, le nouvel occupant héritait de la présence de l'ancien (« abwesend · krank » de l'un devenait l'absence de l'autre), et la paie lit la case par ce chemin (lohnMonatRezept → befundKarte → adapter). Mesure de novembre (F3) : 0 cas hors position ; un cas en octobre.

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| La case rend sa présence (et l'état de déplacement du téléphone) à qui l'occupe. | Une entrée qui nomme une personne (maId s'ils sont connus des deux côtés, sinon le nom — melden et qualifizieren écrivent le nom) n'est rendue qu'à elle : le nouvel occupant lit « offen ». Une entrée sans nom (ancienne, chaîne nue) reste lue comme hier. | `src/__tests__/m8-nuit-1121/anwesen-1-praesenz-folgt-person.test.js` (11 essais, témoin des cartes compris) |

## Réserve
- Lecture seule : aucune entrée de `state:anwesen` n'est réécrite ni déplacée.
- Juge le chemin du Zeitbefund (adapter → leser → paie, Zeiterfassung). Les lecteurs DIRECTS de `state:anwesen` hors de ce chemin (p. ex. `ln/klaerung.js`) ne sont pas changés.

## Basculer
```sql
update public.app_config set value = value || '{"zeitbefund:anwesen_folgt_person_1121": "an"}'::jsonb where key = 'read_from';
```
Avant d'allumer (condition de M3) : cmp paie du mois AN/AUS identique, ou écarts listés sans nom.
Retour en arrière : supprimer l'entrée.
