// A1 SMART (24.12.2026, V5 §7.4.3) — « Prüfe die Unterkunft für Hanau neu » : chaque personne du chantier, jugée par le MÊME juge que la file (modules/unterkunft/menue.js). PUR.
import { weekEinsaetze, geplanteSchicht, niemandVorOrt } from "../../../lib/woche.js";
import { clean, namensSchluessel } from "../../../lib/format.js";
import { baustellenAdresse } from "../../../lib/baustellen-adresse.js";
import { unterkunftFehltListe } from "../../unterkunft/menue.js";
import { tageKurz } from "../../../lib/tageKurz1224.js";

/** → null (pas lu) | { fehlt: [{ name, tage, grund }], ok: [{ name, tage }], unklar: [{ name, tage, was }] } ; `was` nomme l'adresse qui manque. */
export function unterkunftPruefung({ week, baustelle, unterkuenfte, stammdaten = null, t = (x) => x }) {
  if (!week || !Array.isArray(unterkuenfte)) return null;
  const ziel = clean(baustelle).toLowerCase(), je = new Map(), r = { fehlt: [], ok: [], unklar: [] };
  for (const e of weekEinsaetze(week)) { if (!e || !clean(e.name) || clean(e.baustelle).toLowerCase() !== ziel || !geplanteSchicht(e) || niemandVorOrt(clean(e.status))) continue; const k = namensSchluessel(e.name); if (!je.has(k)) je.set(k, []); je.get(k).push(e); }
  const maVon = (n) => ((stammdaten && stammdaten.mitarbeiter) || []).find((m) => m && namensSchluessel(m.name) === namensSchluessel(n)), startVon = (n) => clean((maVon(n) || {}).start), adr = (stammdaten && stammdaten.baustellenAdr) || null;
  const hatOrt = (l) => l.some((e) => clean((week.blocks[e.block] || {}).addr) || baustellenAdresse(adr || {}, clean(e.baustelle)));
  for (const l of je.values()) {
    const name = clean(l[0].name), seau = { fehlt: new Map(), ok: [], unklar: [] };
    for (const e of l) { const f = unterkunftFehltListe({ week, einsaetze: [clean(e.maId) ? e : { ...e, maId: clean((maVon(name) || {}).id) }], unterkuenfte, baustellenAdr: adr, regeln: null, startVon }); if (f === undefined) seau.unklar.push(e.tag); else if (!f.length) seau.ok.push(e.tag); else seau.fehlt.set(f[0].grund, [...(seau.fehlt.get(f[0].grund) || []), e.tag]); }
    for (const [grund, tage] of seau.fehlt) r.fehlt.push({ name, tage: tageKurz(tage, t), grund });
    if (seau.ok.length) r.ok.push({ name, tage: tageKurz(seau.ok, t) });
    if (seau.unklar.length) r.unklar.push({ name, tage: tageKurz(seau.unklar, t), was: !startVon(name) ? "Startadresse der Person fehlt" : hatOrt(l) ? "Beide Adressen sind da, der Ort ist nicht erkannt" : "Adresse der Baustelle fehlt" });
  }
  for (const k of Object.keys(r)) r[k].sort((a, b) => a.name.localeCompare(b.name));
  return r;
}
