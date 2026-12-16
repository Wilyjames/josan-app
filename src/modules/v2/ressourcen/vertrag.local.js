// ============================================================
//  V2 · R-C (16.12.2026) — COPIE LOCALE DU CONTRAT (docs/v2-1216/CONTRAT.md §2).
//  `src/modules/v2/kern/` appartient à R-A et n'existait pas au moment du lot : ce fichier en est la copie
//  minimale, à remplacer par `../kern/vertrag.js` dès qu'il est fusionné (mêmes noms, mêmes formes).
//  PUR : aucun import, aucune horloge implicite, aucune I/O.
//
//  Temps : minutes depuis epoch, intervalle demi-ouvert [von, bis). Jour et nuit calculés en Europe/Berlin.
//  Nacht(D) = la nuit qui commence le soir du jour D. Choix R-C (à aligner sur R-A) : le segment d'une nuit
//  civile locale va de D 12:00 à D+1 12:00 (Berlin) — contigu, sans recouvrement, une nuit = une date.
// ============================================================

export const ZUSTAND = Object.freeze({ BEREIT: "bereit", ZU_BESTAETIGEN: "zu_bestaetigen", NICHT_MOEGLICH: "nicht_moeglich" });
export const GELESEN = "gelesen";
export const NICHT_GELESEN = "nicht gelesen";

const TZ = "Europe/Berlin";
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

let fmt = null;
function teile(ms) {
  if (!fmt) fmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const o = {};
  for (const p of fmt.formatToParts(new Date(ms))) o[p.type] = p.value;
  return o;
}

/** Le jour local Berlin (ISO) d'un instant en minutes. */
export function berlinTag(min) {
  const t = teile(min * 60000);
  return `${t.year}-${t.month}-${t.day}`;
}

/** L'instant (minutes epoch) d'une heure murale de Berlin. Heure répétée (octobre) : la première. Heure sautée
 *  (mars) : décalée d'une heure vers l'avant. */
export function berlinMinuten(iso, uhr = "00:00") {
  const m = ISO.exec(String(iso || ""));
  const u = /^(\d{1,2}):(\d{2})$/.exec(String(uhr || ""));
  if (!m || !u) return null;
  const wand = Date.UTC(+m[1], +m[2] - 1, +m[3], +u[1], +u[2]) / 60000;
  const versatz = (x) => { const t = teile(x * 60000); return Date.UTC(+t.year, +t.month - 1, +t.day, +t.hour, +t.minute) / 60000 - x; };
  let x = wand - versatz(wand - 120);   // la veille de l'heure, côté hiver/été déjà connu
  const v2 = versatz(x);
  if (x + v2 !== wand) x = wand - v2;
  return x;
}

export function plusTage(iso, n) {
  const m = ISO.exec(String(iso || ""));
  if (!m) return "";
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n)).toISOString().slice(0, 10);
}

/** Le segment de la nuit locale D (voir l'en-tête). */
export function nachtSegment(iso) {
  return { von: berlinMinuten(iso, "12:00"), bis: berlinMinuten(plusTage(iso, 1), "12:00") };
}

/** Le segment du jour local D (00:00 → 00:00 du lendemain, 23 ou 25 heures aux changements d'heure). */
export function tagSegment(iso) {
  return { von: berlinMinuten(iso, "00:00"), bis: berlinMinuten(plusTage(iso, 1), "00:00") };
}

/** Les nuits [anreise, abreise) : l'arrivée incluse, le départ exclu. */
export function naechteZwischen(anreise, abreise) {
  const out = [];
  if (!ISO.test(String(anreise || "")) || !ISO.test(String(abreise || ""))) return out;
  for (let t = anreise; t < abreise && out.length < 400; t = plusTage(t, 1)) out.push(t);
  return out;
}

export const segGueltig = (s) => !!s && Number.isFinite(s.von) && Number.isFinite(s.bis) && s.von < s.bis;
export const ueberlappt = (a, b) => segGueltig(a) && segGueltig(b) && a.von < b.bis && b.von < a.bis;

/** L'union de segments (triée, fusionnée ; deux segments contigus se rejoignent). */
export function vereinigung(segmente) {
  const l = (segmente || []).filter(segGueltig).map((s) => ({ von: s.von, bis: s.bis })).sort((a, b) => a.von - b.von || a.bis - b.bis);
  const out = [];
  for (const s of l) {
    const z = out[out.length - 1];
    if (z && s.von <= z.bis) z.bis = Math.max(z.bis, s.bis); else out.push(s);
  }
  return out;
}

/** Les segments couvrent-ils [von, bis) EN ENTIER ? */
export function deckt(segmente, ziel) {
  if (!segGueltig(ziel)) return false;
  return vereinigung(segmente).some((s) => s.von <= ziel.von && s.bis >= ziel.bis);
}

/** Empreinte stable (FNV-1a 32 bits, hexadécimal). */
export function hash(text) {
  let h = 0x811c9dc5;
  const s = String(text);
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

export const verdiktId = (engagementId, segment, domaene) =>
  `v2:${domaene}:${hash(`${engagementId}|${segment ? `${segment.von}-${segment.bis}` : "-"}|${domaene}`)}`;

/**
 * Le Verdikt du contrat. Règle 1 : « bereit » est interdit si une source obligatoire est « nicht gelesen » ;
 * le verdict descend alors à « zu_bestaetigen » avec la raison « Daten fehlen: … ».
 * `pflicht` : les noms de sources obligatoires (par défaut : toutes celles de `quellen`).
 */
export function verdikt({ engagementId, segment, domaene, zustand, gruende = [], fehlend = [], quellen = {}, pflicht = null, extra = {} }) {
  const g = [...gruende];
  let z = Object.values(ZUSTAND).includes(zustand) ? zustand : ZUSTAND.ZU_BESTAETIGEN;
  const pf = Array.isArray(pflicht) ? pflicht : Object.keys(quellen);
  const fehlt = pf.filter((n) => quellen[n] !== GELESEN);
  if (fehlt.length) {
    if (z === ZUSTAND.BEREIT) z = ZUSTAND.ZU_BESTAETIGEN;
    if (!g.some((x) => x.code === "DATEN_FEHLEN"))
      g.push({ code: "DATEN_FEHLEN", text: `Daten fehlen: ${fehlt.join(", ")} nicht gelesen.`, quelle: fehlt.join(",") });
  }
  return {
    id: verdiktId(engagementId, segment, domaene),
    engagementId,
    domaene,
    zustand: z,
    gruende: g,
    fehlend,
    quellen: { ...quellen },
    kopie: true,
    ...extra,
  };
}

/** Le plus mauvais de plusieurs états : nicht_moeglich > zu_bestaetigen > bereit. */
export function schlechtester(zustaende) {
  const l = [...(zustaende || [])];
  if (l.includes(ZUSTAND.NICHT_MOEGLICH)) return ZUSTAND.NICHT_MOEGLICH;
  if (!l.length || l.includes(ZUSTAND.ZU_BESTAETIGEN) || l.some((z) => !Object.values(ZUSTAND).includes(z))) return ZUSTAND.ZU_BESTAETIGEN;
  return ZUSTAND.BEREIT;
}

/** « 8 Std. » — jamais « h ». */
export const stdText = (minuten) => `${String(Math.round((minuten / 60) * 10) / 10).replace(".", ",")} Std.`;
export const datumDe = (iso) => { const m = ISO.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : "—"; };
