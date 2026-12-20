# concept:v2_pilot_passage_1220 — V2 · Pilot: Freigabe des Übergangs je Rolle (concept 17.4)

**Profil** : Geschäftsführung und Administrator (Bildschirm „Pilot“, Karte „Pilot · Stand aus den Daten“, Abschnitt „Freigabe je Rolle“); alle anderen Profile sehen nichts davon. Freigeben kann nur das Profil des Punktes (Disposition → Einsatzleitung, Ressourcen → Fuhrpark, Fach → Administrator, Entscheidung → Geschäftsführung). Kein Mitarbeiter-Profil.

**Livrée : AUS. Empfehlung: aus**, bis COORD2 die Migration auf Staging und Prod gelegt hat ; danach an, zusammen mit `concept:v2_pilot_1218` (ohne sie wird die Karte nicht gezeigt). Clé `read_from["concept:v2_pilot_passage_1220"] = "an"` — lue par le client (`src/modules/v2/pilot/passage1220.js`, `passageAn`) ET par le serveur (`public.v2_pilot_passage_an()`, politiques RLS) : AUS côté serveur = rien lisible, rien posable.
Montée par `src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx` ; modèle `src/modules/v2/pilot/branche.js` (`rollen`).

**Rückweg** : clé absente ou ≠ "an" → `usePassage1220` rend `null` sans effet ni lecture ; `brancheModell` ne reçoit pas `rollen` ; la carte est identique à l'octet (banc `src/modules/v2/pilot/__tests__/pilot-passage-1220.test.js` ①). Les validations déjà posées restent en base (table ajoutée seulement) ; l'inverse SQL les retire avec la table.

## Ce que la clé AN fait (concept 17.4 l. 1346 : « Disposition, ressources, métier et direction valident chacun leur part »)

- Lit `public.v2_pilot_passage_validierung` (point, oui/non, profil, heure). La dernière ligne d'un point compte ; une ligne dont le profil n'est pas celui du point est ignorée (le serveur la refuse déjà).
- Les quatre points à rôle de `plan.js UEBERGANG` alimentent `passageEntscheiden` (`rollen`) : « Vorbereitung » seulement si les quatre sont « ja » ET les trois preuves vraies, sinon « Pilot bleibt nur lesen » avec chaque raison.
- Chaque point montre : texte, profil, « ja » / « nein » / « nicht gemessen », date TT.MM.JJJJ (Berlin). Aucun nom.
- L'utilisateur dont le profil est celui d'un point voit « Ja, freigeben » / « Nein » pour CE point seulement.
- Table absente (migration pas encore posée) → « nicht hinterlegt » ; les points restent « nicht gemessen » (jamais oui).

## Migration (BESOIN COORD2)

Écrite, pas posée : `docs/plan-1217/compte3/besoins/concept-v2-pilot-passage-1220.sql` (nom proposé `supabase/migrations/20261220700000_v2_pilot_passage_1220.sql`) et son inverse `concept-v2-pilot-passage-1220.down.sql`. L'ancienne `20261219506100_v2_pilot_validierung` avait été annulée parce qu'elle doublait B K1 (550000, second responsable) : celle-ci ne crée qu'une table nouvelle et ne redéfinit rien. RLS par rôle avec la fonction existante `public.zwilling_konto_profile(uuid)`.

## Valeurs par défaut posées (sources)

| Valeur | Défaut | Source |
|---|---|---|
| Point → profil | disposition_geprueft → einsatzleiter, ressourcen_bestaetigt → fuhrpark, fach_validiert → master, direktion_entscheidet → chefin | `plan.js UEBERGANG.wer` |
| Lecture | einsatzleiter, fuhrpark, master, chefin | concept 17.4 (les quatre rôles) |
| Plusieurs lignes d'un point | la plus récente compte | historique ajouté seulement |

**Signale** : aucun. **Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune paie, aucun projet, aucun montant, aucun nom, aucun motif d'absence.
