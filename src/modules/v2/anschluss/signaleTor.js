// ============================================================
//  V2 · ANSCHLUSS · signaleTor.js (V2-RACCORD LOT 5) — LA PORTE vers « Meine Signale » de Mein Zwilling.
//  Appelée par la porte EXISTANTE de SIGNALE (signale1216/anbindung.js `meinZwillingSignale`, ligne complétée), donc
//  seulement quand concept:signale_v2_1216 est AN. Il faut EN PLUS concept:v2_signale_1218 (AUS : [] — la liste
//  d'hier, à l'octet) et un état réel déposé (concept:v2_echte_daten_1217, relais du Wochenplan) : sans lui, [].
//  Canal « still » seulement : rien n'est poussé, aucun son, aucune écriture. Ne lève jamais.
// ============================================================
import { appStand } from "./appStand.js";
import { v2SignaleAn } from "./schalter.js";
import { v2Signale, meineV2Signale } from "./signale.js";
import { tagVon } from "../kern/index.js";
import { leserAus, signalZeileSicht } from "./sicht.js";   // LOT 4e : le lieu d'un signal suit le droit plan du profil

export function v2MeineSignale(profil, { an = v2SignaleAn, stand = appStand, jetzt = () => Math.floor(Date.now() / 60000), leser = null } = {}) {
  try {
    if (!an()) return [];
    const s = stand();
    if (!s) return [];
    const j = jetzt();
    const L = leser || leserAus({ profil });
    return meineV2Signale(v2Signale(s, { jetzt: j, heute: tagVon(j) }), profil).map((z) => signalZeileSicht(z, L)).filter(Boolean);
  } catch { return []; }
}
