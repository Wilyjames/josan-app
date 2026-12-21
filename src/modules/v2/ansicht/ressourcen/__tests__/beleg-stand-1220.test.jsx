// V2 · ÉCRANS · C3 (20.12.2026, RESTE-CONCEPT l.270, concept 4.2 N28) — banc « Beleg · Stand » sous le Dossier réel.
// ① clé concept:v2_beleg_stand_1220 AUS : l'hôte rend l'élément LUI-MÊME, le Dossier réel donne le même HTML (octet) ;
// ② AN : l'hôte ajoute l'écran ; source non lue → « nicht gelesen » ; les 4 étapes ne se sautent jamais ; aucun id ;
// ③ règles d'écran sur les 3 fichiers ; ④ aucune écriture appelée (aucun bouton). Calcul pur + renderToStaticMarkup, aucun serveur.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../../../../lib/rechteSpeicher.js";
import { _appStandLeeren } from "../../../anschluss/appStand.js";
import { belegDazu, belegAn, V2_BELEG_STAND_1220 } from "../nachweisHost.jsx";
import { V2BelegStand } from "../V2BelegStand.jsx";
import { belegSicht, belegeAusStand, STUFE_TEXT } from "../belegSicht.js";
import { V2Dossier } from "../../V2Dossier.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen([]); _appStandLeeren(); });
const sichtbar = (t) => t.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");

const DOSSIER_AN = { "concept:v2_ecran_dossier_1217": "an", "concept:v2_echte_daten_1217": "an" };
const rolleSetzen = () => {
  akteurLeserSetzen(() => ({ drole: "chefin", droles: ["chefin"], name: "Büro" }));
  setRechteZeilen(["ansicht.plan"].map((permission) => ({ rolle: "geschaeftsfuehrung", permission })));
};

describe("① clé AUS : à l'octet", () => {
  it("belegDazu rend le même objet (absente, « aus », autre valeur)", () => {
    const el = h("p", null, "x");
    expect(belegAn()).toBe(false);
    expect(belegDazu(el)).toBe(el);
    karte({ [V2_BELEG_STAND_1220]: "aus" }); expect(belegDazu(el)).toBe(el);
    karte({ [V2_BELEG_STAND_1220]: "ja" }); expect(belegDazu(el)).toBe(el);
  });
  it("Dossier réel : même HTML clé absente, « aus » ou « ja » ; aucune trace de l'écran", () => {
    rolleSetzen();
    karte(DOSSIER_AN); const a = r(h(V2Dossier));
    karte({ ...DOSSIER_AN, [V2_BELEG_STAND_1220]: "aus" }); const b = r(h(V2Dossier));
    karte({ ...DOSSIER_AN, [V2_BELEG_STAND_1220]: "ja" }); const c = r(h(V2Dossier));
    expect(a.length).toBeGreaterThan(0);
    expect(b).toBe(a); expect(c).toBe(a);
    expect(a).not.toMatch(/Beleg · Stand|v2\.dossier\.beleg/);
  });
  it("Dossier hors données réelles ou hors clé de l'écran : rien de plus, clé AN ou non", () => {
    rolleSetzen();
    karte({ "concept:v2_ecran_dossier_1217": "an" }); const a = r(h(V2Dossier));
    karte({ "concept:v2_ecran_dossier_1217": "an", [V2_BELEG_STAND_1220]: "an" }); expect(r(h(V2Dossier))).toBe(a);
    karte({ [V2_BELEG_STAND_1220]: "an" }); expect(r(h(V2Dossier))).toBe("");
  });
});

describe("② clé AN : l'exigence est tenue, données absentes = nicht gelesen", () => {
  it("l'hôte ajoute l'écran après l'élément", () => {
    karte({ [V2_BELEG_STAND_1220]: "an" });
    const el = h("p", null, "x");
    expect(belegAn()).toBe(true);
    expect(belegDazu(el)).not.toBe(el);
  });
  it("aucune source de pièces déposée : « Belege: nicht gelesen », jamais 0 ni liste vide", () => {
    const t = sichtbar(r(h(V2BelegStand)));
    expect(t).toMatch(/Belege: nicht gelesen/);
    expect(t).not.toMatch(/Keine Belege gelesen|\b0\b/);
    expect(belegeAusStand(null)).toBe(null);
    expect(belegeAusStand({ weeks: [] })).toBe(null);
    expect(belegSicht(null)).toEqual({ gelesen: false, zeilen: [] });
  });
  it("les 4 étapes ne se sautent jamais (calcul pur sur données de banc, pas de l'écran)", () => {
    const s = belegSicht([
      { name: "Nord", erhalten: false },
      { name: "Nord", erhalten: true, kandidaten: ["a", "b"] },
      { name: "Nord", erhalten: true, zuordnung: { engagementId: "a", bestaetigt: false }, kandidaten: ["a"] },
      { name: "Nord", erhalten: true, zuordnung: { engagementId: "a", bestaetigt: true } },
      { name: "Nord", erhalten: true, zuordnung: { engagementId: "a", bestaetigt: true }, pruefung: true },
      { name: "Nord", erhalten: true, zuordnung: { engagementId: "a", bestaetigt: true }, pruefung: true, annahme: true },
      { name: "Nord", erhalten: true, zuordnung: { engagementId: "a", bestaetigt: true }, pruefung: false },
      { erhalten: true, annahme: true, pruefung: true },   // pièce non confirmée à un engagement : jamais « angenommen »
    ]);
    expect(s.gelesen).toBe(true);
    expect(s.zeilen.map((z) => z.stufe)).toEqual(["fehlt", "nicht_zugeordnet", "nicht_zugeordnet", "zugeordnet", "geprueft", "akzeptiert", "abgelehnt", "erhalten"]);
    expect(s.zeilen[5].stufen.every((x) => x.erreicht)).toBe(true);
    expect(s.zeilen[3].stufen.map((x) => x.erreicht)).toEqual([true, true, false, false]);
    expect(s.zeilen[7].name).toBe("ein Einsatz");   // sans nom : jamais d'id
    expect(s.zeilen[1].kandidaten).toBe(2);
    expect(Object.keys(STUFE_TEXT)).toEqual(["erhalten", "zugeordnet", "geprueft", "akzeptiert"]);
  });
  it("même entrée, même sortie (déterministe, sans horloge)", () => {
    const b = [{ name: "Nord", erhalten: true, zuordnung: { engagementId: "x", bestaetigt: true }, pruefung: true }];
    expect(JSON.stringify(belegSicht(b))).toBe(JSON.stringify(belegSicht(b)));
  });
});

describe("③ règles d'écran et ④ aucune écriture", () => {
  const FICHIERS = ["src/modules/v2/ansicht/ressourcen/V2BelegStand.jsx", "src/modules/v2/ansicht/ressourcen/belegSicht.js"];
  it("pas de <select>, pas de px hors 1px, pas de lookbehind, pas de « h » pour Std., pas d'écriture", () => {
    for (const f of FICHIERS) {
      const t = lies(f).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
      expect(t).not.toMatch(/<select/i);
      expect(t.replace(/\b1px\b/g, "")).not.toMatch(/\d\s?px\b/);
      expect(t).not.toMatch(/\(\?<[=!]/);
      expect(t).not.toMatch(/<button|onClick|fetch\(|insert|update\(|upsert|\.rpc\(|supabase/);
    }
  });
  it("texte à l'écran : ni montant, ni motif d'absence, ni ville", () => {
    const t = sichtbar(r(h(V2BelegStand)));
    expect(t).not.toMatch(/€|EUR|Lohn|Urlaub|Krank|Projekt/i);
  });
});
