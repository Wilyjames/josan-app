// ============================================================
//  A1 / G1 · ERLÖS JE SCHICHT — logique pure (Inhaber-Entscheid QCM A1,
//  30.10.2026, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md).
//
//  Wortlaut du Inhaber (A1, note) : « c est le statistiker et le
//  leistungsnachweis manager losqu ils zuordnen le numero du rechnungsausgang
//  tabelle sur le schicht . a tire le eingang geld de la dite facture et l
//  approprie au chantier ».
//
//  Donc DEUX gestes, une seule autorité d'argent :
//    · la ZUORDNUNG : une Nr. du Rechnungsausgang (registre `state:rechnreg`,
//      jamais tapée à la main, Wortlaut §90) posée sur UNE Schicht
//      (`<weekTag>|<bi>|<d>`, la clé du Block-Tag, comme `state:ln`) ;
//    · le GELDEINGANG de cette facture (`eingNetto`, l'argent encaissé, déjà
//      l'Erlös de la maison, lib/geld.js) va à la Baustelle de ces Schichten.
//      C'est `buildGeld` qui le répartit (option `schichtRechnung`) : la
//      Statistik, le Cockpit et l'écran G1 lisent le même euro (Wortlaut 155).
//
//  Ce qui existait avant reste intact : la Nr. au KASTEN (`blocks[bi].rechnr`,
//  LN-Management / Postfach / Finanzen) et les déductions par A-Nummer. Une
//  Nr. posée sur la Schicht est plus précise que celle du Kasten : pour les
//  Einsätze de cette Schicht, elle passe devant.
//
//  Fonctions pures, testables sans React.
// ============================================================
import { baustellenDerWoche, istStorno } from "./rechnung.js";
import { istGutschrift, buildGeld } from "../../lib/geld.js";
import { clean } from "../../lib/format.js";
import { dayDate, isoDay } from "../../lib/dates.js"; import { registerV5An } from "./registerV5.js";   // HOTFIX 13.11 : plusieurs factures par Schicht (interrupteur rechnung.register_v5)

/** Le magasin : carte `<weekTag>|<bi>|<d>` → { nr, von, ts }. */
export const ERLOES_SCHICHT_KEY = "state:erloeszuordnung";
export const ERLOES_SCHICHT_QK = ["erloeszuordnung"];
/** Le domaine d'écriture (roles.js SCHREIB_BEREICHE) — le droit
 *  `schreiben.erloes_zuordnung`, standard Statistiker + LN-Manager (+ master/chefin). */
export const ERLOES_BEREICH = "erloes_zuordnung";

export const schichtKey = (wtag, bi, d) => `${clean(wtag)}|${bi}|${d}`;

/** `{ wtag, bi, d }` d'une clé, ou `null` si elle ne se lit pas. */
export function schichtAusKey(key) {
  const m = /^(.+)\|(\d+)\|([0-6])$/.exec(String(key || ""));
  return m ? { wtag: m[1], bi: +m[2], d: +m[3] } : null;
}

/** Les Schichten zählenden d'une semaine — une ligne par Block-Tag. La règle
 *  du « jour qui compte » est celle du rapprochement (`baustellenDerWoche`). */
export function schichtenDerWoche(week) {
  if (!week || !week.blocks) return [];
  const out = [];
  baustellenDerWoche(week).forEach((o) => {
    const b = week.blocks[o.bi] || {};
    o.tage.forEach((d) => {
      const D = (b.days && b.days[d]) || {};
      const dt = week.monday ? dayDate(week.monday, d) : null;
      out.push({
        key: schichtKey(week.tag, o.bi, d), wtag: week.tag, bi: o.bi, d,
        datum: dt ? isoDay(dt) : "",
        baustelle: clean((b.titles && b.titles[d]) || o.title),
        anr: clean(D.anr || ""), kunde: clean(D.kunde || ""),
        kastenNr: o.rechnr || "",
      });
    });
  });
  return out;
}

/** Carte `<schicht>` → Nr. pour `buildGeld` : seules les entrées portant une
 *  Nr. comptent. */
export function schichtRechnungKarte(zuordnung, an = registerV5An()) {
  const out = {};
  const weitere = {};
  Object.entries(zuordnung || {}).forEach(([k, v]) => {
    const nrs = an ? schichtNummern(v) : [clean((v && v.nr) || "")].filter(Boolean);
    if (nrs.length && schichtAusKey(k)) { out[k] = nrs[0]; if (nrs.length > 1) weitere[k] = nrs.slice(1); }
  });
  // HOTFIX 13.11 · EIN : les numéros après le premier, lus par `buildGeld`
  // (lib/geld.js, même clef). Propriété cachée : `Object.entries(karte)` et
  // `karte[k]` restent ceux d'avant pour tous les autres lecteurs.
  if (Object.keys(weitere).length) Object.defineProperty(out, Symbol.for("josan.erloes.weitereNr"), { value: weitere, enumerable: false });
  return out;
}

/** HOTFIX 13.11 — les numéros d'une entrée `{ nr, nrs? }`, sans doublon, le
 *  premier en tête (`nr` reste le premier pour les lecteurs d'avant). */
export function schichtNummern(v) {
  if (!v) return [];
  const out = [];
  [v.nr, ...(Array.isArray(v.nrs) ? v.nrs : [])].forEach((x) => { const n = clean(x || ""); if (n && !out.includes(n)) out.push(n); });
  return out;
}

/** La Nr. peut-elle être posée ? Elle doit venir du Rechnungsausgang, et ni
 *  une facture stornée ni une Gutschrift ne portent de Geldeingang propre. */
export function zuordnungPruefen(rechnreg, nr) {
  const n = clean(nr || "");
  if (!n) return { ok: false, grund: "Keine Rechnungsnummer gewählt." };
  const row = ((rechnreg && rechnreg.rows) || []).find((r) => r && clean(r.nr) === n) || null;
  if (!row) return { ok: false, grund: `Rechnung ${n} steht nicht im Rechnungsausgang.` };
  if (istStorno(row)) return { ok: false, grund: `Rechnung ${n} ist storniert.`, row };
  if (istGutschrift(row)) return { ok: false, grund: `${n} ist eine Gutschrift, keine Rechnung.`, row };
  return { ok: true, row };
}

const ct = (x) => Math.round((Number(x) || 0) * 100);

/** G1 — le Geldeingang par Baustelle pour une semaine.
 *
 *  L'argent vient de `buildGeld` (même autorité que la Statistik), avec les
 *  Zuordnungen par Schicht. Rend une ligne par Baustelle de la semaine :
 *  `{ baustelle, geldeingang, rechnungen:[{nr, netto, eingNetto, offen}],
 *     schichten, schichtenMitNr }` et le total. */
export function geldeingangJeBaustelle({ data, fin = null, rechnreg, zuordnung = {}, week, an = registerV5An() }) {
  if (!data || !week) return { zeilen: [], gesamt: 0 };
  const karte = schichtRechnungKarte(zuordnung, an);
  const geld = buildGeld(data, fin, { rechnreg, nurErloes: true, schichtRechnung: karte });
  const regByNr = new Map((((rechnreg && rechnreg.rows) || [])).filter((r) => r && r.nr != null)
    .map((r) => [clean(r.nr), r]));
  const zeilen = new Map();
  const zeile = (name) => {
    if (!zeilen.has(name)) zeilen.set(name, { baustelle: name, eur: 0, nrs: new Set(), schichten: 0, schichtenMitNr: 0 });
    return zeilen.get(name);
  };
  const weitere = karte[Symbol.for("josan.erloes.weitereNr")] || {};
  schichtenDerWoche(week).forEach((s) => {
    const z = zeile(s.baustelle || "—");
    z.schichten += 1;
    if (karte[s.key]) { z.schichtenMitNr += 1; [karte[s.key], ...(weitere[s.key] || [])].forEach((n) => z.nrs.add(n)); }
  });
  geld.valid.filter((e) => e.weekTag === week.tag).forEach((e) => {
    const z = zeile(clean(e.baustelle) || "—");
    z.eur += Number(geld.erloes[e.id]) || 0;   // M10-B2 (04.12) : on somme, puis UN arrondi par ligne (arrondir chaque Einsatz donnait 99,99 pour 100,00)
    Object.keys(geld.erloesQuellen[e.id] || {}).forEach((nr) => { if (nr !== "manuell") z.nrs.add(nr); });
  });
  const out = [...zeilen.values()].map((z) => ({
    baustelle: z.baustelle,
    geldeingang: ct(z.eur) / 100,
    schichten: z.schichten,
    schichtenMitNr: z.schichtenMitNr,
    rechnungen: [...z.nrs].sort().map((nr) => {
      const r = regByNr.get(nr) || {};
      return { nr, netto: Number(r.netto) || 0, eingNetto: Number(r.eingNetto) || 0, offen: Number(r.offen) || 0, storniert: istStorno(r) };
    }),
  })).sort((a, b) => a.baustelle.localeCompare(b.baustelle));
  return { zeilen: out, gesamt: out.reduce((s, z) => s + ct(z.geldeingang), 0) / 100 };
}
