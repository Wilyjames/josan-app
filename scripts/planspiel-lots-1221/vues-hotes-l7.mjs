// HÔTES L7 · 21.12.2026 (C3, autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) — banc lot-390.mjs --lot=hotes-l7.
// « avant » : planspiel:v2_quartiere_team_1221 AN, fix:planspiel_l7_ecrans_v2_1221 AUS (« Hier nicht verfügbar. ») ; « apres » : les deux AN.
import { VUES as L7 } from "./vues-quartiere-team.mjs";
const FIX = "fix:planspiel_l7_ecrans_v2_1221";
const vue = (id) => L7.find((v) => v.id === id);
const avant = (id, neu, titel, tun) => ({ ...vue(id), id: neu, titel, ...(tun ? { tun } : {}) });
const apres = (id, neu, titel) => ({ ...vue(id), id: neu, query: `${vue(id).query},${FIX}`, titel });
export const VUES = [
  avant("nachher-7.6-posten", "avant-3.2-7.2-team", "AUS fix · Neue Baustelle : « Hier nicht verfügbar. »", vue("nachher-7.6-posten").tun),
  avant("nachher-7.6-posten", "avant-7.6-posten", "AUS fix · Posten nach vertraglicher Priorität : « Hier nicht verfügbar. »"),
  apres("nachher-3.2-7.2-team", "apres-3.2-7.2-team", "AN fix · §3.2 §7.2 Neue Baustelle (NeueBaustelleKarte montée)"),
  apres("nachher-3.2-naechte", "apres-3.2-naechte", "AN fix · §3.2 Neue Baustelle : nuits par personne"),
  apres("nachher-7.6-posten", "apres-7.6-posten", "AN fix · §7.6 Posten nach vertraglicher Priorität (postenNachPrioritaet)"),
];
