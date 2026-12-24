// JUMEAU-3 (24.12.2026) — zwilling:buero_kapazitaet_1224 : les heures de Bürozeit jusqu'à l'échéance. Monde inventé, vraie règle des jours ouvrés.
import { it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { setVerlaufAkteur } from "../../../../../lib/verlauf.js";
import { istWerktag } from "../../../../tagesbericht/ablauf.js";
import { STANDARDZEIT } from "../../../../tagesbericht/konstanten.js";
import { bueroBild } from "../echt.js";
import { bueroZeitBis, eigenePunkte, zeitText } from "../bueroKapazitaet1224.js";
import { BueroVorschlag1224, bueroVorschlaege, BUERO_JA_SCHALTER } from "../bueroVorschlag1224.jsx";
import { BueroAnsicht1224 } from "../bueroAnsicht1224.jsx";

const AN = { "concept:v2_audit11_1219": "an", [BUERO_JA_SCHALTER]: "an" };
afterEach(() => { schalterLeserSetzen(null); setVerlaufAkteur(null); });
const Z = (x = {}) => ({ stamm: { einstellungen: { standardzeit: { von: "09:00", bis: "17:30" } }, personen: [{ profil_id: "k2", std_von: "08:00", std_bis: "12:00" }, { profil_id: "k9", std_von: null, std_bis: null }] }, istWerktag, standard: STANDARDZEIT, heute: "2026-12-23", jetzt: 600, ...x });
const P = (profil, vertretung, ...ids) => ({ profil, vertretung, konten: ids.map((id) => ({ id, name: `Konto ${id}` })) });
const welt = (v = null, frist = "2026-12-28") => ({ profile: [P("kraftstoff", v, "k1"), P("fuhrpark", null, "k2"), P("chefin", null, "k9")], offen: [{ id: "f1", titel: "Tankbeleg", frist, profile: ["kraftstoff"], inhaber: [] }, { id: "f2", titel: "Reifen", frist: null, profile: ["fuhrpark"], inhaber: [] }] });
const bild = (w) => ({ ...bueroBild(w, ["k1"]), weg: ["k1"] });

it("les jours ouvrés jusqu'à l'échéance, le reste d'aujourd'hui, la propre Bürozeit ; pas lu, sans échéance, clé éteinte : null", () => {
  schalterLeserSetzen(() => AN); const w = welt(), m = (p, f, z = Z(), weg) => { const x = bueroZeitBis(w, p, f, z, weg); return x && (x.tag ? [x.minuten, x.tag] : x.minuten); };
  expect(m("fuhrpark", "2026-12-23")).toBe(120); expect(m("fuhrpark", "2026-12-28")).toBe(120 + 240 + 240);   // Mi (Rest), Do, Mo ; 25., 26., 27. frei
  expect(m("chefin", "2026-12-24")).toBe(450 + 510); expect(m("fuhrpark", "2026-12-01")).toEqual([120, "2026-12-23"]); expect(m("fuhrpark", "2026-12-01", Z({ heute: "2026-12-24", jetzt: 1400 }))).toEqual([240, "2026-12-28"]); expect(m("fuhrpark", "2026-12-23", Z({ jetzt: 800 }))).toBe(0); expect(m("fuhrpark", "2026-12-28", Z(), ["k2"])).toBe(0);
  expect([m("fuhrpark", null), m("fuhrpark", "2026-12-28", null), m("fuhrpark", "2026-12-28", Z({ stamm: { fehler: "x" } }))]).toEqual([null, null, null]); expect(eigenePunkte(w, "fuhrpark")).toBe(1); expect([[600], [450, "Mo 28.12."], [0]].map(([minuten, tag = null]) => zeitText({ minuten, tag }, (x) => x))).toEqual(["10 Std. Bürozeit bis zur Frist", "7,5 Std. Bürozeit am Mo 28.12.", "keine Bürozeit mehr bis zur Frist"]);
  schalterLeserSetzen(() => ({})); expect(m("fuhrpark", "2026-12-28")).toBe(null);
});
it("la proposition dit les heures ; une Vertretung sans Bürozeit jusqu'à l'échéance : une autre à sa place", () => {
  schalterLeserSetzen(() => AN); setVerlaufAkteur({ name: "Banc", drole: "chefin" });
  const zeig = (w, z) => r(h(BueroVorschlag1224, { antwort: w, bild: bild(w), zeit: z, profilName: (p) => p, fristText: (x) => x, neu: () => {} })).replace(/<style>.*?<\/style>/g, "").replace(/<[^>]+>/g, "");
  expect(zeig(welt(), Z())).toContain("Zeit dafür: 10 Std. Bürozeit bis zur Frist, bei 1 eigenen offenen Punkt. Urlaub ist nicht abgezogen."); expect(zeig(welt(), null)).not.toContain("Bürozeit");
  const spaet = Z({ jetzt: 800 }), w = welt("fuhrpark", "2026-12-23"); expect(bueroVorschlaege(w, bild(w), spaet)).toEqual([{ profil: "kraftstoff", vorschlag: "chefin", statt: "fuhrpark", durch: ["Konto k9"], punkte: 1, frist: "2026-12-23", zeit: { minuten: 250, tag: null }, eigene: 0 }]);
  expect(zeig(w, spaet)).toContain("chefin vertritt kraftstoff, statt fuhrpark, wenn dort niemand da ist.Warum: fuhrpark hat bis dahin keine Bürozeit mehr: 1 offener Punkt wartet, fällig 2026-12-23."); expect(bueroVorschlaege(w, bild(w), Z())).toEqual([]); expect(bueroVorschlaege(w, bild(w))).toEqual([]);
});
it("l'écran : « nicht gemessen » devient des heures", () => {
  schalterLeserSetzen(() => AN); const w = welt("fuhrpark"), t = (zeitBis) => r(h(BueroAnsicht1224, { konten: [], bild: bild(w), weg: ["k1"], setWeg: () => {}, profilName: (p) => p, fristText: (x) => x, zeitBis })).replace(/<[^>]+>/g, "");
  expect(t(null)).toContain("ihre Kapazität ist nicht gemessen"); expect(t(null)).toContain("Kapazität offen"); const mit = t((z) => bueroZeitBis(w, z.anProfil, z.frist, Z(), ["k1"])); expect(mit).toContain("die Vertretung ist da, 10 Std. Bürozeit bis zur Frist"); expect(mit).toContain("fuhrpark: Konto k2 · 10 Std. Bürozeit bis zur Frist"); expect(t(() => ({ minuten: 0, tag: null }))).toContain("die Vertretung ist da, keine Bürozeit mehr bis zur Frist");
});
