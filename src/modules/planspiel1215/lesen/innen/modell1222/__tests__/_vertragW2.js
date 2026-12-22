// C2-PS-INNEN-W2 · 22.12.2026 — ce que chaque modèle de domaine doit tenir (contrat CONTRAT-INNEN-1222).
import fs from "node:fs";
import path from "node:path";
import { expect } from "vitest";
import KATALOG from "../../../ablaeufeV2_1216.gen.json";

export const ARTEN = ["person", "schicht", "baustelle", "fahrzeug", "bett", "material", "beleg", "dokument", "antrag", "nachricht", "rechnung", "signal", "pruefung", "projekt"];
const FELDER = ["id", "art", "name", "stufe", "zustand", "grund", "verantwortlich", "frist", "stunden", "links", "bedingungen", "fuenf", "gesten"];
const GESTEN = new Set(KATALOG.ablaeufe.flatMap((a) => a.schritte.map((s) => s.gesteId)));
const eindeutig = (l) => new Set(l).size === l.length;

export function haeltVertrag(m) {
  expect(Object.keys(m)).toEqual(expect.arrayContaining(["frage", "achse", "objekte", "nichtGelesen"]));
  expect(m.frage).toMatch(/\?$/);
  expect(["zeit", "ort", "fluss", "zustand"]).toContain(m.achse.art);
  const stufen = m.achse.stufen.map((s) => s.id);
  expect(eindeutig(stufen)).toBe(true);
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
    for (const x of o.gesten) { expect(GESTEN.has(x.id), x.id).toBe(true); expect(x.ziel).toMatch(/^\/[a-z]/); }
    const texte = [o.name, o.grund, o.verantwortlich, ...Object.values(o.fuenf), ...o.bedingungen.map((b) => b.name), ...o.gesten.map((x) => x.name)].filter((t) => t != null).join(" | ");
    expect(texte, o.id).not.toMatch(/undefined|null|NaN|\[object|\d{4}-\d{2}-\d{2}|\bKat\b|€|EUR/);
    expect(texte, `${o.id} doppelter Punkt`).not.toMatch(/\.\.|\s\./);
  }
}
export function reineQuelle(datei) {
  const src = fs.readFileSync(path.resolve(__dirname, "../domaenen", datei), "utf8");
  for (const i of [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1])) expect(i).not.toMatch(/react|supabase|backendFlag|(^|\/)lohn|woche\.js|repository/i);
  expect(src).not.toMatch(/\bfetch\(|localStorage|new Date\(\)|Date\.now\(|<select|\bsSet\b/);
}
export const finde = (m, id) => m.objekte.find((o) => o.id === id);
export const gesten = (o) => o.gesten.map((g) => g.id);
