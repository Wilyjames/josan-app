// ============================================================
//  V2 · KERN · verdikt.js (R-A, 16.12.2026) — CONSTRUIRE UN VERDIKT.
//  Contrat : docs/v2-1216/CONTRAT.md §2, règles 1 à 5.
//  · id STABLE : hash(engagementId|segment|domaine) — le même dans Lage, Wochenplan, Vergleich (concept 17.2 point 5).
//    FNV-1a 64 bits en BigInt, déterministe, sans crypto ni horloge : « v2-<16 hex> ».
//  · Règle 1 : « bereit » est INTERDIT si une source est « nicht gelesen ». `verdikt()` le rétrograde en « zu_bestaetigen »
//    et ajoute le motif QUELLE_NICHT_GELESEN (jamais une montée silencieuse vers « bereit »).
//  · « bereit » avec des manques (`fehlend` non vide) est une erreur d'appel : `verdikt()` lève.
//  · kopie = true, toujours (aucun lot de cette vague n'est L7).
//  · Textes : allemand, « du », « Std. ».
//  PUR : importe seulement ./zeit.js et ./vertrag.js.
// ============================================================
import { istSegment } from "./zeit.js";
import { ZUSTAENDE, pruefeVerdikt } from "./vertrag.js";

export const GRUND = Object.freeze({
  QUELLE_NICHT_GELESEN: "QUELLE_NICHT_GELESEN",
  DATEN_FEHLEN: "DATEN_FEHLEN",
  FEHLT: "FEHLT",
  TEAM_UNVOLLSTAENDIG: "TEAM_UNVOLLSTAENDIG",
});

const txt = (v) => (v == null ? "" : String(v)).trim();

/** FNV-1a 64 bits → 16 caractères hexadécimaux. */
const CODE = new TextEncoder(); const HASH = new Map();   // 23.12.2026 : même texte, même empreinte ; les identifiants d'une semaine reviennent à chaque calcul
export function fnv64(text) {
  const s = String(text); if (s.length > 256) return fnvRechnen(s);   // un long texte (des données entières) n'est jamais gardé : la mémoire grossirait sans fin
  let h = HASH.get(s);
  if (h === undefined) { if (HASH.size >= 20000) HASH.clear(); HASH.set(s, h = fnvRechnen(s)); }
  return h;
}
function fnvRechnen(text) {
  // 23.12.2026 : deux moitiés de 32 bits au lieu de BigInt, même résultat, trois fois plus vite. Le nombre premier vaut 2^40 + 0x1b3 : fois 0x1b3 (exact en double), plus « lo » décalé de 8 dans « hi ».
  let hi = 0xcbf29ce4, lo = 0x84222325;
  for (const c of CODE.encode(String(text))) { lo = (lo ^ c) >>> 0; const m = lo * 0x1b3; hi = (hi * 0x1b3 + Math.floor(m / 4294967296) + ((lo << 8) >>> 0)) >>> 0; lo = m >>> 0; }
  return hi.toString(16).padStart(8, "0") + lo.toString(16).padStart(8, "0");
}

/** L'identifiant stable d'un verdict : même engagement, même segment, même domaine → même id. */
export function stabileId(engagementId, segment, domaene) {
  if (!txt(engagementId)) throw new TypeError("Verdikt-ID: engagementId fehlt");
  if (!istSegment(segment)) throw new TypeError("Verdikt-ID: segment ungültig");
  if (!txt(domaene)) throw new TypeError("Verdikt-ID: Domäne fehlt");
  return `v2-${fnv64(`${txt(engagementId)}|${segment.von}|${segment.bis}|${txt(domaene)}`)}`;
}

/** Normalise un état de source : tout ce qui n'est pas exactement « gelesen » vaut « nicht gelesen ». */
export const quellenZustand = (z) => (z === "gelesen" ? "gelesen" : "nicht gelesen");

/** Motif « Daten fehlen: … » (CONTRAT §0, données absentes). */
export function datenFehlen(was = [], quelle = null) {
  const liste = (Array.isArray(was) ? was : [was]).map(txt).filter(Boolean);
  return { code: GRUND.DATEN_FEHLEN, text: `Daten fehlen: ${liste.join(", ") || "unbekannt"}`, quelle };
}

/**
 * Construit un Verdikt gelé et valide.
 * @param o { engagementId, segment, domaene, zustand, gruende?, fehlend?, quellen? }
 */
export function verdikt({ engagementId, segment, domaene, zustand, gruende = [], fehlend = [], quellen = {} } = {}) {
  if (!ZUSTAENDE.includes(zustand)) throw new TypeError(`Verdikt: zustand unbekannt (${zustand})`);
  const q = {};
  for (const [k, z] of Object.entries(quellen || {})) q[k] = quellenZustand(z);
  const g = (Array.isArray(gruende) ? gruende : []).map((x) => ({ code: txt(x.code), text: txt(x.text), quelle: x.quelle == null ? null : txt(x.quelle) }));
  const fe = (Array.isArray(fehlend) ? fehlend : []).map((x) => ({ ...x }));
  let z = zustand;
  if (z === "bereit" && fe.length) throw new Error("Verdikt: „bereit“ mit fehlenden Posten ist ein Aufruffehler");
  const ungelesen = Object.keys(q).filter((k) => q[k] !== "gelesen").sort();
  if (ungelesen.length) {
    if (z === "bereit") z = "zu_bestaetigen";
    for (const k of ungelesen) if (!g.some((x) => x.code === GRUND.QUELLE_NICHT_GELESEN && x.quelle === k)) {
      g.push({ code: GRUND.QUELLE_NICHT_GELESEN, text: `Quelle nicht gelesen: ${k}. Prüfe sie, bevor du dich darauf verlässt.`, quelle: k });
    }
  }
  const v = { id: stabileId(engagementId, segment, domaene), zustand: z, gruende: g, fehlend: fe, quellen: q, kopie: true };
  const p = pruefeVerdikt(v);
  if (!p.ok) throw new Error(`Verdikt ungültig: ${p.fehler.join("; ")}`);
  return Object.freeze(v);
}

const RANG = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };

/** Le plus défavorable de plusieurs états (nicht_moeglich > zu_bestaetigen > bereit). Liste vide : zu_bestaetigen. */
export function schlechtester(zustaende = []) {
  const l = (Array.isArray(zustaende) ? zustaende : []).filter((z) => z in RANG);
  if (!l.length) return "zu_bestaetigen";
  return l.reduce((a, b) => (RANG[b] > RANG[a] ? b : a));
}
