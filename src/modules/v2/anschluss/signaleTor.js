// ============================================================
//  V2 · ANSCHLUSS · signaleTor.js (V2-RACCORD LOT 5) — LA PORTE vers « Meine Signale » de Mein Zwilling.
//  Appelée par la porte EXISTANTE de SIGNALE (signale1216/anbindung.js `meinZwillingSignale`, ligne complétée), donc
//  seulement quand concept:signale_v2_1216 est AN. Il faut EN PLUS concept:v2_signale_1218 (AUS : [] — la liste
//  d'hier, à l'octet) et un état réel déposé (concept:v2_echte_daten_1217, relais du Wochenplan) : sans lui, [].
//  Canal « still » seulement : rien n'est poussé, aucun son, aucune écriture. Ne lève jamais.
// ============================================================
import { appStand } from "./appStand.js";
import { v2SignaleAn, v2SignalZustaendeAn } from "./schalter.js";
import { markenStand } from "./marken.js";   // R4 : les quatre marques (clé AUS : aucune, signaux « neu » comme avant)
import { v2Signale, meineV2Signale } from "./signale.js";
import { tagVon } from "../kern/index.js";
import { leserAus, signalZeileSicht } from "./sicht.js";   // LOT 4e : le lieu d'un signal suit le droit plan du profil

// R4 (12.2) : la dernière liste de la Glocke lue par la couche SIGNALE (anbindung.js `glockeKanalAnbringen`), pour
// rattacher par identifiant. Clé concept:v2_signal_zustaende_1218 AUS : rien n'est gardé.
let GLOCKE = null;
export function v2GlockeMelden(liste, { an = v2SignalZustaendeAn } = {}) { try { if (an() && Array.isArray(liste)) GLOCKE = liste; } catch { /* rien */ } }
export const v2Glocke = () => GLOCKE;
export function _v2GlockeLeeren() { GLOCKE = null; }

export function v2MeineSignale(profil, { an = v2SignaleAn, stand = appStand, jetzt = () => Math.floor(Date.now() / 60000), leser = null, zustaende = v2SignalZustaendeAn, marken = markenStand, glocke = v2Glocke } = {}) {
  try {
    if (!an()) return [];
    const s = stand();
    if (!s) return [];
    const j = jetzt();
    const L = leser || leserAus({ profil });
    const zu = zustaende() === true;
    return meineV2Signale(v2Signale(s, { jetzt: j, heute: tagVon(j), ...(zu ? { marken: marken() } : {}) }), profil, { zustaende: zu, glocke: zu ? glocke() : null }).map((z) => signalZeileSicht(z, L)).filter(Boolean);
  } catch { return []; }
}
