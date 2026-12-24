// ============================================================
//  V2 · ANSCHLUSS · signaleTor.js (V2-RACCORD LOT 5) — LA PORTE vers « Meine Signale » de Mein Zwilling.
//  Appelée par la porte EXISTANTE de SIGNALE (signale1216/anbindung.js `meinZwillingSignale`, ligne complétée), donc
//  seulement quand concept:signale_v2_1216 est AN. Il faut EN PLUS concept:v2_signale_1218 (AUS : [] — la liste
//  d'hier, à l'octet) et un état réel déposé (concept:v2_echte_daten_1217, relais du Wochenplan) : sans lui, [].
//  Canal « still » seulement : rien n'est poussé, aucun son, aucune écriture. Ne lève jamais.
// ============================================================
import { signalStand } from "./laufRuhig1223.js";   /* perf:app_tempo_1223 : AUS = appStand */ import { unterkunftStornoAn, stornoZeilenFuer } from "../propagation/unterkunftStorno1220.js"; import { stornoRestLesen } from "./unterkunftStornoTor1220.js";   // 12.1 l. 893 (concept:v2_unterkunft_storno_1220) : AUS = rien lu, rien ajouté
import { v2SignaleAn, v2SignalZustaendeAn, v2SignaleBuendelnAn } from "./schalter.js";
import { markenStand, markenLage } from "./marken.js";   // R4 : les quatre marques (clé AUS : aucune, signaux « neu » comme avant)
import { v2Signale, meineV2Signale } from "./signale.js";
import { tagVon } from "../kern/zeit.js";   // C 19.12 : chemin direct, jamais le barrel kern/index.js (statische Hülle von App.jsx, ma-weg-direkt ①)
import { l1An, getanAusMarken } from "./l1.js";   // L1 (18.12) : clé concept:v2_terrain_l1_1218, AUS = l'appel d'hier
import { leserAus, signalZeileSicht } from "./sicht.js"; import { akteZeileFuer, v2DossierSichtenAn } from "./dossierSichtenTor1220.js";   // LOT 4e : le lieu d'un signal suit le droit plan du profil
import { v2SignalKreislaufAn, kreislaufZeilen, kreislaufStand, kreislaufSelbst, kreislaufKonten } from "./kreislauf.js"; import { namenTafel } from "./namenSicht.js";   // K-R4 (19.12) : clé concept:v2_signal_kreislauf_1219, AUS = l'appel d'hier

// R4 (12.2) : la dernière liste de la Glocke lue par la couche SIGNALE (anbindung.js `glockeKanalAnbringen`), pour
// rattacher par identifiant. Clé concept:v2_signal_zustaende_1218 AUS : rien n'est gardé.
let GLOCKE = null;
export function v2GlockeMelden(liste, { an = v2SignalZustaendeAn } = {}) { try { if (an() && Array.isArray(liste)) GLOCKE = liste; } catch { /* rien */ } }
export const v2Glocke = () => GLOCKE;
export function _v2GlockeLeeren() { GLOCKE = null; }

// L1 (18.12) — LA PORTE DES FAITS DU SERVEUR : la file du Zwilling (zwillingZustand) tire la paie, la V2 ne l'importe donc pas.
// L'hôte qui la connaît (signale1216/anbindung.js) pose un lecteur ; il n'est appelé que clé concept:v2_terrain_l1_1218 AN.
const GETAN_LAEDT = Object.freeze({ laedt: true });   // JUMEAU-2 24.12 : les marques ne sont pas encore lues — ni « noch nichts » ni « nicht gelesen »
let FAKTEN_TOR = null;
export function v2FaktenTorSetzen(f) { FAKTEN_TOR = typeof f === "function" ? f : null; }
export function v2FaktenLesen() { try { const r = FAKTEN_TOR ? FAKTEN_TOR() : null; return Array.isArray(r) ? r : null; } catch { return null; } }

export function v2MeineSignale(profil, { an = v2SignaleAn, stand = signalStand, jetzt = () => Math.floor(Date.now() / 60000), leser = null, zustaende = v2SignalZustaendeAn, marken = markenStand, glocke = v2Glocke, l1 = l1An, fakten = v2FaktenLesen, kreislauf = v2SignalKreislaufAn, buendeln = v2SignaleBuendelnAn, akte = v2DossierSichtenAn } = {}) {   // L1 : `fakten` = la porte posée par signale1216/anbindung.js (non posée : non lus)
  try {
    if (!an()) return [];
    const s = stand();
    if (!s) return [];
    const j = jetzt(); let sg = null;   // 12.2 l. 906 (concept:v2_dossier_vier_sichten_1220) : le résultat de v2Signale, gardé pour la part de l'Akte ; AUS : jamais lu
    const L = leser || leserAus({ profil });
    const zu = zustaende() === true;
    const mitL1 = l1() === true;   // L1 : + faits du serveur, actions faites (marques R4), titre et critère de fin ; AUS : l'appel d'hier
    const m = zu ? marken() : null;
    const ml = !zu ? "" : marken === markenStand ? markenLage(profil) : "gelesen";   // JUMEAU-2 24.12 : des marques données par l'appelant (bancs) sont lues
    const zusatz = mitL1 ? { fakten: fakten(), getan: !zu ? null : ml === "gelesen" ? getanAusMarken(m) : ml === "fehler" ? null : GETAN_LAEDT } : {};
    const zeilen = meineV2Signale((sg = v2Signale(s, { jetzt: j, heute: tagVon(j), ...(zu ? { marken: m } : {}), ...zusatz })), profil, { zustaende: zu, glocke: zu ? glocke() : null, ...(mitL1 ? { l1: true } : {}), ...(buendeln() === true ? { buendeln: true } : {}) });   // 12.3 r. 2 (concept:v2_signale_buendeln_1220) : AUS = l'appel d'hier
    const r = (zu && kreislauf() === true ? kreislaufZeilen(zeilen, { profil, details: kreislaufStand(), marken: m, selbstUid: kreislaufSelbst(), tafel: namenTafel(s), konten: kreislaufKonten(), glocke: glocke() }) : zeilen).map((z) => signalZeileSicht(akteZeileFuer(z, sg, L, { an: akte }), L)).filter(Boolean); return unterkunftStornoAn() ? r.concat(stornoZeilenFuer(profil, { heute: tagVon(j), rest: stornoRestLesen })) : r;   // K-R4 (concept:v2_signal_kreislauf_1219) : qui/quand par état, « nicht gelesen », un fait = une ligne ; AUS : l'appel d'hier
  } catch { return []; }
}
