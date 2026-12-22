// C2-PS-INNEN-W2 · 22.12.2026 — ce que chaque modèle de domaine doit tenir (contrat CONTRAT-INNEN-1222).
import fs from "node:fs";
import path from "node:path";
import { expect } from "vitest";
import { franzoesisch } from "../../../../../../../../scripts/sprache-1218/francais-sichtbar.mjs";
import { vertragFehler } from "../../_vertrag.js";
import KATALOG from "../../../../ablaeufeV2_1216.gen.json";

export const ARTEN = ["person", "schicht", "baustelle", "fahrzeug", "bett", "material", "beleg", "dokument", "antrag", "nachricht", "rechnung", "signal", "pruefung", "projekt"];
const FELDER = ["id", "art", "name", "stufe", "zustand", "grund", "verantwortlich", "frist", "stunden", "links", "bedingungen", "fuenf", "gesten"];
const GESTEN = new Set(KATALOG.ablaeufe.flatMap((a) => a.schritte.map((s) => s.gesteId)));
const eindeutig = (l) => new Set(l).size === l.length;

export function haeltVertrag(m) {
  expect(Object.keys(m)).toEqual(expect.arrayContaining(["frage", "achse", "objekte", "nichtGelesen"]));
  expect(m.frage).toMatch(/\?$/);
  const stufen = m.achse.stufen.map((s) => s.id);
  expect(eindeutig(stufen)).toBe(true);
  if (!m.verweigert) { gebaeudePruefen(m, stufen); expect(vertragFehler(m)).toEqual([]); expect(m.antwort).toBeTruthy(); }
  expect(eindeutig(m.objekte.map((o) => o.id)), "ids").toBe(true);
  for (const o of m.objekte) {
    for (const f of FELDER) expect(o, `${o.id}.${f}`).toHaveProperty(f);
    expect(ARTEN, o.id).toContain(o.art);
    expect(["ok", "offen", "blockiert", "ohne"], o.id).toContain(o.zustand);
    if (o.stufe !== null) expect(stufen, `${o.id} Stufe`).toContain(o.stufe);
    if (o.zustand !== "ok") expect(o.grund, `${o.id} ohne Grund`).toBeTruthy();
    if (o.zustand === "offen" || o.zustand === "blockiert") expect(o.verantwortlich, `${o.id} ohne Verantwortung`).toBeTruthy();
    if (o.frist !== null) expect(o.frist).toMatch(/^\d{2}\.\d{2}\.\d{4}$/);
    if (o.stunden !== null) expect(o.stunden).toEqual(expect.any(Number));
    expect(Object.keys(o.fuenf)).toEqual(["geplant", "getan", "beweise", "fehlt", "geste"]);
    for (const b of o.bedingungen) expect(["ok", "offen", "blockiert", "ohne"], `${o.id}/${b.id}`).toContain(b.zustand);
    expect(eindeutig(o.bedingungen.map((b) => b.id)), `${o.id} Bedingungen`).toBe(true);
    expect(eindeutig(o.gesten.map((x) => x.id + x.name)), `${o.id} Gesten`).toBe(true);
    for (const x of o.gesten) { expect(GESTEN.has(x.id), x.id).toBe(true); expect(x.ziel).toMatch(/^\/.+/); }
    const texte = [o.name, o.grund, o.verantwortlich, ...Object.values(o.fuenf), ...o.bedingungen.map((b) => b.name), ...o.gesten.map((x) => x.name)].filter((t) => t != null).join(" | ");
    for (const q of o.fragen || []) { expect(q.antwort.length).toBeGreaterThan(0); expect(q.antwort.join(" ")).not.toMatch(/undefined|null|\d{4}-\d\d-\d\d/); }
    expect(franzoesisch(texte), `${o.id} : ${texte}`).toBe(false);
    expect(texte, o.id).not.toMatch(/undefined|null|NaN|\[object|\d{4}-\d{2}-\d{2}|\bKat\b/);
    expect(texte, `${o.id} doppelter Punkt`).not.toMatch(/\.\.|\s\./);
  }
}
const MOEBEL = ["schalter", "schreibtisch", "besprechung", "tafel", "regal", "tresor", "postfach", "pult", "bett", "parkplatz"];
/** Le bâtiment : des pièces dans l'ordre, des couloirs qui mènent quelque part, une porte pour chaque objet bloqué, une entrée, une sortie. */
function gebaeudePruefen(m, stufen) {
  expect(m.achse.art).toBe("fluss");
  for (const s of m.achse.stufen) {
    const da = m.objekte.some((o) => o.stufe === s.id);
    expect(MOEBEL, s.id).toContain(s.raum.moebel); expect(s.raum.name).toBe(s.name); expect(s.raum.wort).toBeTruthy();
    expect(s.moebel && s.text, s.id).toBeTruthy(); if (da) expect(s.leer, s.id).toBe(null); else expect(s.leer, s.id).toMatch(/\.$/);
    expect(franzoesisch([s.name, s.raum.wort, s.leer].join(" "))).toBe(false);
  }
  for (const g of m.achse.gaenge) { expect(stufen).toContain(g.von); expect(stufen).toContain(g.nach); expect(["weiter", "direkt", "zurueck"]).toContain(g.art); expect(stufen.indexOf(g.nach) < stufen.indexOf(g.von)).toBe(g.art === "zurueck"); }
  for (const n of [m.eingang, m.ausgang]) { expect(n.domaene).toMatch(/^[a-z]+(\/[a-z]+)?$/); expect(n.name).toBeTruthy(); }
  for (const o of m.objekte) {
    if (o.zustand !== "blockiert") expect(o.tuer, o.id).toBe(null);
    else { expect(o.tuer.grund, o.id).toBe(o.grund); expect(o.tuer.wer, o.id).toBeTruthy(); expect(o.tuer.name).toMatch(/^(Tür|Ausgang) zu ./); if (o.tuer.nach !== null) { expect(stufen).toContain(o.tuer.nach); expect(o.tuer.nach).not.toBe(o.stufe); } }
  }
  expect(eindeutig(m.inhalte.map((x) => x.id)), "inhalte").toBe(true);
  for (const x of m.inhalte) { expect(["ablauf", "signal", "geste"]).toContain(x.art); expect(x.name, x.id).toBeTruthy(); expect(stufen, x.id).toContain(x.stufe); if (x.ziel !== null) expect(x.ziel).toMatch(/^\/.+/); }
}
export function reineQuelle(datei) {
  const src = fs.readFileSync(path.resolve(__dirname, "..", datei), "utf8");
  for (const i of [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1])) expect(i).not.toMatch(/react|supabase|backendFlag|(^|\/)lohn|woche\.js|repository/i);
  expect(src).not.toMatch(/\bfetch\(|localStorage|new Date\(\)|Date\.now\(|<select|\bsSet\b/);
}
export const finde = (m, id) => m.objekte.find((o) => o.id === id);
export const gesten = (o) => o.gesten.map((g) => g.id);
