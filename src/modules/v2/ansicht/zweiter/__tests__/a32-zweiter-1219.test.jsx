// ============================================================
//  A32 (CORRECTIONS-AUDIT, DOSSIER K1 « second responsable sans écran » ; concept 17.1 L6 l. 1307, 11.3) — l'écran
//  « Zweite Verantwortung » (zweiter/V2Zweiter.jsx), monté par ausfuehrungDazu (V2Ausfuehrung.jsx, hôte hors épingles).
//  ① clé AUS (v2audit:k1_zweiter_1218 ou concept:v2_dossier_1218 absente/≠ an) : ausfuehrungDazu rend l'élément d'hier
//    (null, ou <V2Ausfuehrung /> sans props) — rien lu, rien rendu de plus.
//  ② droit : role_permissions `ansicht.entscheidungen` (hatRecht, union des profils du compte), jamais un nom de rôle écrit.
//  ③ pur : comptes du Büro (lohn jamais), ligne d'un dossier (second nommé, exclusions du serveur), refus en allemand.
//  ④ rendu : liste, « nicht gelesen », gardes (pas de <select>, pas de px hors 1px, aucun import supabase ni paie).
//  Le parcours au clavier, 390 et 1280 : a32-zweiter-1219-chromium.test.js.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { setRechteZeilen } from "../../../../../lib/rechteSpeicher.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { ZWEITER_SCHALTER } from "../../../dossier/zweiter.js";
import { AUSFUEHRUNG_SCHALTER } from "../../ausfuehrung/schalter.js";
import { V2Ausfuehrung, ausfuehrungDazu } from "../../ausfuehrung/V2Ausfuehrung.jsx";
import { V2Zweiter } from "../V2Zweiter.jsx";
import { ZWEITER_RECHT, zweiterSichtbar, kandidaten, zweiterZeile, fehlerText } from "../zweiterStand.js";
import { hatRecht } from "../../../../../lib/rechte.js";
// A60 : le lecteur du droit est injecté par l'hôte (V2Ausfuehrung passe hatRecht) ; le banc fait de même.
const sichtbar = (o) => zweiterSichtbar({ recht: hatRecht, ...o });

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => setRechteZeilen([]));
const mit = (...an) => (k) => an.includes(k);
const GF = { drole: "chefin" };
const U = (n) => `00000000-0000-4000-8000-00000000000${n}`;
const BUERO = { profile: [
  { profil: "chefin", konten: [{ id: U(1), name: "Anna Büro" }] },
  { profil: "einsatzleiter", konten: [{ id: U(2), name: "Bert Dispo" }, { id: U(1), name: "Anna Büro" }] },
  { profil: "lohn", konten: [{ id: U(9), name: "Lohn Konto" }] },
  { profil: "qm", konten: [{ id: U(3), name: "—" }] },
] };

describe("① clé AUS : l'élément d'hier", () => {
  const KARTEN = [mit(), mit(SPEICHER_SCHALTER), mit(ZWEITER_SCHALTER), mit(AUSFUEHRUNG_SCHALTER), mit(AUSFUEHRUNG_SCHALTER, SPEICHER_SCHALTER),
    mit(AUSFUEHRUNG_SCHALTER, ZWEITER_SCHALTER), () => { throw new Error("x"); }];
  it.each(KARTEN.map((k, i) => [i, k]))("carte %i : null ou <V2Ausfuehrung /> sans props", (_, k) => {
    const el = ausfuehrungDazu(k);
    if (el === null) return;
    expect(el.type).toBe(V2Ausfuehrung);
    expect(el.props).toEqual({});
  });
  it("clé AN (k1 + dossier) et droit : la carte s'ajoute après l'élément d'hier", () => {
    setRechteZeilen([{ rolle: "geschaeftsfuehrung", permission: ZWEITER_RECHT }]);
    // zweiterSichtbar lit l'acteur courant : sans acteur dans un banc, aucun profil → faux (rien de plus)
    expect(sichtbar({ karte: mit(ZWEITER_SCHALTER, SPEICHER_SCHALTER) })).toBe(false);
    expect(sichtbar({ karte: mit(ZWEITER_SCHALTER, SPEICHER_SCHALTER), ich: GF })).toBe(true);
    const s = lies("src/modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx");
    expect(s).toContain("const z = zweiterSichtbar({ karte, recht: appHatRecht }) ? <V2Zweiter rpc={ECHTE_DIENSTE.rpc} karte={karte} /> : null;");
    // A60 : sans lecteur du droit injecté, la porte reste fermée (rien de deviné)
    expect(zweiterSichtbar({ karte: mit(ZWEITER_SCHALTER, SPEICHER_SCHALTER), ich: GF })).toBe(false);
    expect(s).toContain("return z ? <>{a}{z}</> : a;");
  });
});

describe("② droit : role_permissions, jamais un nom de rôle", () => {
  const K = mit(ZWEITER_SCHALTER, SPEICHER_SCHALTER);
  it("droit standard (table non lue) : master, chefin, qm ; les autres non ; Mitarbeiter jamais", () => {
    expect(ZWEITER_RECHT).toBe("ansicht.entscheidungen");
    for (const p of ["master", "chefin", "qm"]) expect(sichtbar({ karte: K, ich: { drole: p } }), p).toBe(true);
    for (const p of ["teamleiter", "einsatzleiter", "lohn", "fuhrpark", "mitarbeiter", ""]) expect(sichtbar({ karte: K, ich: { drole: p } }), p).toBe(false);
  });
  it("table vivante : le droit donné à l'Einsatzleitung l'ouvre, retiré à la Geschäftsführung il la ferme ; union des profils", () => {
    setRechteZeilen([{ rolle: "einsatzleiter", permission: ZWEITER_RECHT }]);
    expect(sichtbar({ karte: K, ich: { drole: "einsatzleiter" } })).toBe(true);
    expect(sichtbar({ karte: K, ich: GF })).toBe(false);
    expect(sichtbar({ karte: K, ich: { droles: ["chefin", "einsatzleiter"] } })).toBe(true);
  });
  it("clé seule, dossier seul : faux, même avec le droit", () => {
    expect(sichtbar({ karte: mit(ZWEITER_SCHALTER), ich: GF })).toBe(false);
    expect(sichtbar({ karte: mit(SPEICHER_SCHALTER), ich: GF })).toBe(false);
  });
  it("aucun nom de rôle dans les fichiers A32", () => {
    for (const f of ["src/modules/v2/ansicht/zweiter/zweiterStand.js", "src/modules/v2/ansicht/zweiter/V2Zweiter.jsx"]) {
      const code = lies(f).split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
      expect(code, f).not.toMatch(/"(master|chefin|teamleiter|einsatzleiter|qm|mitarbeiter)"/);
    }
  });
});

describe("③ pur", () => {
  it("kandidaten : une fois chacun, trié, jamais « lohn », nom vide → « Büro-Konto » ; illisible → null", () => {
    expect(kandidaten(BUERO)).toEqual([{ id: U(1), name: "Anna Büro" }, { id: U(2), name: "Bert Dispo" }, { id: U(3), name: "Büro-Konto" }]);
    for (const x of [null, undefined, { fehler: true, code: "55000" }, {}, { profile: "x" }]) expect(kandidaten(x)).toBe(null);
    expect(kandidaten({ profile: [] })).toEqual([]);
  });
  it("zweiterZeile : premier responsable, second nommé par la liste, exclusions (créateur, décideur)", () => {
    const k = kandidaten(BUERO);
    const d = { id: "ent-0000000000000001", objekt: "Baustelle B-7", phase: "entschieden", rolle: "erster", zweiter: U(2), erstellt_von: U(1), entschieden_von: U(3) };
    const z = zweiterZeile(d, k);
    expect(z).toMatchObject({ id: d.id, objekt: "Baustelle B-7", rolle: "erster", kannBenennen: true, zweiteText: "Zweite Verantwortung: Bert Dispo" });
    expect(z.auswahl.map((x) => x.id)).toEqual([U(2)]);
    expect(zweiterZeile({ ...d, zweiter: null }, k).zweiteText).toBe("Keine zweite Verantwortung");
    expect(zweiterZeile(d, null)).toMatchObject({ zweiteText: "Zweite Verantwortung: Büro-Konto", auswahl: null });
    expect(zweiterZeile({ ...d, rolle: "zweiter" }, k)).toMatchObject({ rolle: "zweiter", kannBenennen: false, rolleText: "Sie tragen die zweite Verantwortung" });
    expect(zweiterZeile({ ...d, phase: "verworfen" }, k).kannBenennen).toBe(false);
  });
  it("fehlerText : allemand, jamais un code brut", () => {
    expect(fehlerText({ lief: false, grund: "server", code: "42501" })).toBe("Nur die verantwortliche Person oder die Leitung");
    expect(fehlerText({ lief: false, grund: "server", code: "22023" })).toBe("Nicht möglich: Dossier verworfen oder Person ungültig");
    expect(fehlerText({ lief: false, grund: "aus" })).toBe("Zweite Verantwortung ist ausgeschaltet");
    expect(fehlerText({ lief: false, grund: "ungueltig", fehler: "Zweite Person fehlt" })).toBe("Zweite Person fehlt");
    expect(fehlerText({ lief: false, grund: "server", code: "XX000" })).toBe("Nicht gespeichert — bitte erneut versuchen.");
  });
});

describe("④ rendu et gardes", () => {
  it("premier rendu : « Wird geladen … », rien d'autre (les lectures partent ensuite)", () => {
    const s = r(h(V2Zweiter, { rpc: async () => [], karte: mit(ZWEITER_SCHALTER, SPEICHER_SCHALTER), akteur: GF }));
    expect(s).toContain("Zweite Verantwortung");
    expect(s).toContain("Wird geladen");
  });
  it("pas de <select>, pas de px hors 1px, aucun import supabase, backendFlag ni paie", () => {
    for (const f of ["src/modules/v2/ansicht/zweiter/zweiterStand.js", "src/modules/v2/ansicht/zweiter/V2Zweiter.jsx"]) {
      const s = lies(f);
      expect(s, f).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+(\.\d+)?px/);
      const imp = s.split("\n").filter((l) => /^\s*import\b/.test(l)).join("\n");
      expect(imp, f).not.toMatch(/supabase|backendFlag|lohn/i);
    }
  });
});
