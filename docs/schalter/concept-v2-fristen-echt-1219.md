# concept:v2_fristen_echt_1219 — V2 · Fristen und Fragilität auf echten Daten (concept 8.3, 8.4 ; compte 2, lot I150i)

**Clé** : `read_from["concept:v2_fristen_echt_1219"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN et
là où l'écran « Fristen und Fragilität » est rendu (sous l'écran Krise). Elle n'allume aucun écran et n'en demande aucun :
`concept:v2_fristen_fragil_1219` reste AUS (décision du Chef, verdict B-21) ; tant qu'il est AUS, cette clé ne change rien.
Lue par le client seulement (`src/modules/v2/ansicht/fristen/fristenEcht.js`, `fristenEchtAn`).

**Profil** : jedes Büro-Profil, das die Krise und darunter „Fristen und Fragilität“ sieht (Disposition, Einsatzleitung, Geschäftsführung); es sieht nur die Fakten, die der Server ihm ohnehin gibt (Inhaber, Katalog-Profile, Vertretung). Ein Mitarbeiter sieht hier nur sich selbst: es wird nichts gelesen, keine Frist eines anderen.

**Empfehlung: an** — seule, pour elle-même : elle ne fait que remplacer « nicht gelesen · Fristen noch nicht angeschlossen »
par les décisions ouvertes de la file du Zwilling et leur Frist réelle, le jour où l'écran Fristen est rendu. Elle n'allume pas
`concept:v2_fristen_fragil_1219` (qui reste AUS, décision du Chef).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : aucune Frist créée, déplacée ni fermée ; la paie n'est ni lue ni
importée (banc : graphe d'import parcouru, aucun fichier de paie atteint). Les faits de paie et d'absence sont écartés.

## La source réelle (aucune migration, aucune requête neuve)

| Table | Colonnes utilisées | Comment elle arrive |
|---|---|---|
| `public.zwilling_fakten` (`20261213050000_zwilling_ein_zustand.sql:20`) | `offen`, `frist` (date), `objekt_art`, `quelle`, `schwere`, `regel`, `herkunft`, `katalog_id` | RPC `zwilling_fakten_lesen` (dernière version `20261219540000_zwilling_fakt_fuer_mich.sql`), DÉJÀ appelée par l'app (`zwillingZustand/laden.js`, clé `zwilling:ein_zustand_1213`) ; sa réponse passe par la porte sans paie `v2FaktenLesen` (`anschluss/signaleTor.js`, posée par `signale1216/anbindung.js`) |

- Un SELECT direct est impossible : `revoke all on table public.zwilling_fakten from public, anon, authenticated` (RLS sans politique).
  La RPC n'est pas un SELECT pur (elle pose `zwilling_fakt_klingel`) : le lecteur ne l'appelle donc pas, il lit ce que l'app a reçu.
- **24.12.2026 (JUMEAU-3, ordre du Chef : rien d'anonymisé)** : le titre (`titel`) et les lieux (`daten.objekte`) d'une décision non protégée se lisent à l'écran, comme dans « Mein Überblick » pour ce même profil. Les lignes ci-dessous valent encore pour `objekt_ref`, l'id et le reste des `daten`.
- Ne sortent PAS : le titre libre (`titel`), l'objet référencé (`objekt_ref`), `daten`, l'id. À l'écran : sorte d'objet, source,
  gravité, « Entscheidung bis » = la Frist (TT.MM.JJJJ), « Restzeit » en jours.
- « Losgehen » : la file ne porte ni Abfahrt ni Vorlauf → « nicht gelesen ». Bruchpunkte (schwächster Punkt) : « nicht gelesen ».
- Porte non posée, file non lue → « nicht gelesen · Zwilling-Fakten nicht geladen », jamais la copie (0 `data-v2-kopie`).
- Écartés : `GESCHUETZT` de `zwillingZustand/zustand.js` (recopiée, banc d'égalité) et toute règle dont le nom touche paie, absence,
  maladie ; l'écran dit seulement combien de faits protégés il ne montre pas.

## Valeurs par défaut

Aucune valeur à régler : un interrupteur (la clé ET `concept:v2_echte_daten_1217`). « heute » = le jour de Berlin (`kern/zeit.js`
`tagVon`) ; Restzeit = Frist − heute en jours (source : concept 8.3 « Marge de temps »). Ordre : Frist la plus proche d'abord.

## Rückweg

**Rückweg** : remettre la clé à « aus » (ou l'effacer) : `fristenEchtAn()` rend `false`, la porte n'est pas lue, l'écran rend
exactement « nicht gelesen · Für echte Daten sind Fristen und Bruchpunkte noch nicht angeschlossen. » comme avant : app identique,
à l'octet. Rien n'est écrit en base, aucune migration, aucune donnée stockée : rien ne reste, rien à défaire. Retrait complet :
supprimer `fristen/fristenEcht.js`, rendre à `V2Fristen.jsx` sa forme d'avant (une ligne d'import, une ligne `const e`, la
condition `echt && e`, la fonction `FristenEcht`) et retirer le banc.

Banc : `src/modules/v2/ansicht/fristen/__tests__/fristen-echt-1219.test.jsx` (UTC et Berlin : ECHT, FEHLT, KOPIE forcée, AUS, MA,
graphe d'import sans paie).
