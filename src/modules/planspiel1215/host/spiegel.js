// ============================================================
//  PLANSPIEL A5 17.12. (Chefin) — le MIROIR de la ville : les envois de signaux et la file du Kompass, en lecture seule.
//  Clé planspiel:spiegel_1217 (carte read_from déjà lue). AUS : l'hôte ne pose ni `bruecken` ni `spiegelZeilen` : la ville
//  d'hier (ponts gris « nicht gemessen »).
//  AUCUNE LECTURE NEUVE, AUCUNE FONCTION SERVEUR (garde-serveur : le Planspiel n'en ajoute aucune). Deux sources déjà là :
//   · les envois : le Verlauf du Netz déjà lu par l'hôte (q.netzVerlauf = steuerungRepository.verlauf(28)) — les Vorgänge
//     que le Netz a ouverts sur un signal (signal, eroeffnet_am) ; la paie n'y est qu'en compte, jamais en ligne ;
//   · la file du Kompass : l'état unique déjà tenu dans ce navigateur (zustandStand(), servi par zwilling_fakten_lesen au
//     compte connecté) — rien n'est relu ici, aucune sonnette.
//  Pas lu : null → « nicht gemessen », jamais 0. Jamais la paie ni l'absence (profils protégés, règles lohn/abwesen exclus).
//  Les ponts : les Bedingungen (zwillingRegler/stundenKette.js BEDINGUNGEN), chacune ouverte tant que la file a un fait
//  ouvert dans l'une de SES règles ; « System » n'a aucune règle : il reste « nicht gemessen ».
//  Pur : ni React, ni réseau, ni horloge (l'instant est passé ; l'heure est formatée en Europe/Berlin).
// ============================================================
import { BEDINGUNGEN } from "../../zwillingRegler/stundenKette.js";
import { GESCHUETZT } from "../../zwillingZustand/zustand.js";

export const SPIEGEL_SCHALTER = "planspiel:spiegel_1217";
export const spiegelAn = (karte) => { try { return !!karte && typeof karte === "object" && karte[SPIEGEL_SCHALTER] === "an"; } catch { return false; } };

const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const ganz = (x) => (Number.isInteger(x) && x >= 0 ? x : null);
const SCHUTZ = /(lohn|paie|vorschuss|abwesen|krank|urlaub)/i;
const geschuetzt = (r) => !r || GESCHUETZT.includes(r) || SCHUTZ.test(r);
const zeit = (iso) => { const t = Date.parse(String(iso || "")); return Number.isFinite(t) ? t : null; };

/**
 * Le miroir, à partir de ce qui est déjà lu : { tage, versand, offen } ; versand null si le Verlauf du Netz n'est pas lu,
 * offen null si la file n'est pas tenue ; null si ni l'un ni l'autre.
 *  · versand : { <signal>: { anzahl, zuletzt } } — Vorgänge ouverts par le Netz sur ce signal dans les `tage` derniers jours ;
 *  · offen   : { <regel>: { anzahl, aelteste } } — faits de la file (tous ouverts : le serveur ne sert que ceux-là).
 */
export function spiegelAus({ stand = null, verlauf = null, jetzt = null, tage = 7 } = {}) {
  const t = Number.isInteger(tage) && tage >= 1 && tage <= 28 ? tage : 7;
  const j = Number.isFinite(jetzt) ? jetzt : null;
  let versand = null;
  if (obj(verlauf) && Array.isArray(verlauf.vorgaenge) && j != null) {
    versand = {};
    const seit = j - t * 86400000;
    for (const v of verlauf.vorgaenge) {
      if (!obj(v) || typeof v.signal !== "string" || !v.signal || geschuetzt(v.signal)) continue;
      const am = zeit(v.eroeffnet_am);
      if (am == null || am < seit || am > j) continue;
      const z = versand[v.signal] || (versand[v.signal] = { anzahl: 0, zuletzt: null });
      z.anzahl += 1;
      if (!z.zuletzt || am > zeit(z.zuletzt)) z.zuletzt = new Date(am).toISOString();
    }
  }
  let offen = null;
  if (obj(stand) && Array.isArray(stand.fakten)) {
    offen = {};
    const gesehen = new Set();
    for (const f of stand.fakten) {
      if (!obj(f) || !f.id || typeof f.regel !== "string" || geschuetzt(f.regel)) continue;
      const id = String(f.id).replace(/^kompass:/, "").toLowerCase();
      if (gesehen.has(id)) continue;
      gesehen.add(id);
      const z = offen[f.regel] || (offen[f.regel] = { anzahl: 0, aelteste: null });
      z.anzahl += 1;
      const am = zeit(f.erste_am);
      if (am != null && (!z.aelteste || am < zeit(z.aelteste))) z.aelteste = new Date(am).toISOString();
    }
  }
  if (!versand && !offen) return null;
  return { tage: t, versand, offen };
}

/** Le miroir gardé seulement s'il a sa forme ; sinon null. */
export function spiegelPruefen(s) {
  if (!obj(s) || !Number.isInteger(s.tage)) return null;
  if (s.versand !== null && !obj(s.versand)) return null;
  if (s.offen !== null && !obj(s.offen)) return null;
  if (!s.versand && !s.offen) return null;
  return s;
}

const uhr = (iso) => {
  try {
    const d = new Date(iso);
    if (!Number.isFinite(d.getTime())) return null;
    return new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(d).replace(",", "");
  } catch { return null; }
};

/** Les ponts : { <bedingung>: { offen, regeln } } pour chaque Bedingung qui a des règles ; null si la file n'est pas lue. */
export function brueckenAus(spiegel, bedingungen = BEDINGUNGEN) {
  const s = spiegelPruefen(spiegel);
  if (!s || !s.offen) return null;
  const aus = {};
  for (const b of bedingungen) {
    if (!b || !Array.isArray(b.regeln) || !b.regeln.length) continue;   // « System » : aucune règle → pas de pont mesuré
    let n = 0;
    for (const r of b.regeln) {
      const a = s.offen[r] ? ganz(s.offen[r].anzahl) : null;
      if (a != null) n += a;
    }
    aus[b.key] = { offen: n, regeln: [...b.regeln] };
  }
  return aus;
}

const NG = "nicht gemessen";
/** Les envois d'un signal de la ville : la clé du Netz telle quelle (« glocke:<typ> », « ereignis:<x> ») ou son nom nu. */
function versandFuer(versand, x) {
  let anzahl = 0, zuletzt = null, da = false;
  for (const [k, v] of Object.entries(versand)) {
    if (k !== x && k.slice(k.indexOf(":") + 1) !== x) continue;
    const a = v ? ganz(v.anzahl) : null;
    if (a == null) continue;
    da = true; anzahl += a;
    if (v.zuletzt && (!zuletzt || zeit(v.zuletzt) > zeit(zuletzt))) zuletzt = v.zuletzt;
  }
  return da ? { anzahl, zuletzt } : null;
}
/**
 * Les lignes « Aus der App gelesen » de la fiche d'un élément : [[étiquette, valeur]] ; [] si rien à dire ; null si pas lu.
 *  · « sig.<x> » : les envois du Netz sur ce signal (« glocke:<x> », « ereignis:<x> »…) dans la période, et les faits ouverts de la règle <x> dans la file ;
 *  · « bed.<key> » : les faits ouverts des règles de la Bedingung.
 */
export function spiegelZeilen(id, spiegel, { bedingungen = BEDINGUNGEN } = {}) {
  const s = spiegelPruefen(spiegel);
  const e = String(id || "");
  let m;
  if ((m = /^sig\.(.+)$/.exec(e))) {
    if (geschuetzt(m[1])) return [];
    if (!s) return null;
    const tage = `in ${s.tage} ${s.tage === 1 ? "Tag" : "Tagen"}`;
    const v = s.versand ? versandFuer(s.versand, m[1]) : null, o = s.offen ? s.offen[m[1]] : null;
    return [
      [`Vom Netz gesendet ${tage}`, !s.versand ? NG : v && ganz(v.anzahl) != null ? `${v.anzahl}${v.zuletzt && uhr(v.zuletzt) ? ` · zuletzt ${uhr(v.zuletzt)}` : ""}` : "keins"],
      ["Offen in der Liste (Kompass)", !s.offen ? NG : o && ganz(o.anzahl) != null ? `${o.anzahl}${o.aelteste && uhr(o.aelteste) ? ` · seit ${uhr(o.aelteste)}` : ""}` : "keins"],
    ];
  }
  if ((m = /^bed\.(.+)$/.exec(e))) {
    const b = bedingungen.find((x) => x && x.key === m[1]);
    if (!b) return [];
    const br = s && s.offen && b.regeln.length ? brueckenAus(s, bedingungen) : null;
    if (!br || !br[b.key]) return [["Offen in der Liste (Kompass)", NG]];
    return [["Offen in der Liste (Kompass)", br[b.key].offen ? `${br[b.key].offen}` : "nichts offen"]];
  }
  return [];
}
